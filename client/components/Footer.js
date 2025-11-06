import Link from 'next/link';
import { Twitter, Facebook, Instagram, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Top section: Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          {/* Teams */}
          <div>
            <h5 className="font-bold text-white mb-3">TEAMS</h5>
            <ul className="space-y-2">
              <li><Link href="/teams/mum" className="hover:text-white">Mumbai City FC</Link></li>
              <li><Link href="/teams/goa" className="hover:text-white">Goa Gladiators</Link></li>
              <li><Link href="/teams/ben" className="hover:text-white">Bengaluru Beasts</Link></li>
              {/* We can fetch this list from the API later */}
            </ul>
          </div>
          
          {/* About */}
          <div>
            <h5 className="font-bold text-white mb-3">ABOUT</h5>
            <ul className="space-y-2">
              <li><Link href="/about" className="hover:text-white">About IFL</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            </ul>
          </div>
          
          {/* Guidelines */}
          <div>
            <h5 className="font-bold text-white mb-3">GUIDELINES</h5>
            <ul className="space-y-2">
              <li><Link href="/guidelines/conduct" className="hover:text-white">Code of Conduct</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Follow Us */}
          <div>
            <h5 className="font-bold text-white mb-3">FOLLOW US</h5>
            <div className="flex space-x-4">
              <Link href="#" className="hover:text-white"><Twitter size={20} /></Link>
              <Link href="#" className="hover:text-white"><Facebook size={20} /></Link>
              <Link href="#" className="hover:text-white"><Instagram size={20} /></Link>
              <Link href="#" className="hover:text-white"><Youtube size={20} /></Link>
            </div>
          </div>
        </div>

        {/* Bottom section: Copyright */}
        <div className="border-t border-gray-800 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Indian Futbol League. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}