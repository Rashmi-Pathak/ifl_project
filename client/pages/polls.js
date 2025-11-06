// Page: /client/pages/polls.js
import Head from 'next/head';
import { useState } from 'react';
import { Vote, Target, Zap } from 'lucide-react';

export default function PollsPage() {
  const [voted, setVoted] = useState(false);
  const [activeTab, setActiveTab] = useState('goal');

  const handleVote = () => {
    // Placeholder function - in a real app, this would call /api/polls/vote
    setVoted(true);
    setTimeout(() => setVoted(false), 3000); 
  };

  const categories = [
    { id: 'goal', title: 'Goal of the Season', icon: <Target size={20} />, nominees: ['Scorer A', 'Scorer B', 'Scorer C'] },
    { id: 'save', title: 'Save of the Season', icon: <Zap size={20} />, nominees: ['Keeper X', 'Keeper Y', 'Keeper Z'] },
  ];

  const currentCategory = categories.find(c => c.id === activeTab);

  return (
    <>
      <Head><title>Fan Polls & Voting | IFL</title></Head>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-blue-400 flex items-center">
          <Vote size={28} className="mr-3" /> Viewers Choice Awards
        </h1>
        
        {/* Tabs */}
        <div className="flex space-x-4 border-b border-gray-700 mb-6">
          {categories.map((cat) => (
            <button 
              key={cat.id} 
              onClick={() => setActiveTab(cat.id)}
              className={`pb-3 text-lg font-semibold border-b-2 transition duration-200 ${
                activeTab === cat.id 
                  ? 'border-blue-500 text-white' 
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {/* Voting Content */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
          <h2 className="text-xl font-bold mb-4">{currentCategory.title} Nominees</h2>
          
          {currentCategory.nominees.map((nominee, index) => (
            <div key={nominee} className="flex justify-between items-center bg-gray-700 p-4 rounded-md mb-3">
              <span className="font-medium">{index + 1}. {nominee}</span>
              <button 
                onClick={handleVote} 
                className="bg-green-600 hover:bg-green-700 text-white text-sm font-bold py-2 px-4 rounded transition duration-300 disabled:bg-gray-500"
                disabled={voted}
              >
                {voted ? 'Voted!' : 'Vote'}
              </button>
            </div>
          ))}

          {voted && (
            <p className="text-center text-green-500 mt-4 font-bold">Thank you for your vote!</p>
          )}

          <p className="text-sm text-gray-500 mt-6">Note: The actual voting mechanism requires dedicated Admin CRUD and API endpoints for polls and votes.</p>
        </div>
      </div>
    </>
  );
}