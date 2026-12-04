import { Link } from 'react-router-dom';
import { BookOpen, Heart, Mail, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#104D35] text-white mt-20 border-t border-[#176B45]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#E8F5EC] text-[#104D35] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="font-serif text-xl font-semibold tracking-tight">BookBridge</span>
            </Link>
            <p className="text-sm text-[#D7E9D7]/90 leading-relaxed">
              A university community service initiative connecting generous book donors with
              students and readers across Pakistan — 100% free, forever.
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs text-[#E8F5EC] bg-[#176B45] px-3 py-1.5 rounded-full">
              <Heart className="w-3.5 h-3.5" />
              <span>Zero fees. Purely community-driven.</span>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#D7E9D7] mb-4">
              Explore Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link to="/browse" className="hover:text-white hover:underline">
                  Browse All Books
                </Link>
              </li>
              <li>
                <Link to="/donate" className="hover:text-white hover:underline">
                  Donate a Book
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white hover:underline">
                  About BookBridge
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white hover:underline">
                  Contact &amp; Help
                </Link>
              </li>
            </ul>
          </div>

          {/* Academic Collections */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#D7E9D7] mb-4">
              Student Collections
            </h4>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link
                  to="/browse?category=School+Books&classGrade=Class+9"
                  className="hover:text-white hover:underline"
                >
                  Books for Class 9
                </Link>
              </li>
              <li>
                <Link
                  to="/browse?category=School+Books&educationBoard=Cambridge+(O+Level)"
                  className="hover:text-white hover:underline"
                >
                  Cambridge O Level Books
                </Link>
              </li>
              <li>
                <Link
                  to="/browse?category=School+Books&educationBoard=Cambridge+(A+Level)"
                  className="hover:text-white hover:underline"
                >
                  Cambridge A Level Books
                </Link>
              </li>
              <li>
                <Link
                  to="/browse?category=School+Books&educationBoard=Federal+Board+(FBISE)"
                  className="hover:text-white hover:underline"
                >
                  Federal Board (FBISE)
                </Link>
              </li>
              <li>
                <Link
                  to="/browse?category=School+Books&educationBoard=Karachi+Board+(BSEK)"
                  className="hover:text-white hover:underline"
                >
                  Karachi Board (BSEK)
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Support */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#D7E9D7] mb-4">
              Community Hub
            </h4>
            <ul className="space-y-3 text-sm text-white/85">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-[#D7E9D7] shrink-0" />
                <span>Serving Karachi neighborhoods (Gulshan, DHA, Clifton, North Nazimabad &amp; more)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D7E9D7] shrink-0" />
                <span>support@bookbridge.org</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D7E9D7]/80">
          <p>&copy; {new Date().getFullYear()} BookBridge — University Community Service Project.</p>
          <p>Built to keep knowledge circulating, never sold.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
