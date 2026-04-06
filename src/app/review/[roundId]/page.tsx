'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Player, Round, Feedback, Coach, PlayerSummary } from '@/lib/database.types';

interface PlayerFeedback {
  player: Player;
  feedbackByCoach: { coach: Coach; feedback: Feedback }[];
  summary: string;
  summarySaved: boolean;
  summarySaving: boolean;
}

export default function ReviewPage() {
  const router = useRouter();
  const params = useParams();
  const roundId = params.roundId as string;

  const [round, setRound] = useState<Round | null>(null);
  const [playerFeedback, setPlayerFeedback] = useState<PlayerFeedback[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isHeadCoach = localStorage.getItem('isHeadCoach') === 'true';
    if (!isHeadCoach) {
      router.push('/dashboard');
      return;
    }

    async function fetchData() {
      const [roundRes, playersRes, feedbackRes, coachesRes, summariesRes] =
        await Promise.all([
          supabase.from('rounds').select('*').eq('id', roundId).single(),
          supabase.from('players').select('*').order('name'),
          supabase.from('feedback').select('*').eq('round_id', roundId),
          supabase.from('coaches').select('*').order('is_head_coach', { ascending: false }).order('name'),
          supabase.from('player_summaries').select('*').eq('round_id', roundId),
        ]);

      setRound(roundRes.data as Round);

      const coaches = (coachesRes.data || []) as Coach[];
      const allFeedback = (feedbackRes.data || []) as Feedback[];
      const summaries = (summariesRes.data || []) as PlayerSummary[];
      const players = (playersRes.data || []) as Player[];

      // Show players who have feedback OR are active
      const playerIds = new Set([
        ...players.filter((p) => p.is_active).map((p) => p.id),
        ...allFeedback.map((f) => f.player_id),
      ]);

      const result: PlayerFeedback[] = [];
      for (const pid of playerIds) {
        const player = players.find((p) => p.id === pid);
        if (!player) continue;

        const playerFb = allFeedback.filter((f) => f.player_id === pid);
        const feedbackByCoach = playerFb
          .map((f) => {
            const coach = coaches.find((c) => c.id === f.coach_id);
            return coach ? { coach, feedback: f } : null;
          })
          .filter(Boolean) as { coach: Coach; feedback: Feedback }[];

        const existingSummary = summaries.find(
          (s) => s.player_id === pid
        );

        result.push({
          player,
          feedbackByCoach,
          summary: existingSummary?.summary_text || '',
          summarySaved: !!existingSummary,
          summarySaving: false,
        });
      }

      result.sort((a, b) => a.player.name.localeCompare(b.player.name));
      setPlayerFeedback(result);
      setLoading(false);
    }
    fetchData();
  }, [roundId, router]);

  const saveSummary = useCallback(
    async (playerId: string) => {
      const item = playerFeedback.find((pf) => pf.player.id === playerId);
      if (!item || !item.summary.trim()) return;

      setPlayerFeedback((prev) =>
        prev.map((pf) =>
          pf.player.id === playerId ? { ...pf, summarySaving: true } : pf
        )
      );

      await supabase.from('player_summaries').upsert(
        {
          round_id: roundId,
          player_id: playerId,
          summary_text: item.summary.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'round_id,player_id' }
      );

      setPlayerFeedback((prev) =>
        prev.map((pf) =>
          pf.player.id === playerId
            ? { ...pf, summarySaved: true, summarySaving: false }
            : pf
        )
      );
    },
    [roundId, playerFeedback]
  );

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12 text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!round) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12 text-gray-500">Round not found.</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/dashboard" className="text-sharks-blue text-sm hover:underline">
          &larr; Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-gray-800 mt-2">
          Round {round.round_number} Review
        </h1>
        <p className="text-gray-500 text-sm">
          Review all coach feedback and compose summaries for players
          {round.opponent && <> &middot; vs {round.opponent}</>}
        </p>
      </div>

      {playerFeedback.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500">No players or feedback for this round yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {playerFeedback.map((pf) => (
            <div key={pf.player.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="bg-sharks-light px-5 py-3 border-b border-sharks-blue/10">
                <div className="flex items-center gap-2">
                  {pf.player.jersey_number !== null && (
                    <span className="bg-sharks-blue text-white text-sm font-bold px-2 py-0.5 rounded">
                      #{pf.player.jersey_number}
                    </span>
                  )}
                  <h2 className="text-lg font-semibold text-sharks-dark">
                    {pf.player.name}
                  </h2>
                  {!pf.player.is_active && (
                    <span className="text-xs text-gray-400 italic">(inactive)</span>
                  )}
                </div>
              </div>

              <div className="p-5">
                {pf.feedbackByCoach.length === 0 ? (
                  <p className="text-gray-400 text-sm italic">
                    No feedback submitted yet for this player.
                  </p>
                ) : (
                  <div className="space-y-3 mb-4">
                    {pf.feedbackByCoach.map(({ coach, feedback }) => (
                      <div key={feedback.id} className="border-l-3 border-sharks-blue/30 pl-3">
                        <p className="text-xs font-semibold text-sharks-blue mb-0.5">
                          {coach.name}
                          {coach.is_head_coach && (
                            <span className="text-yellow-600 ml-1">(Head Coach)</span>
                          )}
                        </p>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {feedback.feedback_text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-gray-700">
                      Summary for Player
                    </label>
                    {pf.summarySaved && !pf.summarySaving && (
                      <span className="text-green-600 text-xs font-medium flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Saved
                      </span>
                    )}
                  </div>
                  <textarea
                    value={pf.summary}
                    onChange={(e) =>
                      setPlayerFeedback((prev) =>
                        prev.map((item) =>
                          item.player.id === pf.player.id
                            ? { ...item, summary: e.target.value, summarySaved: false }
                            : item
                        )
                      )
                    }
                    onBlur={() => saveSummary(pf.player.id)}
                    placeholder="Write a summary to pass on to this player..."
                    rows={3}
                    className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-sharks-blue/30 focus:border-sharks-blue resize-none"
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      onClick={() => saveSummary(pf.player.id)}
                      disabled={pf.summarySaving || !pf.summary.trim()}
                      className="bg-sharks-blue text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-sharks-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {pf.summarySaving ? 'Saving...' : 'Save Summary'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
