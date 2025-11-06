// This is your new component: /client/components/SeasonStats.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart2, TrendingUp, Trophy } from 'lucide-react'; // Example icons

// A reusable stat card
const StatCard = ({ value, label, icon }) => (
  <div className="bg-gradient-to-br from-gray-700 to-gray-800 p-6 rounded-lg text-center shadow-lg">
    <div className="text-blue-300 mb-2">{icon}</div>
    <div className="text-4xl font-bold">{value}</div>
    <div className="text-sm text-gray-400">{label}</div>
  </div>
);

export default function SeasonStats() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSummary() {
      try {
        const response = await axios.get('http://localhost:5000/api/stats/season-summary');
        setSummary(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching season summary:", err);
        setLoading(false);
      }
    }
    fetchSummary();
  }, []);

  return (
    <div className="bg-gray-800 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-center mb-6">IFL 2025 In Numbers</h2>

        {loading && <p className="text-center">Loading stats...</p>}

        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
            {/* Stat Cards */}
            <StatCard value={summary.totalGoals} label="Total Goals" icon={<BarChart2 size={32} className="mx-auto"/>} />
            <StatCard value={summary.totalSixesEquivalent} label="Shots on Target" icon={<TrendingUp size={32} className="mx-auto"/>} /> 

            {/* Winner Card - slightly larger */}
            <div className="md:col-span-2 lg:col-span-1 lg:order-first bg-gradient-to-br from-blue-800 to-blue-900 p-6 rounded-lg text-center shadow-xl flex flex-col items-center justify-center h-full">
               <Trophy size={40} className="text-yellow-400 mb-2"/>
               <div className="text-sm text-gray-300 mb-2">SEASON WINNER</div>
               <img src={summary.seasonWinner.logo_url} alt={summary.seasonWinner.name} className="w-20 h-20 rounded-full mx-auto border-2 border-yellow-400 mb-2" />
               <div className="text-xl font-bold">{summary.seasonWinner.name}</div>
            </div>

            <StatCard value={summary.totalFoursEquivalent} label="Completed Passes" icon={<BarChart2 size={32} className="mx-auto"/>} />
          </div>
        )}
      </div>
    </div>
  );
}