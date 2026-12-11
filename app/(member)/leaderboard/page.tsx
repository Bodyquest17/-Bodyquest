"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy, Medal, Users, ChevronRight } from "lucide-react";
import { LeaderboardAvatar } from "@/components/LeaderboardAvatar";
import { RankBadge } from "@/components/RankBadge";
import { LEADERBOARD_COPY } from "@/lib/leaderboard-locale";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { localizeBodyQuestText } from "@/lib/bodyquest-locale-format";
import { getSupabase } from "@/lib/supabase";

export type Player = {
  user_id?: string;
  username: string;
  avatar_url: string | null;
  level: number;
  total_xp: number;
};

export default function LeaderboardPage() {
  const { language, direction } = useBodyQuestLocale();
  const [title,intro,top,loadingTitle,errorText,empty,order,place,level,open]=LEADERBOARD_COPY[language];
  const number=new Intl.NumberFormat(language);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadLeaderboard() {
      const { data, error: requestError } = await getSupabase().rpc("get_bodyquest_leaderboard");
      if (!active) return;
      if (requestError) setError(true);
      else setPlayers((data ?? []) as Player[]);
      setLoading(false);
    }
    void loadLeaderboard();
    return () => { active = false; };
  }, []);

  return (
    <div lang={language} dir={direction} className="grid gap-5">
      <header className="grid gap-2">
        <div className="flex items-center gap-3">
          <Trophy className="h-8 w-8 text-yellow-400" />
          <h1 className="text-3xl font-bold">{title}</h1>
        </div>
        <p className="text-muted">{intro}</p>
      </header>
      <section className="card grid gap-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          <h2 className="text-xl font-semibold">{top}</h2>
        </div>
        {loading && <p>{loadingTitle}</p>}
        {error && <p role="alert" className="text-red-400">{errorText}</p>}
        {!loading && !error && players.length === 0 && (
          <p className="text-muted">{empty}</p>
        )}
        {!loading && !error && players.length > 0 && (
          <ol className="grid gap-3" aria-label={order}>
            {players.map((player, index) => {
              const href = typeof player.user_id === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(player.user_id)
                ? `/leaderboard/${encodeURIComponent(player.user_id)}` : null;
              const row = (
                <>
                  <span className="flex w-7 shrink-0 flex-col items-center text-xs font-bold text-muted">
                    {index < 3 && <Medal aria-hidden="true" className={`h-5 w-5 ${index === 0 ? "text-accent" : index === 1 ? "text-gray-300" : "text-amber-600"}`} />}
                    <span className="sr-only">{localizeBodyQuestText(language,place,{number:index+1})}</span><bdi aria-hidden="true">#{number.format(index+1)}</bdi>
                  </span>
                  <LeaderboardAvatar src={player.avatar_url} className="h-9 w-9 sm:h-12 sm:w-12" />
                  <div className="min-w-0 flex-1">
                    <p className="break-all font-semibold"><bdi>{player.username}</bdi></p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-xs text-muted">{localizeBodyQuestText(language,level,{number:player.level})}</span>
                      <RankBadge level={player.level} accessibleRankLabel={LEADERBOARD_COPY[language][24]} language={language} />
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <p className="whitespace-nowrap text-end text-xs font-bold tabular-nums text-accent">{number.format(player.total_xp)} XP</p>
                    {href && <ChevronRight className="rtl:rotate-180 hidden h-4 w-4 text-muted sm:block" aria-hidden="true" />}
                  </div>
                </>
              );
              const rowClass = "flex items-center gap-2 rounded-xl border border-accent/15 px-2 py-2.5 sm:gap-3 sm:p-3";
              return (
                <li key={player.user_id || `${player.username}-${index}`}>
                  {href ? <Link href={href} prefetch={false} aria-label={localizeBodyQuestText(language,open,{name:player.username})} className={`${rowClass} hover:border-accent/60 hover:bg-accent/10`}>{row}</Link> : <div className={rowClass}>{row}</div>}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
