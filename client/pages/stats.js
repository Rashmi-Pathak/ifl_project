// Page: /client/pages/stats.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import { Award, Footprints } from 'lucide-react';

export default function StatsPage() {
  const [stats, setStats] = useState({ scorers: [], assisters: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchLeaderboards() {
      try {
        const response = await axios.get('http://localhost:5000/api/stats/leaderboards');
        setStats(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching leaderboards:", err);
        setError(err.message || 'Failed to load stats');
        setLoading(false);
      }
    }
    fetchLeaderboards();
  }, []);

  const StatTable = ({ title, icon, data, valueKey, valueLabel }) => (
    <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
      <h2 className="text-2xl font-bold mb-4 flex items-center text-blue-400">
        {icon}
        <span className="ml-2">{title}</span>
      </h2>
      <table className="min-w-full divide-y divide-gray-700">
        <thead className="bg-gray-700">
          <tr>
            <th className="px-4 py-2 text-left text-xs text-gray-300">#</th>
            <th className="px-4 py-2 text-left text-xs text-gray-300">Player</th>
            <th className="px-4 py-2 text-left text-xs text-gray-300">Team</th>
            <th className="px-4 py-2 text-right text-xs text-gray-300">{valueLabel}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-700">
          {data.map((player, index) => (
            <tr key={player.player_id} className="hover:bg-gray-750">
              <td className="px-4 py-2 whitespace-nowrap font-semibold">{index + 1}</td>
              <td className="px-4 py-2 whitespace-nowrap text-sm">{player.name}</td>
              <td className="px-4 py-2 whitespace-nowrap text-xs text-gray-400">{player.team}</td>
              <td className="px-4 py-2 whitespace-nowrap text-sm font-bold text-right text-yellow-400">{player[valueKey]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      <Head><title>Overall Stats & Leaderboards | IFL</title></Head>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-blue-400">Player Leaderboards</h1>

        {loading && <p className="text-center text-gray-400">Loading leaderboards...</p>}
        {error && <p className="text-center text-red-500">Error: {error}</p>}

        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <StatTable
              title="Golden Boot (Top Scorers)"
              icon={<Award size={24} className="fill-blue-400 text-blue-400" />}
              data={stats.scorers}
              valueKey="total_goals"
              valueLabel="Goals"
            />
            <StatTable
              title="Top Playmakers (Assists)"
              icon={<Footprints size={24} className="text-green-400" />}
              data={stats.assisters}
              valueKey="total_assists"
              valueLabel="Assists"
            />
          </div>
        )}
      </div>
    </>
  );
}