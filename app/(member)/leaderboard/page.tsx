"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy, Medal, Users, ChevronRight } from "lucide-react";
import { LeaderboardAvatar } from "@/components/LeaderboardAvatar";
import { RankBadge } from "@/components/RankBadge";
import { getSupabase } from "@/lib/supabase";

export type Player = {
  user_id?: string;
  username: string;
  avatar_url: string | null;
  level: number;
  total_xp: number;
};

export default function LeaderboardPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadLeaderboard() {
      const { data, error: requestError } = await getSupabase().rpc("get_bodyquest_leaderboard");
      if (!active) return;
      if (requestError) setError(requestError.message);
      else setPlayers((data ?? []) as Player[]);
      setLoading(false);
    }
    void loadLeaderboard();
    return () => { active = false; };
  }, []);

  return (
    <div className="grid gap-5">
      <header className="grid gap-2">
        <div className="flex items-center gap-3">
          <Trophy className="h-8 w-8 text-yellow-400" />
          <h1 className="text-3xl font-bold">Rangliste</h1>
        </div>
        <p className="text-muted">Trainiere, erfülle Missionen und sammle XP. Jede Mission bringt dich deinem Ziel näher!</p>
      </header>
      <section className="card grid gap-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          <h2 className="text-xl font-semibold">BodyQuest Top 100</h2>
        </div>
        {loading && <p>Lade Rangliste...</p>}
        {error && <p role="alert" className="text-red-400">Fehler: {error}</p>}
        {!loading && !error && players.length === 0 && (
          <p className="text-muted">Noch keine Mitglieder in der Rangliste. Aktiviere die Teilnahme in deinem Profil.</p>
        )}
        {!loading && !error && players.length > 0 && (
          <ol className="grid gap-3" aria-label="Reihenfolge nach Gesamt-XP">
            {players.map((player, index) => {
              const href = typeof player.user_id === "string" && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(player.user_id)
                ? `/leaderboard/${encodeURIComponent(player.user_id)}` : null;
              const row = (
                <>
                  <span className="flex w-7 shrink-0 flex-col items-center text-xs font-bold text-muted">
                    {index < 3 && <Medal aria-hidden="true" className={`h-5 w-5 ${index === 0 ? "text-accent" : index === 1 ? "text-gray-300" : "text-amber-600"}`} />}
                    <span className="sr-only">Platz </span>#{index + 1}
                  </span>
                  <LeaderboardAvatar src={player.avatar_url} className="h-9 w-9 sm:h-12 sm:w-12" />
                  <div className="min-w-0 flex-1">
                    <p className="break-all font-semibold">{player.username}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-xs text-muted">Level {player.level}</span>
                      <RankBadge level={player.level} />
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <p className="whitespace-nowrap text-right text-xs font-bold tabular-nums text-accent">{player.total_xp.toLocaleString("de-DE")} XP</p>
                    {href && <ChevronRight className="hidden h-4 w-4 text-muted sm:block" aria-hidden="true" />}
                  </div>
                </>
              );
              const rowClass = "flex items-center gap-2 rounded-xl border border-accent/15 px-2 py-2.5 sm:gap-3 sm:p-3";
              return (
                <li key={player.user_id || `${player.username}-${index}`}>
                  {href ? <Link href={href} prefetch={false} aria-label={`Profil von ${player.username} öffnen`} className={`${rowClass} hover:border-accent/60 hover:bg-accent/10`}>{row}</Link> : <div className={rowClass}>{row}</div>}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
