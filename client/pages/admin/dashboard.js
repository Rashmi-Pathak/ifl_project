// Page: /client/pages/admin/dashboard.js
import Head from 'next/head';
import AdminLayout from '../../components/AdminLayout'; 
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, ClipboardList, Trophy } from 'lucide-react'; // Icons

const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export default function AdminDashboardPage() {
  const [adminName, setAdminName] = useState('');
  const [stats, setStats] = useState({ totalTeams: '-', totalPlayers: '-', totalMatches: '-' });
  const [loading, setLoading] = useState(true);

  // Fetch Stats
  const fetchStats = async () => {
    setLoading(true);
    try {
        const headers = getAuthHeaders();
        // Fetch counts from endpoints we already built (reusing full results for now)
        const [teamsRes, playersRes, matchesRes] = await Promise.all([
            axios.get('http://localhost:5000/api/admin/teams', { headers }),
            axios.get('http://localhost:5000/api/admin/players', { headers }),
            axios.get('http://localhost:5000/api/admin/matches', { headers }) 
        ]);

        setStats({
            totalTeams: teamsRes.data?.length || 0,
            totalPlayers: playersRes.data?.length || 0,
            totalMatches: matchesRes.data?.length || 0
        });
    } catch (e) {
        console.error("Failed to fetch dashboard stats. Token might be expired or server error.", e);
        // Optionally redirect to login if 401/403
    } finally {
        setLoading(false);
    }
  };


  useEffect(() => {
    // Get admin name from localStorage
    const adminUserData = localStorage.getItem('adminUser');
    if (adminUserData) {
      try {
        const adminUser = JSON.parse(adminUserData);
        setAdminName(adminUser.name || 'Admin');
      } catch (e) { setAdminName('Admin'); }
    } else { setAdminName('Admin'); }

    // Fetch stats on mount
    fetchStats();
  }, []);

  // Stat Card Component
  const StatCard = ({ title, value, icon }) => (
    <div className="bg-gray-800 p-6 rounded-lg shadow-md flex items-center justify-between">
      <div>
        <h2 className="text-sm font-medium text-gray-400">{title}</h2>
        <p className="text-3xl font-bold text-white mt-1">
            {loading ? '...' : value}
        </p>
      </div>
      {icon}
    </div>
  );


  return (
    <>
      <Head>
        <title>Dashboard | IFL Admin</title>
      </Head>
      <h1 className="text-3xl font-bold mb-6">Welcome, {adminName}!</h1>
      <p className="text-gray-400 mb-8">
        This is the IFL Admin Dashboard. Use the sidebar to manage teams, players, matches, news, and more.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         <StatCard 
             title="Total Teams" 
             value={stats.totalTeams} 
             icon={<Users size={36} className="text-blue-400"/>} 
         />
         <StatCard 
             title="Total Players" 
             value={stats.totalPlayers} 
             icon={<Users size={36} className="text-green-400"/>} 
         />
         <StatCard 
             title="Total Matches" 
             value={stats.totalMatches} 
             icon={<ClipboardList size={36} className="text-red-400"/>} 
         />
      </div>
    </>
  );
}

// Apply the AdminLayout to this page
AdminDashboardPage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};