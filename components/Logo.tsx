import Image from "next/image";

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const large = size === "lg";
  const iconSize = large ? 64 : 34;

  return (
    <span
      className={`inline-flex w-fit max-w-full items-center justify-center self-center whitespace-nowrap align-middle ${large ? "gap-3" : "gap-2"}`}
      dir="ltr"
      aria-label="BodyQuest"
      role="img"
    >
      <Image src="/icons/icon.svg" width={iconSize} height={iconSize} unoptimized loading="eager" alt="" className="shrink-0 rounded-[23%]" />
      <span className={`font-display font-extrabold leading-none tracking-[0.07em] ${large ? "text-[clamp(2rem,10vw,3.3rem)]" : "text-[1.4rem]"}`} aria-hidden="true">
        <span className="text-paper">BODY</span>{" "}<span className="text-accent">QUEST</span>
      </span>
    </span>
  );
}
