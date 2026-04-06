'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Round } from '@/lib/database.types';

export default function Dashboard() {
  const router = useRouter();
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);
  const [coachName, setCoachName] = useState('');
  const [isHeadCoach, setIsHeadCoach] = useState(false);

  useEffect(() => {
    const name = localStorage.getItem('coachName');
    if (!name) {
      router.push('/');
      return;
    }
    setCoachName(name);
    setIsHeadCoach(localStorage.getItem('isHeadCoach') === 'true');

    async function fetchRounds() {
      const { data } = await supabase
        .from('rounds')
        .select('*')
        .order('round_number', { ascending: false });
      setRounds((data || []) as Round[]);
      setLoading(false);
    }
    fetchRounds();
  }, [router]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center py-12 text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 text-sm">Welcome, {coachName}</p>
        </div>
        <Link
          href="/rounds"
          className="bg-sharks-blue text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-sharks-dark transition-colors"
        >
          Manage Rounds
        </Link>
      </div>

      {rounds.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500">No rounds yet.</p>
          <Link href="/rounds" className="text-sharks-blue hover:underline text-sm mt-2 inline-block">
            Add a round to get started
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {rounds.map((round) => (
            <div
              key={round.id}
              className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    Round {round.round_number}
                  </h2>
                  <div className="flex gap-3 mt-1 text-sm text-gray-500">
                    {round.date && (
                      <span>{new Date(round.date + 'T00:00:00').toLocaleDateString('en-AU')}</span>
                    )}
                    {round.opponent && <span>vs {round.opponent}</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/feedback/${round.id}`}
                    className="bg-sharks-blue text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-sharks-dark transition-colors"
                  >
                    Enter Feedback
                  </Link>
                  {isHeadCoach && (
                    <Link
                      href={`/review/${round.id}`}
                      className="bg-white text-sharks-blue border-2 border-sharks-blue px-4 py-2 rounded-lg text-sm font-medium hover:bg-sharks-light transition-colors"
                    >
                      Review
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
