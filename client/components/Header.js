// Component: /client/components/Header.js
// --- Fixed: Added LogIn to import ---
import Link from 'next/link';
// Add LogIn to the import list
import { ChevronDown, BarChart3, Bot, Images, MapPin, LogIn } from 'lucide-react'; 

// Helper component for dropdown items
const DropdownItem = ({ href, children }) => (
  <Link href={href} className="block px-4 py-2 text-sm text-gray-300 hover:bg-blue-600 hover:text-white">
    {children}
  </Link>
);

export default function Header() {
  return (
    // Main header navigation
    <nav className="bg-gradient-to-r from-gray-900 to-gray-800 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          
          {/* 1. Logo and Main Links */}
          <div className="flex items-center space-x-6">
            {/* Logo */}
            <Link href="/" className="text-2xl font-bold text-blue-400 hover:text-blue-300">
              IFL
            </Link>

            {/* Main Links */}
            <div className="hidden md:flex items-center space-x-4">
              <Link href="/matches" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                MATCHES
              </Link>
              <Link href="/points-table" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                POINTS TABLE
              </Link>

              {/* Videos Dropdown */}
              <div className="relative group">
                <button className="flex items-center px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                  <span>VIDEOS</span>
                  <ChevronDown size={16} className="ml-1" />
                </button>
                <div className="absolute left-0 mt-0 w-48 bg-gray-800 rounded-md shadow-lg py-1 hidden group-hover:block">
                  <DropdownItem href="/videos">Latest</DropdownItem> 
                  <DropdownItem href="/videos/highlights">Highlights</DropdownItem>
                  <DropdownItem href="/videos/interviews">Interviews</DropdownItem>
                </div>
              </div>

              {/* News Dropdown */}
              <div className="relative group">
                <button className="flex items-center px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                  <span>NEWS</span>
                  <ChevronDown size={16} className="ml-1" />
                </button>
                <div className="absolute left-0 mt-0 w-48 bg-gray-800 rounded-md shadow-lg py-1 hidden group-hover:block">
                  <DropdownItem href="/news">All News</DropdownItem>
                  <DropdownItem href="/news/match-reports">Match Reports</DropdownItem>
                  <DropdownItem href="/news/transfers">Transfer News</DropdownItem>
                </div>
              </div>

              <Link href="/teams" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                TEAMS
              </Link>
            </div>
          </div>

          {/* 2. Right-side Links & Icons */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/fantasy" className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-yellow-400 hover:bg-gray-700">
              <Bot size={18} className="mr-1" />
              FANTASY
            </Link>
            
            {/* More Dropdown */}
            <div className="relative group">
              <button className="flex items-center px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                <span>MORE</span>
                <ChevronDown size={16} className="ml-1" />
              </button>
              {/* The actual dropdown menu */}
              <div className="absolute right-0 mt-0 w-48 bg-gray-800 rounded-md shadow-lg py-1 hidden group-hover:block">
                <DropdownItem href="/stats"><BarChart3 size={16} className="inline-block mr-2" />Stats</DropdownItem>
                <DropdownItem href="/photos"><Images size={16} className="inline-block mr-2" />Photos</DropdownItem>
                <DropdownItem href="/venues"><MapPin size={16} className="inline-block mr-2" />Venues</DropdownItem>
                <DropdownItem href="/about">About Us</DropdownItem>
                {/* Use the imported LogIn icon */}
                <DropdownItem href="/admin/login"><LogIn size={16} className="inline-block mr-2" />Admin Login</DropdownItem> 
              </div>
            </div>
          </div>
          
          {/* Mobile Menu Button (placeholder) */}
          <div className="md:hidden flex items-center">
            <button className="text-white hover:text-gray-300">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}