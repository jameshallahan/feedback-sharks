'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Round } from '@/lib/database.types';

export default function RoundsPage() {
  const router = useRouter();
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);
  const [roundNumber, setRoundNumber] = useState('');
  const [date, setDate] = useState('');
  const [opponent, setOpponent] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('coachName')) {
      router.push('/');
      return;
    }
    fetchRounds();
  }, [router]);

  async function fetchRounds() {
    const { data } = await supabase
      .from('rounds')
      .select('*')
      .order('round_number', { ascending: false });
    setRounds((data || []) as Round[]);
    setLoading(false);

    // Auto-suggest next round number
    if (data && data.length > 0) {
      const maxRound = Math.max(...(data as Round[]).map((r) => r.round_number));
      setRoundNumber(String(maxRound + 1));
    } else {
      setRoundNumber('1');
    }
  }

  async function addRound(e: React.FormEvent) {
    e.preventDefault();
    if (!roundNumber) return;
    setAdding(true);

    const { error } = await supabase.from('rounds').insert({
      round_number: parseInt(roundNumber),
      date: date || null,
      opponent: opponent.trim() || null,
    });

    if (error) {
      alert(`Error: ${error.message}`);
      setAdding(false);
      return;
    }

    setDate('');
    setOpponent('');
    setAdding(false);
    fetchRounds();
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center py-12 text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/dashboard" className="text-sharks-blue text-sm hover:underline">
          &larr; Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-gray-800 mt-2">Rounds</h1>
        <p className="text-gray-500 text-sm">Manage season rounds</p>
      </div>

      {/* Add round form */}
      <form onSubmit={addRound} className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Add Round</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="number"
            value={roundNumber}
            onChange={(e) => setRoundNumber(e.target.value)}
            placeholder="Round #"
            required
            min="1"
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sharks-blue/30 focus:border-sharks-blue"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sharks-blue/30 focus:border-sharks-blue"
          />
          <input
            type="text"
            value={opponent}
            onChange={(e) => setOpponent(e.target.value)}
            placeholder="Opponent"
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sharks-blue/30 focus:border-sharks-blue"
          />
          <button
            type="submit"
            disabled={adding || !roundNumber}
            className="bg-sharks-blue text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-sharks-dark transition-colors disabled:opacity-40"
          >
            {adding ? 'Adding...' : 'Add Round'}
          </button>
        </div>
      </form>

      {/* Rounds list */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">All Rounds ({rounds.length})</h2>
        </div>
        {rounds.length === 0 ? (
          <div className="p-5 text-center text-gray-400 text-sm">
            No rounds added yet.
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {rounds.map((round) => (
              <li key={round.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <span className="font-medium text-gray-800">
                    Round {round.round_number}
                  </span>
                  <div className="flex gap-3 text-sm text-gray-500">
                    {round.date && (
                      <span>{new Date(round.date + 'T00:00:00').toLocaleDateString('en-AU')}</span>
                    )}
                    {round.opponent && <span>vs {round.opponent}</span>}
                  </div>
                </div>
                <Link
                  href={`/feedback/${round.id}`}
                  className="text-sharks-blue text-sm hover:underline font-medium"
                >
                  Enter Feedback
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
