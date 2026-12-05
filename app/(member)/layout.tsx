import { BodyQuestLegalFooter } from "@/components/BodyQuestLegalFooter";
import { BottomNav } from "@/components/BottomNav";
import { HealthCoachLauncher } from "@/components/HealthCoachLauncher";

export default function MemberLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="member-shell" data-bodyquest-member-shell>
      <main className="member-scroll" data-bodyquest-member-scroll>
        <div className="mx-auto max-w-lg px-4 pb-20 pt-[max(1.5rem,env(safe-area-inset-top))]">{children}<BodyQuestLegalFooter location="member" /></div>
      </main>
      <div className="relative z-40" data-bodyquest-member-dock>
        <BottomNav />
        <HealthCoachLauncher />
      </div>
    </div>
  );
}
