import Foundation
import HealthKit
import Observation
import SwiftUI

@main
struct BodyQuestHealthApp: App {
    var body: some Scene {
        WindowGroup { StepsView() }
    }
}

private struct StepsView: View {
    @Environment(\.scenePhase) private var scenePhase
    @State private var reader = StepReader()
    // In-memory only. A fresh launch never assumes that reading is enabled.
    @State private var requestedConnection = false

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("BODYQUEST HEALTH").font(.caption.bold()).tracking(3).foregroundStyle(.yellow)
            Text("Schritte heute").font(.largeTitle.bold()).accessibilityAddTraits(.isHeader)
            if let count = reader.steps {
                Text(count.formatted()).font(.system(.largeTitle, design: .monospaced).bold())
                    .accessibilityLabel("\(count.formatted()) Schritte heute")
            }
            Text(reader.message).foregroundStyle(.secondary)
            if HKHealthStore.isHealthDataAvailable() {
                if requestedConnection {
                    Button("Aktualisieren") { Task { await reader.refresh() } }.disabled(reader.busy)
                    Button("Anzeige trennen") {
                        requestedConnection = false
                        reader.clear()
                    }
                    Text("Lesezugriff kannst du in der Health-App widerrufen.").font(.footnote)
                } else {
                    Button("Mit Apple Health verbinden") {
                        Task {
                            requestedConnection = await reader.requestStepAccess()
                        }
                    }
                    .disabled(reader.busy)
                }
            }
            Text("Nur auf diesem iPhone. Kein Upload, keine Weitergabe und keine XP.").font(.footnote)
            Spacer()
        }
        .padding(24)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .buttonStyle(.borderedProminent)
        .tint(.yellow)
        .preferredColorScheme(.dark)
        .onChange(of: scenePhase == .active && requestedConnection, initial: true) { _, isActive in
            if isActive { reader.startObserving() }
            else { reader.stopObserving() }
        }
    }
}

@MainActor @Observable
private final class StepReader {
    private let store = HKHealthStore()
    private var revision = 0
    private var observer: HKObserverQuery?
    private var refreshPending = false
    private(set) var busy = false
    private(set) var steps: Int?
    private(set) var message = HKHealthStore.isHealthDataAvailable()
        ? "Die Anzeige liest nur Schritte aus Apple Health."
        : "Apple Health ist auf diesem Gerät nicht verfügbar."

    func requestStepAccess() async -> Bool {
        guard !busy, HKHealthStore.isHealthDataAvailable(),
              let stepCount = HKQuantityType.quantityType(forIdentifier: .stepCount) else { return false }
        busy = true
        defer { busy = false }
        do {
            try await store.requestAuthorization(toShare: [], read: [stepCount])
            // Completion of the permission sheet does not prove read permission.
            return true
        } catch {
            message = "Die Leseanfrage für Apple Health konnte nicht abgeschlossen werden."
            return false
        }
    }

    func startObserving() {
        guard observer == nil,
              let stepCount = HKQuantityType.quantityType(forIdentifier: .stepCount) else { return }
        let observationRevision = revision
        let query = HKObserverQuery(sampleType: stepCount, predicate: nil) { [weak self] _, completion, error in
            let sampleChanged = error == nil
            Task { @MainActor [weak self] in
                defer { completion() }
                guard let self, self.revision == observationRevision else { return }
                if sampleChanged { await self.refresh() }
            }
        }
        observer = query
        store.execute(query)
        Task { @MainActor [weak self] in
            guard let self, self.revision == observationRevision else { return }
            await self.refresh()
        }
    }

    func stopObserving() {
        guard let observer else { return }
        self.observer = nil
        revision += 1
        refreshPending = false
        busy = false
        store.stop(observer)
    }

    func refresh() async {
        guard observer != nil,
              let stepCount = HKQuantityType.quantityType(forIdentifier: .stepCount) else { return }
        // A sample can arrive during an existing statistics query. Do not lose that update.
        if busy {
            refreshPending = true
            return
        }
        busy = true
        let requestRevision = revision
        defer { if requestRevision == revision { busy = false } }
        repeat {
            refreshPending = false
            await loadDailyTotal(stepCount, revision: requestRevision)
        } while requestRevision == revision && refreshPending
    }

    private func loadDailyTotal(_ stepCount: HKQuantityType, revision requestRevision: Int) async {
        let now = Date()
        let midnight = Calendar.autoupdatingCurrent.startOfDay(for: now)
        let predicate = HKQuery.predicateForSamples(withStart: midnight, end: now, options: .strictStartDate)
        do {
            let number: Double? = try await withCheckedThrowingContinuation { continuation in
                let query = HKStatisticsQuery(quantityType: stepCount,
                                              quantitySamplePredicate: predicate,
                                              options: .cumulativeSum) { _, stats, error in
                    if let error { continuation.resume(throwing: error) }
                    else { continuation.resume(returning: stats?.sumQuantity()?.doubleValue(for: .count())) }
                }
                store.execute(query)
            }
            guard requestRevision == revision, !Task.isCancelled else { return }
            if let number, number.isFinite, number >= 0, number < Double(Int.max) {
                steps = Int(number.rounded(.towardZero))
                message = "Aktualisiert sich, sobald Apple Health neue Schritte speichert."
            } else {
                steps = nil
                message = "Keine Schrittdaten verfügbar. Prüfe, ob Apple Health Schritte erfasst und der Lesezugriff erlaubt ist."
            }
        } catch {
            guard requestRevision == revision, !Task.isCancelled else { return }
            steps = nil
            message = "Schritte konnten nicht geladen werden. Versuche es erneut."
        }
    }

    func clear() {
        stopObserving()
        steps = nil
        message = "Die Anzeige ist getrennt."
    }
}
