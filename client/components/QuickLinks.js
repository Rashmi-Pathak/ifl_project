// This is your updated QuickLinks component: /client/components/QuickLinks.js

import Link from 'next/link';
import { Calendar, ListOrdered, BarChartHorizontal, Shield } from 'lucide-react';

// This is a small component for each link item
const LinkItem = ({ href, icon, title }) => {
  return (
    <Link 
      href={href} 
      className="flex flex-col items-center justify-center p-6 bg-gray-800 rounded-lg shadow-lg hover:bg-gray-700 transition duration-300 group"
    >
      {/* We pass the icon component as a 'prop' */}
      {icon}
      <span className="mt-2 text-sm font-medium text-gray-300 group-hover:text-white">
        {title}
      </span>
    </Link>
  );
};

export default function QuickLinks() {
  return (
    // We use a CSS Grid for the 4-column layout
    // CHANGED: Removed "-mt-16" and "relative z-10". Added "py-12".
    <div className="max-w-7xl mx-auto px-4 py-12">
      
      {/* CHANGED: Added this title */}
      <h2 className="text-2xl font-bold text-center mb-6">
        What Are You Looking For?
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <LinkItem 
          href="/matches" 
          icon={<Calendar size={32} className="text-blue-400" />} 
          title="Fixtures & Results" 
        />
        <LinkItem 
          href="/points-table" 
          icon={<ListOrdered size={32} className="text-blue-400" />} 
          title="Points Table" 
        />
        <LinkItem 
          href="/stats" 
          icon={<BarChartHorizontal size={32} className="text-blue-400" />} 
          title="Overall Stats" 
        />
        <LinkItem 
          href="/teams" 
          icon={<Shield size={32} className="text-blue-400" />} 
          title="All Teams" 
        />
      </div>
    </div>
  );
}