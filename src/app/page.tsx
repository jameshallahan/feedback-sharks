'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Coach } from '@/lib/database.types';

export default function Home() {
  const router = useRouter();
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCoaches() {
      const { data } = await supabase
        .from('coaches')
        .select('*')
        .order('is_head_coach', { ascending: false })
        .order('name');
      setCoaches((data || []) as Coach[]);
      setLoading(false);
    }
    fetchCoaches();
  }, []);

  function selectCoach(coach: Coach) {
    localStorage.setItem('coachId', coach.id);
    localStorage.setItem('coachName', coach.name);
    localStorage.setItem('isHeadCoach', String(coach.is_head_coach));
    router.push('/dashboard');
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-sharks-blue rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">SS</span>
          </div>
          <h1 className="text-3xl font-bold text-sharks-dark">Sorrento Sharks</h1>
          <p className="text-gray-500 mt-1">Feedback Tracker</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 text-center">
            Select your name to continue
          </h2>

          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading coaches...</div>
          ) : (
            <div className="space-y-3">
              {coaches.map((coach) => (
                <button
                  key={coach.id}
                  onClick={() => selectCoach(coach)}
                  className="w-full text-left px-4 py-3 rounded-lg border-2 border-gray-100 hover:border-sharks-blue hover:bg-sharks-light transition-all flex items-center justify-between group"
                >
                  <div>
                    <p className="font-medium text-gray-800 group-hover:text-sharks-dark">
                      {coach.name}
                    </p>
                    <p className="text-sm text-gray-400">
                      {coach.is_head_coach ? 'Head Coach' : 'Assistant Coach'}
                    </p>
                  </div>
                  <svg
                    className="w-5 h-5 text-gray-300 group-hover:text-sharks-blue transition-colors"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
