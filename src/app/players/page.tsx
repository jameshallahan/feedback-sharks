'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Player } from '@/lib/database.types';

export default function PlayersPage() {
  const router = useRouter();
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [adding, setAdding] = useState(false);
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('coachName')) {
      router.push('/');
      return;
    }
    fetchPlayers();
  }, [router]);

  async function fetchPlayers() {
    const { data } = await supabase
      .from('players')
      .select('*')
      .order('name');
    setPlayers((data || []) as Player[]);
    setLoading(false);
  }

  async function addPlayer(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);

    await supabase.from('players').insert({
      name: name.trim(),
      jersey_number: jerseyNumber ? parseInt(jerseyNumber) : null,
    });

    setName('');
    setJerseyNumber('');
    setAdding(false);
    fetchPlayers();
  }

  async function toggleActive(player: Player) {
    await supabase
      .from('players')
      .update({ is_active: !player.is_active })
      .eq('id', player.id);
    fetchPlayers();
  }

  const activePlayers = players.filter((p) => p.is_active);
  const inactivePlayers = players.filter((p) => !p.is_active);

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
        <h1 className="text-2xl font-bold text-gray-800 mt-2">Players</h1>
        <p className="text-gray-500 text-sm">Manage your team roster</p>
      </div>

      {/* Add player form */}
      <form onSubmit={addPlayer} className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Add Player</h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Player name"
            required
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sharks-blue/30 focus:border-sharks-blue"
          />
          <input
            type="number"
            value={jerseyNumber}
            onChange={(e) => setJerseyNumber(e.target.value)}
            placeholder="#"
            min="0"
            max="99"
            className="w-20 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sharks-blue/30 focus:border-sharks-blue"
          />
          <button
            type="submit"
            disabled={adding || !name.trim()}
            className="bg-sharks-blue text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-sharks-dark transition-colors disabled:opacity-40"
          >
            {adding ? 'Adding...' : 'Add'}
          </button>
        </div>
      </form>

      {/* Active players */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">
            Active Players ({activePlayers.length})
          </h2>
        </div>
        {activePlayers.length === 0 ? (
          <div className="p-5 text-center text-gray-400 text-sm">
            No active players. Add players above.
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {activePlayers.map((player) => (
              <li key={player.id} className="px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {player.jersey_number !== null && (
                    <span className="bg-sharks-light text-sharks-blue text-sm font-bold px-2 py-0.5 rounded">
                      #{player.jersey_number}
                    </span>
                  )}
                  <span className="text-gray-800 font-medium">{player.name}</span>
                </div>
                <button
                  onClick={() => toggleActive(player)}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Deactivate
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Inactive players */}
      {inactivePlayers.length > 0 && (
        <div className="mt-4">
          <button
            onClick={() => setShowInactive(!showInactive)}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            {showInactive ? 'Hide' : 'Show'} inactive players ({inactivePlayers.length})
          </button>
          {showInactive && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <ul className="divide-y divide-gray-50">
                {inactivePlayers.map((player) => (
                  <li key={player.id} className="px-5 py-3 flex items-center justify-between opacity-60">
                    <div className="flex items-center gap-2">
                      {player.jersey_number !== null && (
                        <span className="bg-gray-100 text-gray-500 text-sm font-bold px-2 py-0.5 rounded">
                          #{player.jersey_number}
                        </span>
                      )}
                      <span className="text-gray-600">{player.name}</span>
                    </div>
                    <button
                      onClick={() => toggleActive(player)}
                      className="text-xs text-green-600 hover:text-green-800 font-medium"
                    >
                      Reactivate
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
