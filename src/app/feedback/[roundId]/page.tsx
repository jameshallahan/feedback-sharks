'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Player, Round, Feedback } from '@/lib/database.types';

interface FeedbackState {
  [playerId: string]: {
    text: string;
    saved: boolean;
    saving: boolean;
  };
}

export default function FeedbackEntry() {
  const router = useRouter();
  const params = useParams();
  const roundId = params.roundId as string;

  const [round, setRound] = useState<Round | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [feedbackState, setFeedbackState] = useState<FeedbackState>({});
  const [loading, setLoading] = useState(true);
  const [coachId, setCoachId] = useState('');
  const [coachName, setCoachName] = useState('');

  useEffect(() => {
    const id = localStorage.getItem('coachId');
    const name = localStorage.getItem('coachName');
    if (!id || !name) {
      router.push('/');
      return;
    }
    setCoachId(id);
    setCoachName(name);

    async function fetchData() {
      const [roundRes, playersRes, feedbackRes] = await Promise.all([
        supabase.from('rounds').select('*').eq('id', roundId).single(),
        supabase.from('players').select('*').eq('is_active', true).order('name'),
        supabase.from('feedback').select('*').eq('round_id', roundId).eq('coach_id', id!),
      ]);

      setRound(roundRes.data as Round);
      const fetchedPlayers = (playersRes.data || []) as Player[];
      const fetchedFeedback = (feedbackRes.data || []) as Feedback[];
      setPlayers(fetchedPlayers);

      const state: FeedbackState = {};
      for (const player of fetchedPlayers) {
        const existing = fetchedFeedback.find(
          (f) => f.player_id === player.id
        );
        state[player.id] = {
          text: existing?.feedback_text || '',
          saved: !!existing,
          saving: false,
        };
      }
      setFeedbackState(state);
      setLoading(false);
    }
    fetchData();
  }, [roundId, router]);

  const saveFeedback = useCallback(
    async (playerId: string) => {
      const text = feedbackState[playerId]?.text || '';
      if (!text.trim()) return;

      setFeedbackState((prev) => ({
        ...prev,
        [playerId]: { ...prev[playerId], saving: true },
      }));

      await supabase.from('feedback').upsert(
        {
          coach_id: coachId,
          player_id: playerId,
          round_id: roundId,
          feedback_text: text.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'coach_id,player_id,round_id' }
      );

      setFeedbackState((prev) => ({
        ...prev,
        [playerId]: { ...prev[playerId], saved: true, saving: false },
      }));
    },
    [coachId, roundId, feedbackState]
  );

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center py-12 text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!round) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center py-12 text-gray-500">Round not found.</div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/dashboard" className="text-sharks-blue text-sm hover:underline">
          &larr; Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-gray-800 mt-2">
          Round {round.round_number} Feedback
        </h1>
        <p className="text-gray-500 text-sm">
          Entering feedback as <span className="font-medium">{coachName}</span>
          {round.opponent && <> &middot; vs {round.opponent}</>}
        </p>
      </div>

      {players.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500">No players in the roster yet.</p>
          <Link href="/players" className="text-sharks-blue hover:underline text-sm mt-2 inline-block">
            Add players to get started
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {players.map((player) => {
            const state = feedbackState[player.id] || { text: '', saved: false, saving: false };
            return (
              <div key={player.id} className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {player.jersey_number !== null && (
                      <span className="bg-sharks-light text-sharks-blue text-sm font-bold px-2 py-0.5 rounded">
                        #{player.jersey_number}
                      </span>
                    )}
                    <h3 className="font-semibold text-gray-800">{player.name}</h3>
                  </div>
                  {state.saved && !state.saving && (
                    <span className="text-green-600 text-xs font-medium flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Saved
                    </span>
                  )}
                </div>
                <textarea
                  value={state.text}
                  onChange={(e) =>
                    setFeedbackState((prev) => ({
                      ...prev,
                      [player.id]: { ...prev[player.id], text: e.target.value, saved: false },
                    }))
                  }
                  onBlur={() => saveFeedback(player.id)}
                  placeholder="Enter your feedback for this player..."
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-sharks-blue/30 focus:border-sharks-blue resize-none"
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={() => saveFeedback(player.id)}
                    disabled={state.saving || !state.text.trim()}
                    className="bg-sharks-blue text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-sharks-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {state.saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
