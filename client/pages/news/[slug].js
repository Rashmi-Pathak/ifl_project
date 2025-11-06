// This is your dynamic single article page: /client/pages/news/[slug].js
// --- Added extra check for slug ---

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Head from 'next/head';
import Link from 'next/link';
import { Calendar, User } from 'lucide-react'; // Icons

export default function ArticlePage() {
  const router = useRouter();
  const { slug } = router.query; // Get the 'slug' from the URL

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true); // Start loading immediately
  const [error, setError] = useState(null);

  // Fetch data when the 'slug' from the router is available AND is a string
  useEffect(() => {
    // Only fetch if the slug is available AND is a string
    if (slug && typeof slug === 'string') {
      async function fetchArticle() {
        // We might have already finished loading if slug wasn't ready initially
        // Set loading true again just before fetching
        setLoading(true); 
        setError(null);
        console.log(`Fetching article with slug: ${slug}`); // Add console log for debugging
        try {
          const response = await axios.get(`http://localhost:5000/api/news/${slug}`);
          setArticle(response.data);
          setLoading(false);
        } catch (err) {
          console.error(`Error fetching article ${slug}:`, err);
          if (err.response && err.response.status === 404) {
             setError('Article not found.');
          } else {
             // More specific error from Axios if available
             setError(err.response?.data?.message || err.message || 'Failed to fetch article');
          }
          setLoading(false);
        }
      }
      fetchArticle();
    } else if (router.isReady) {
        // If router is ready but slug is still not a string, it's likely an invalid URL
        // We set loading false here because we aren't fetching
        setLoading(false); 
        // We could potentially set an error here too if needed
        // setError("Invalid article URL."); 
    }
    // Depend on router.isReady as well, to wait for query params
  }, [slug, router.isReady]); 

  // Loading State - Show loading until router is ready AND fetch is complete
  if (loading || !router.isReady) {
    return <div className="max-w-4xl mx-auto px-4 py-8 text-center">Loading article...</div>;
  }

  // Error State
  if (error) {
     return (
         <div className="max-w-4xl mx-auto px-4 py-8 text-center text-red-500">
            Error: {error} <Link href="/news" className="text-blue-400 underline ml-2">Back to News</Link>
         </div>
     );
  }
  
  // Data not found after trying to fetch
  if (!article) {
    // This condition might be hit if the fetch completed but returned no data (e.g., unexpected API response)
    // Or if the slug was invalid from the start and we didn't fetch.
    return (
        <div className="max-w-4xl mx-auto px-4 py-8 text-center text-gray-500">
            Article data could not be loaded. It might not exist. 
            <Link href="/news" className="text-blue-400 underline ml-2">Back to News</Link>
        </div>
    );
  }

  // Format date
  const formattedDate = new Date(article.published_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <>
      <Head>
        <title>{article.title} | News | IFL</title>
      </Head>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Article Header */}
        <div className="mb-6 border-b border-gray-700 pb-4">
          <Link href="/news" className="text-sm text-blue-400 hover:underline mb-2 block">&larr; Back to News</Link>
          <p className="text-sm font-semibold text-blue-400 uppercase">{article.category}</p>
          <h1 className="text-3xl md:text-4xl font-bold my-2">{article.title}</h1>
          <div className="text-xs text-gray-500 flex items-center space-x-4">
            <span><Calendar size={12} className="inline mr-1"/> Published: {formattedDate}</span>
            {article.author_name && <span><User size={12} className="inline mr-1"/> By {article.author_name}</span>}
          </div>
        </div>

        {/* Featured Image */}
        {article.featured_image_url && (
          <img 
            src={article.featured_image_url} 
            alt={article.title}
            className="w-full h-auto max-h-[400px] object-cover rounded-lg mb-6 shadow-md"
          />
        )}

        {/* Article Content */}
        <div 
          className="prose prose-invert prose-lg max-w-none prose-p:text-gray-300 prose-headings:text-white prose-a:text-blue-400"
          dangerouslySetInnerHTML={{ __html: article.content }} 
        />
        {/* If content is just plain text, replace the above div with:
        <p className="text-gray-300 whitespace-pre-line">{article.content}</p> 
        */}
      </div>
    </>
  );
}