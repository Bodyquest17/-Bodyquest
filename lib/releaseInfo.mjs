const stages = new Set(["preview", "production", "development"]);

export function bodyQuestReleaseInfo(stage, revision) {
  return {
    app: "BodyQuest",
    environment: stages.has(stage) ? stage : "unknown",
    revision: typeof revision === "string" && /^[a-f0-9]{40}$/i.test(revision)
      ? revision.toLowerCase()
      : null,
  };
}
