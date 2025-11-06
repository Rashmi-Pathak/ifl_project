// This is your main news listing page: /client/pages/news.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import Link from 'next/link';

export default function NewsListPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from the new /api/news endpoint
  useEffect(() => {
    async function fetchNews() {
      try {
        const response = await axios.get('http://localhost:5000/api/news');
        setArticles(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching news:", err);
        setError(err.message || 'Failed to fetch news');
        setLoading(false);
      }
    }
    fetchNews();
  }, []); // Run once on page load

  return (
    <>
      <Head>
        <title>News | IFL</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-blue-400">
          Latest News
        </h1>

        {/* Category Filters (Placeholder) */}
        <div className="mb-6 flex space-x-2 overflow-x-auto pb-2">
             <button className="bg-blue-600 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">All News</button>
             <button className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">Match Reports</button>
             <button className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">Team News</button>
             <button className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">Transfer News</button>
             <button className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">Announcements</button>
        </div>

        {/* Loading and Error States */}
        {loading && <p className="text-center text-gray-400">Loading news...</p>}
        {error && <p className="text-center text-red-500">Error: {error}</p>}

        {/* News Grid / List */}
        {!loading && !error && articles.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Link 
                href={`/news/${article.slug}`} // Link to the dynamic article page
                key={article.article_id}
                className="bg-gray-800 rounded-lg overflow-hidden shadow-lg group transition duration-300 hover:shadow-blue-500/30"
              >
                {/* Image */}
                <div className="w-full h-48 overflow-hidden">
                   <img
                     src={article.featured_image_url || 'https://placehold.co/600x400/cccccc/ffffff?text=News'}
                     alt={article.title}
                     className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                   />
                </div>
                {/* Content */}
                <div className="p-4">
                  <span className="text-xs font-semibold text-blue-400 uppercase">
                    {article.category}
                  </span>
                  <h3 className="text-lg font-bold mt-2 mb-2 group-hover:text-blue-300 transition duration-200 h-16 overflow-hidden">
                    {article.title}
                  </h3>
                  {/* <p className="text-sm text-gray-400 mb-3 h-12 overflow-hidden">
                    {article.excerpt}... 
                  </p> */}
                  <p className="text-xs text-gray-500">
                    {new Date(article.published_at).toLocaleDateString('en-US', {
                      month: 'long', day: 'numeric', year: 'numeric'
                    })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Message if no articles found */}
        {!loading && !error && articles.length === 0 && (
          <p className="text-center text-gray-500">No news articles found.</p>
        )}
      </div>
    </>
  );
}