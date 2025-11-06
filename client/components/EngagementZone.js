// This is your new component: /client/components/EngagementZone.js

import Link from 'next/link';
import { Vote, MessageSquare, Swords } from 'lucide-react';

// A reusable card component
const EngagementCard = ({ href, icon, title, subtitle, bgClass }) => (
  <Link href={href} className={`relative flex flex-col items-center justify-center p-8 rounded-lg shadow-xl text-white overflow-hidden group ${bgClass}`}>
    {/* Background icon */}
    <div className="absolute -bottom-4 -right-4 text-black text-opacity-10">
      {icon}
    </div>

    {/* Content */}
    <div className="relative z-10 text-center">
      <div className="p-4 bg-black bg-opacity-20 rounded-full inline-block">
        {icon}
      </div>
      <h3 className="mt-4 text-2xl font-bold">{title}</h3>
      <p className="text-sm text-gray-200">{subtitle}</p>
    </div>

    {/* Hover Arrow */}
    <div className="absolute top-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity">
      &rarr;
    </div>
  </Link>
);

export default function EngagementZone() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h2 className="text-2xl font-bold text-center mb-6">Engagement Zone</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <EngagementCard
          href="/polls"
          icon={<Vote size={60} />}
          title="Viewers Choice"
          subtitle="Vote for Goal of the Season!"
          bgClass="bg-gradient-to-br from-blue-600 to-blue-800"
        />
        <EngagementCard
          href="/polls/fan-poll"
          icon={<MessageSquare size={60} />}
          title="Fan Poll"
          subtitle="Make your voice heard!"
          bgClass="bg-gradient-to-br from-indigo-600 to-indigo-800"
        />
        <EngagementCard
          href="/fantasy"
          icon={<Swords size={60} />}
          title="IFL Fantasy"
          subtitle="Don't just watch, PLAY IT!"
          bgClass="bg-gradient-to-br from-purple-600 to-purple-800"
        />
      </div>
    </div>
  );
}