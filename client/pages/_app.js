// File: /client/pages/_app.js
// --- Updated to support per-page layouts ---

import '../styles/globals.css';
import Header from '../components/Header'; // Default Header
import Footer from '../components/Footer'; // Default Footer

// Import Swiper CSS globally (needed for Hero slider etc.)
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

function MyApp({ Component, pageProps }) {
  // Use the layout defined at the page level, if available
  // otherwise, use the default layout (Header + Footer)
  const getLayout = Component.getLayout || ((page) => (
    <div className="flex flex-col min-h-screen bg-gray-900 text-white">
      <Header />
      <main className="grow">{page}</main>
      <Footer />
    </div>
  ));

  // Render the page wrapped in the chosen layout
  return getLayout(<Component {...pageProps} />);
}

export default MyApp;