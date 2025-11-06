// Component: /client/components/AdminLayout.js
// --- Fixed: Added UserCircle to import ---
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
// Import UserCircle along with the others
import { LayoutDashboard, Users, Newspaper, Video, LogOut, ShieldCheck, UserCircle } from 'lucide-react'; 

export default function AdminLayout({ children }) {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false); 

  // Check for admin token on component mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
    } else {
      setIsAdmin(true); 
    }
  }, [router]); 

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    router.push('/'); 
  };

  // Loading state
  if (!isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-900">Loading Admin Area...</div>;
  }

  // Admin Layout
  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 p-4 flex flex-col">
        <div className="text-2xl font-bold mb-6 text-blue-400">IFL Admin</div>
        <nav className="flex-grow space-y-2">
          <Link href="/admin/dashboard" className={`flex items-center p-2 rounded hover:bg-gray-700 ${router.pathname === '/admin/dashboard' ? 'bg-blue-600' : ''}`}>
            <LayoutDashboard size={18} className="mr-3" /> Dashboard
          </Link>
          <Link href="/admin/teams" className={`flex items-center p-2 rounded hover:bg-gray-700 ${router.pathname.startsWith('/admin/teams') ? 'bg-blue-600' : ''}`}>
            <Users size={18} className="mr-3" /> Teams
          </Link>
          {/* Use the imported UserCircle icon */}
          <Link href="/admin/players" className={`flex items-center p-2 rounded hover:bg-gray-700 ${router.pathname.startsWith('/admin/players') ? 'bg-blue-600' : ''}`}>
            <UserCircle size={18} className="mr-3" /> Players 
          </Link>
          <Link href="/admin/matches" className={`flex items-center p-2 rounded hover:bg-gray-700 ${router.pathname.startsWith('/admin/matches') ? 'bg-blue-600' : ''}`}>
             <ShieldCheck size={18} className="mr-3" /> Matches
          </Link>
          <Link href="/admin/news" className={`flex items-center p-2 rounded hover:bg-gray-700 ${router.pathname.startsWith('/admin/news') ? 'bg-blue-600' : ''}`}>
            <Newspaper size={18} className="mr-3" /> News Articles
          </Link>
          <Link href="/admin/videos" className={`flex items-center p-2 rounded hover:bg-gray-700 ${router.pathname.startsWith('/admin/videos') ? 'bg-blue-600' : ''}`}>
            <Video size={18} className="mr-3" /> Videos
          </Link>
        </nav>
        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center p-2 rounded hover:bg-red-700 mt-4 bg-red-600 w-full text-left"
        >
          <LogOut size={18} className="mr-3" /> Logout
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 overflow-auto">
        {children} 
      </main>
    </div>
  );
}