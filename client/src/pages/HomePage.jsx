import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Compass,
  GraduationCap,
  HeartHandshake,
  Layers,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchBooks, fetchCommunityStats } from '../services/bookService';
import useGeolocation from '../hooks/useGeolocation';
import BookCard from '../components/BookCard';
import BookSkeleton from '../components/BookSkeleton';
import NeighborhoodMap from '../components/NeighborhoodMap';
import {
  AnimatedCounter,
  EditorialPageTransition,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/MotionPrimitives';
import {
  CITY_AREAS,
  DEFAULT_CATEGORIES,
  KARACHI_AREA_COORDS,
} from '../utils/constants';

const FEATURED_BOARDS = [
  {
    name: 'Karachi Board (BSEK)',
    short: 'BSEK Matric',
    description: 'Class 9 & 10 textbooks, solved past papers, and science group guides.',
  },
  {
    name: 'Cambridge (O Level)',
    short: 'O Level',
    description: 'IGCSE & GCE O Level Physics, Chemistry, Math D, and English books.',
  },
  {
    name: 'Cambridge (A Level)',
    short: 'A Level',
    description: 'AS & A2 coursebooks, topical past papers, and revision notes.',
  },
  {
    name: 'Federal Board (FBISE)',
    short: 'FBISE',
    description: 'National Book Foundation textbooks for SSC and HSSC students.',
  },
  {
    name: 'Sindh Board',
    short: 'Sindh Textbook',
    description: 'Regional board textbooks across science, humanities, and commerce.',
  },
  {
    name: 'Punjab Board',
    short: 'PTB',
    description: 'Punjab Curriculum and Textbook Board editions for all grades.',
  },
];

const QUICK_GRADES = [
  'Nursery',
  'KG',
  'Class 1',
  'Class 3',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
];

const HomePage = () => {
  const navigate = useNavigate();
  const { requestLocation, loading: geoLoading } = useGeolocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [recentBooks, setRecentBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    donatedBooks: 0,
    totalDonors: 0,
    neighborhoodsCovered: 0,
  });
  const [selectedArea, setSelectedArea] = useState('Gulshan-e-Iqbal');

  useEffect(() => {
    const loadHomepageData = async () => {
      setBooksLoading(true);
      try {
        const [booksRes, statsRes] = await Promise.all([
          fetchBooks({ limit: 8, sort: 'newest' }),
          fetchCommunityStats(),
        ]);
        setRecentBooks(booksRes.books || []);
        setStats(statsRes);
      } catch {
        // Keep clean UI state if backend is offline during preview
      } finally {
        setBooksLoading(false);
      }
    };

    loadHomepageData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      navigate('/browse');
      return;
    }
    navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleFindNearMe = async () => {
    try {
      const coords = await requestLocation();
      toast.success('Location detected! Showing books closest to you.');
      navigate(`/browse?lat=${coords.lat}&lng=${coords.lng}&sort=nearest`);
    } catch (err) {
      toast.error(err.message);
      navigate('/browse?city=Karachi');
    }
  };

  const areaCoords = KARACHI_AREA_COORDS[selectedArea] || [24.9204, 67.0922];
  const mapMarkers = Object.entries(KARACHI_AREA_COORDS).map(([name, [lat, lng]]) => ({
    label: `${name}, Karachi`,
    lat,
    lng,
    radius: name === selectedArea ? 1100 : 650,
  }));

  return (
    <EditorialPageTransition>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#E2E6DE] bg-[#F7F8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F5EC] border border-[#D7E9D7] text-[#104D35] text-xs font-semibold tracking-wide uppercase"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Community Book Exchange &bull; 100% Free
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
                className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-[#202820] leading-[1.08] tracking-tight"
              >
                Give Your Books a Second Life.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="text-base sm:text-lg text-[#737B73] max-w-2xl leading-relaxed"
              >
                One book can change a life. Share your unused books and help someone discover new
                opportunities — from Class 9 &amp; O Level textbooks to university references.
              </motion.p>

              {/* Prominent Search Bar */}
              <motion.form
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                onSubmit={handleHeroSearch}
                className="bg-white border border-[#E2E6DE] rounded-xl p-2 shadow-editorial flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl"
              >
                <div className="flex items-center gap-2.5 flex-1 px-3 py-1.5">
                  <Search className="w-5 h-5 text-[#737B73] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by book title, author, subject, or Class 9..."
                    className="w-full text-sm text-[#202820] placeholder-[#737B73] bg-transparent focus:outline-none"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="px-5 py-3 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-lg transition-colors shrink-0"
                >
                  Search Books
                </motion.button>
              </motion.form>

              {/* Primary CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/browse"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#104D35] hover:bg-[#176B45] text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
                  >
                    <BookOpen className="w-4 h-4" />
                    Explore Books
                  </Link>
                </motion.div>

                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/donate"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-[#E8F5EC] text-[#104D35] border border-[#D7E9D7] text-sm font-semibold rounded-lg transition-colors"
                  >
                    <HeartHandshake className="w-4 h-4" />
                    Donate a Book
                  </Link>
                </motion.div>

                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleFindNearMe}
                  disabled={geoLoading}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#E8F5EC] hover:bg-[#D7E9D7] text-[#104D35] text-sm font-semibold rounded-lg transition-colors disabled:opacity-70"
                >
                  <Navigation className="w-4 h-4" />
                  {geoLoading ? 'Locating...' : 'Find Books Near Me'}
                </motion.button>
              </motion.div>
            </div>

            {/* Right Asymmetrical Editorial Bookshop Photography */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.15 }}
              className="lg:col-span-5"
            >
              <div className="grid grid-cols-12 gap-4 items-end">
                <div className="col-span-7 space-y-4">
                  <div className="rounded-xl overflow-hidden border border-[#E2E6DE] shadow-editorial bg-white p-2">
                    <img
                      src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80"
                      alt="Curated stack of donated textbooks and literature"
                      className="w-full h-64 sm:h-72 object-cover rounded-lg"
                    />
                  </div>
                  <div className="bg-white border border-[#E2E6DE] rounded-xl p-4 shadow-editorial">
                    <p className="font-serif text-base font-medium text-[#202820]">
                      “A textbook sitting on a shelf helps no one — passed on, it unlocks a full
                      academic year.”
                    </p>
                    <p className="text-xs text-[#737B73] mt-1.5">
                      BookBridge Community Charter
                    </p>
                  </div>
                </div>

                <div className="col-span-5 space-y-4">
                  <div className="rounded-xl overflow-hidden border border-[#E2E6DE] shadow-editorial bg-white p-2">
                    <img
                      src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80"
                      alt="Independent bookshop shelves"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  </div>
                  <div className="rounded-xl overflow-hidden border border-[#E2E6DE] shadow-editorial bg-white p-2">
                    <img
                      src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80"
                      alt="Open study books for students"
                      className="w-full h-36 object-cover rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 1. RECENTLY ADDED BOOKS */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              Fresh on the Shelf
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#202820] mt-1">
              Recently Added Books
            </h2>
          </div>
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176B45] hover:text-[#104D35]"
          >
            Browse all available books
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {booksLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <BookSkeleton key={idx} />
            ))}
          </div>
        ) : recentBooks.length > 0 ? (
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentBooks.map((book) => (
              <StaggerItem key={book._id}>
                <BookCard book={book} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        ) : (
          <div className="bg-white border border-[#E2E6DE] rounded-xl p-10 text-center">
            <BookOpen className="w-10 h-10 text-[#176B45] mx-auto mb-3" />
            <h3 className="font-serif text-xl font-semibold text-[#202820]">
              Be the first to list a book in your neighborhood
            </h3>
            <p className="text-sm text-[#737B73] mt-1 max-w-md mx-auto">
              Once books are donated or seeded into the database, they will appear right here for
              students to discover.
            </p>
            <Link
              to="/donate"
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 bg-[#176B45] text-white text-sm font-semibold rounded-lg hover:bg-[#104D35] transition-colors"
            >
              Donate a Book
            </Link>
          </div>
        )}
      </RevealSection>

      {/* 2. BROWSE BY CATEGORY */}
      <RevealSection className="bg-white border-y border-[#E2E6DE] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              Curated Shelves
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#202820] mt-1">
              Browse by Category
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DEFAULT_CATEGORIES.map((category, idx) => (
              <motion.div
                key={category}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
              >
                <Link
                  to={`/browse?category=${encodeURIComponent(category)}`}
                  className="flex items-center justify-between p-5 rounded-xl border border-[#E2E6DE] bg-[#F7F8F4]/70 hover:bg-[#E8F5EC]/60 hover:border-[#176B45]/40 transition-colors group"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737B73]">
                      0{idx + 1}
                    </span>
                    <h3 className="font-serif text-lg font-semibold text-[#202820] group-hover:text-[#104D35] mt-0.5">
                      {category}
                    </h3>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#737B73] group-hover:text-[#176B45] group-hover:translate-x-0.5 transition-all" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 3. BROWSE BY CLASS / GRADE */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              School Textbooks
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#202820]">
              Browse by Class / Grade
            </h2>
            <p className="text-sm text-[#737B73] leading-relaxed">
              Jump directly to textbooks, past papers, and study notes matched to your exact grade
              level — from early primary classes through Matric, O Level, and Intermediate.
            </p>
            <div className="pt-2">
              <Link
                to="/browse?category=School+Books&classGrade=Class+9"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#176B45] text-white text-sm font-semibold hover:bg-[#104D35] transition-colors"
              >
                <GraduationCap className="w-4 h-4" />
                Books for Class 9
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-wrap gap-2.5">
            {QUICK_GRADES.map((grade) => (
              <motion.div key={grade} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to={`/browse?category=School+Books&classGrade=${encodeURIComponent(grade)}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-[#E2E6DE] hover:border-[#176B45] hover:bg-[#E8F5EC]/60 text-sm font-medium text-[#202820] transition-colors shadow-sm"
                >
                  <BookMarked className="w-4 h-4 text-[#176B45]" />
                  {grade}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 4. BROWSE BY EDUCATION BOARD */}
      <RevealSection className="bg-[#E8F5EC]/55 border-y border-[#D7E9D7] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                Academic Systems
              </span>
              <h2 className="font-serif text-3xl font-semibold text-[#202820] mt-1">
                Browse by Education Board
              </h2>
            </div>
            <Link
              to="/browse?category=School+Books"
              className="text-sm font-semibold text-[#176B45] hover:text-[#104D35] inline-flex items-center gap-1"
            >
              Filter all school books
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURED_BOARDS.map((board) => (
              <motion.div
                key={board.name}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
              >
                <Link
                  to={`/browse?category=School+Books&educationBoard=${encodeURIComponent(board.name)}`}
                  className="block h-full bg-white border border-[#E2E6DE] hover:border-[#176B45] rounded-xl p-6 shadow-editorial hover:shadow-editorial-hover transition-all"
                >
                  <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded bg-[#E8F5EC] text-[#104D35] mb-3">
                    {board.short}
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-[#202820] mb-2">
                    {board.name}
                  </h3>
                  <p className="text-sm text-[#737B73] leading-relaxed mb-4">
                    {board.description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45]">
                    Explore {board.short} books <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 5. FIND BOOKS NEAR YOU */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white border border-[#E2E6DE] rounded-2xl p-6 sm:p-10 shadow-editorial">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                Neighborhood Discovery
              </span>
              <h2 className="font-serif text-3xl font-semibold text-[#202820]">
                Find Books Near You
              </h2>
              <p className="text-sm text-[#737B73] leading-relaxed">
                Pick up textbooks from neighbors right in your area to save commute time and
                shipping costs. Donor privacy comes first — only approximate neighborhood zones are
                ever shown.
              </p>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#202820] mb-2.5">
                  Karachi Neighborhoods
                </p>
                <div className="flex flex-wrap gap-2">
                  {CITY_AREAS.Karachi.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setSelectedArea(area)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        selectedArea === area
                          ? 'bg-[#176B45] text-white border-[#176B45]'
                          : 'bg-[#F7F8F4] text-[#202820] border-[#E2E6DE] hover:border-[#176B45]'
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleFindNearMe}
                  disabled={geoLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <Compass className="w-4 h-4" />
                  {geoLoading ? 'Detecting Location...' : 'Use My Current Location'}
                </button>
                <Link
                  to={`/browse?city=Karachi&area=${encodeURIComponent(selectedArea)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#E2E6DE] hover:border-[#176B45] rounded-lg text-sm font-medium text-[#202820]"
                >
                  <MapPin className="w-4 h-4 text-[#176B45]" />
                  Browse {selectedArea}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <NeighborhoodMap
                center={{ lat: areaCoords[0], lng: areaCoords[1] }}
                zoom={12}
                markers={mapMarkers}
                heightClass="h-72 sm:h-80"
              />
              <p className="text-xs text-[#737B73] mt-2.5">
                Showing approximate pickup zones in Karachi via OpenStreetMap. Exact donor addresses
                remain private.
              </p>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 6. HOW BOOKBRIDGE WORKS */}
      <RevealSection className="bg-white border-y border-[#E2E6DE] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              Simple &amp; Human
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#202820] mt-1">
              How BookBridge Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Layers,
                title: 'Donate Unused Books',
                text: 'Take a quick cover photo, add class/board details for school books, and select your neighborhood in under two minutes.',
              },
              {
                step: '02',
                icon: Search,
                title: 'Students Discover Nearby',
                text: 'Learners filter by grade, education board, subject, or distance to find the exact textbook they need — completely free.',
              },
              {
                step: '03',
                icon: HeartHandshake,
                title: 'Connect & Collect Free',
                text: 'Reach out directly via WhatsApp or phone to arrange a safe local pickup, then mark the book as Donated.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-xl bg-[#F7F8F4] border border-[#E2E6DE] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-[#E8F5EC] text-[#176B45] flex items-center justify-center">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="font-serif text-2xl font-semibold text-[#D7E9D7]">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#202820]">{item.title}</h3>
                <p className="text-sm text-[#737B73] leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 7. COMMUNITY IMPACT STATISTICS */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#104D35] text-white rounded-2xl p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#D7E9D7]">
                Community Impact
              </span>
              <h2 className="font-serif text-3xl font-semibold">
                Shared shelves across our neighborhoods.
              </h2>
              <p className="text-sm text-[#D7E9D7]/90 leading-relaxed">
                Every book passed on saves printing costs, supports a student’s education, and
                strengthens neighborhood solidarity.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6">
              <div className="border-l border-white/20 pl-4">
                <p className="font-serif text-3xl sm:text-4xl font-semibold">
                  <AnimatedCounter value={stats.totalBooks} />
                </p>
                <p className="text-xs text-[#D7E9D7] mt-1">Books Listed</p>
              </div>
              <div className="border-l border-white/20 pl-4">
                <p className="font-serif text-3xl sm:text-4xl font-semibold">
                  <AnimatedCounter value={stats.availableBooks} />
                </p>
                <p className="text-xs text-[#D7E9D7] mt-1">Ready for Pickup</p>
              </div>
              <div className="border-l border-white/20 pl-4">
                <p className="font-serif text-3xl sm:text-4xl font-semibold">
                  <AnimatedCounter value={stats.donatedBooks} />
                </p>
                <p className="text-xs text-[#D7E9D7] mt-1">Books Donated</p>
              </div>
              <div className="border-l border-white/20 pl-4">
                <p className="font-serif text-3xl sm:text-4xl font-semibold">
                  <AnimatedCounter value={stats.neighborhoodsCovered || 10} />
                </p>
                <p className="text-xs text-[#D7E9D7] mt-1">Areas Reached</p>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 8. ABOUT BOOKBRIDGE */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white border border-[#E2E6DE] rounded-2xl p-6 sm:p-10">
          <div className="lg:col-span-5">
            <img
              src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80"
              alt="Students reading in a warm community library"
              className="w-full h-64 sm:h-72 object-cover rounded-xl"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              <Users className="w-4 h-4" />
              University Community Service Project
            </div>
            <h2 className="font-serif text-3xl font-semibold text-[#202820]">
              Built so no student has to skip a textbook due to cost.
            </h2>
            <p className="text-sm sm:text-base text-[#737B73] leading-relaxed">
              BookBridge began as a university community service project after noticing how many
              Matric, O Level, A Level, and university textbooks sit untouched after final exams.
              We built a dedicated, zero-commerce bridge between donors and students who need them
              most.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E8F5EC] hover:bg-[#D7E9D7] text-[#104D35] text-sm font-semibold rounded-lg transition-colors"
              >
                Read Our Story
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-[#E2E6DE] hover:border-[#176B45] text-[#202820] text-sm font-medium rounded-lg transition-colors"
              >
                Questions &amp; Help
              </Link>
            </div>
          </div>
        </div>
      </RevealSection>
    </EditorialPageTransition>
  );
};

export default HomePage;
