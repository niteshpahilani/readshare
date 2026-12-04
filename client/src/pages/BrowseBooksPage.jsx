import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchBooks, fetchCategories } from '../services/bookService';
import useGeolocation from '../hooks/useGeolocation';
import BookCard from '../components/BookCard';
import BookSkeleton from '../components/BookSkeleton';
import { EditorialPageTransition, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import {
  BOOK_CONDITIONS,
  BOOK_TYPES,
  CITIES,
  CITY_AREAS,
  CLASS_GRADES,
  DEFAULT_CATEGORIES,
  DISTANCE_OPTIONS,
  EDUCATION_BOARDS,
  SUBJECTS,
} from '../utils/constants';

const INITIAL_FILTERS = {
  search: '',
  category: 'All',
  classGrade: 'All',
  educationBoard: 'All',
  subject: 'All',
  bookType: 'All',
  condition: 'All',
  city: 'All',
  area: 'All',
  maxDistance: 'all',
  status: 'Available',
  sort: 'newest',
};

const BrowseBooksPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { coords, loading: geoLoading, error: geoError, requestLocation, clearLocation } =
    useGeolocation();

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [userCoords, setUserCoords] = useState(() => {
    const lat = parseFloat(searchParams.get('lat'));
    const lng = parseFloat(searchParams.get('lng'));
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  });

  const [filters, setFilters] = useState(() => ({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'All',
    classGrade: searchParams.get('classGrade') || 'All',
    educationBoard: searchParams.get('educationBoard') || 'All',
    subject: searchParams.get('subject') || 'All',
    bookType: searchParams.get('bookType') || 'All',
    condition: searchParams.get('condition') || 'All',
    city: searchParams.get('city') || 'All',
    area: searchParams.get('area') || 'All',
    maxDistance: searchParams.get('maxDistance') || 'all',
    status: searchParams.get('status') || 'Available',
    sort: searchParams.get('sort') || 'newest',
  }));

  useEffect(() => {
    fetchCategories()
      .then((res) => {
        if (res.categories?.length) {
          setCategories(res.categories.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  // Sync URL query params when filters or coordinates change
  useEffect(() => {
    const nextParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val && val !== 'All' && val !== 'all' && val !== INITIAL_FILTERS[key]) {
        nextParams.set(key, val);
      } else if (key === 'sort' && val === 'nearest') {
        nextParams.set(key, val);
      } else if (key === 'status' && val !== 'Available') {
        nextParams.set(key, val);
      }
    });
    if (userCoords) {
      nextParams.set('lat', userCoords.lat);
      nextParams.set('lng', userCoords.lng);
    }
    setSearchParams(nextParams, { replace: true });
  }, [filters, userCoords, setSearchParams]);

  const loadBooks = useCallback(
    async (pageNumber = 1, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const query = {
          page: pageNumber,
          limit: 12,
          sort: filters.sort,
          status: filters.status,
        };

        if (filters.search.trim()) query.search = filters.search.trim();
        if (filters.category !== 'All') query.category = filters.category;
        if (filters.classGrade !== 'All') query.classGrade = filters.classGrade;
        if (filters.educationBoard !== 'All') query.educationBoard = filters.educationBoard;
        if (filters.subject !== 'All') query.subject = filters.subject;
        if (filters.bookType !== 'All') query.bookType = filters.bookType;
        if (filters.condition !== 'All') query.condition = filters.condition;
        if (filters.city !== 'All') query.city = filters.city;
        if (filters.area !== 'All') query.area = filters.area;

        if (userCoords) {
          query.lat = userCoords.lat;
          query.lng = userCoords.lng;
          if (filters.maxDistance !== 'all') {
            query.maxDistance = filters.maxDistance;
          }
        }

        const data = await fetchBooks(query);
        setBooks((prev) => (append ? [...prev, ...(data.books || [])] : data.books || []));
        setPagination(data.pagination || { total: 0, page: 1, pages: 1, hasMore: false });
      } catch {
        toast.error('Could not fetch books. Make sure the backend server is running.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [filters, userCoords]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBooks(1, false);
    }, 200);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const updated = { ...prev, [key]: value };
      if (key === 'city') {
        updated.area = 'All';
      }
      return updated;
    });
  };

  const handleEnableNearby = async () => {
    try {
      const detected = await requestLocation();
      setUserCoords(detected);
      setFilters((prev) => ({ ...prev, sort: 'nearest' }));
      toast.success('Location enabled! Showing closest books first.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setUserCoords(null);
    clearLocation();
  };

  const availableAreas =
    filters.city !== 'All' && CITY_AREAS[filters.city]
      ? CITY_AREAS[filters.city]
      : CITY_AREAS.Karachi;

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => {
    if (k === 'sort' || k === 'search') return false;
    return v !== INITIAL_FILTERS[k];
  }).length;

  const renderFilterControls = () => (
    <div className="space-y-5">
      {/* Nearby Geolocation Box */}
      <div className="p-4 rounded-xl bg-[#E8F5EC]/70 border border-[#D7E9D7] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#104D35]">
            Location &amp; Distance
          </span>
          {userCoords && (
            <button
              type="button"
              onClick={() => {
                setUserCoords(null);
                clearLocation();
                handleFilterChange('sort', 'newest');
                handleFilterChange('maxDistance', 'all');
              }}
              className="text-xs text-[#176B45] underline"
            >
              Reset GPS
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleEnableNearby}
          disabled={geoLoading}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-[#176B45] hover:bg-[#104D35] text-white text-xs font-semibold rounded-lg transition-colors"
        >
          <Compass className="w-4 h-4" />
          {geoLoading
            ? 'Detecting...'
            : userCoords
              ? 'Update My Location'
              : 'Find Books Near Me'}
        </button>

        {geoError && <p className="text-xs text-amber-800 leading-snug">{geoError}</p>}

        {userCoords && (
          <div>
            <label className="block text-xs font-medium text-[#202820] mb-1">Distance Radius</label>
            <select
              value={filters.maxDistance}
              onChange={(e) => handleFilterChange('maxDistance', e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
            >
              {DISTANCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#737B73] mb-1.5">
          Category
        </label>
        <select
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
        >
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Academic Filters (Class / Grade, Board, Subject, Book Type) */}
      <div className="pt-3 border-t border-[#E2E6DE] space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#176B45]">
          Academic &amp; School Filters
        </p>

        <div>
          <label className="block text-xs font-medium text-[#202820] mb-1">Class / Grade</label>
          <select
            value={filters.classGrade}
            onChange={(e) => handleFilterChange('classGrade', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
          >
            <option value="All">All Classes</option>
            {CLASS_GRADES.map((grade) => (
              <option key={grade} value={grade}>
                {grade}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#202820] mb-1">Education Board</label>
          <select
            value={filters.educationBoard}
            onChange={(e) => handleFilterChange('educationBoard', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
          >
            <option value="All">All Boards</option>
            {EDUCATION_BOARDS.map((board) => (
              <option key={board} value={board}>
                {board}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#202820] mb-1">Subject</label>
          <select
            value={filters.subject}
            onChange={(e) => handleFilterChange('subject', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
          >
            <option value="All">All Subjects</option>
            {SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#202820] mb-1">Book Type</label>
          <select
            value={filters.bookType}
            onChange={(e) => handleFilterChange('bookType', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
          >
            <option value="All">All Types</option>
            {BOOK_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Condition & Location */}
      <div className="pt-3 border-t border-[#E2E6DE] space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#202820] mb-1">Book Condition</label>
          <select
            value={filters.condition}
            onChange={(e) => handleFilterChange('condition', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
          >
            <option value="All">Any Condition</option>
            {BOOK_CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#202820] mb-1">City</label>
          <select
            value={filters.city}
            onChange={(e) => handleFilterChange('city', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
          >
            <option value="All">All Cities</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#202820] mb-1">Area / Neighborhood</label>
          <select
            value={filters.area}
            onChange={(e) => handleFilterChange('area', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
          >
            <option value="All">All Areas</option>
            {availableAreas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#202820] mb-1">Availability</label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
          >
            <option value="Available">Available Now</option>
            <option value="all_active">Available &amp; Reserved</option>
            <option value="Reserved">Reserved Only</option>
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={handleClearFilters}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#E2E6DE] hover:border-[#176B45] rounded-lg text-sm font-medium text-[#202820] transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        Clear All Filters
      </button>
    </div>
  );

  return (
    <EditorialPageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Page Header + Top Search Bar */}
        <div className="mb-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                Community Library
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#202820] mt-1">
                Browse Free Books
              </h1>
            </div>
            <p className="text-sm text-[#737B73]">
              Showing <strong className="text-[#202820]">{pagination.total}</strong> community
              listings
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 flex items-center gap-2.5 bg-white border border-[#E2E6DE] rounded-xl px-4 py-2.5 shadow-sm focus-within:border-[#176B45]">
              <Search className="w-4 h-4 text-[#737B73] shrink-0" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search title, author, subject, or class (e.g. Class 9, O Level)..."
                className="w-full text-sm text-[#202820] placeholder-[#737B73] bg-transparent focus:outline-none"
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => handleFilterChange('search', '')}
                  className="text-[#737B73] hover:text-[#202820]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E2E6DE] rounded-xl text-sm font-medium text-[#202820]"
              >
                <Filter className="w-4 h-4 text-[#176B45]" />
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </button>

              <div className="flex items-center gap-2 bg-white border border-[#E2E6DE] rounded-xl px-3 py-2">
                <SlidersHorizontal className="w-4 h-4 text-[#737B73]" />
                <select
                  value={filters.sort}
                  onChange={async (e) => {
                    const nextSort = e.target.value;
                    if (nextSort === 'nearest' && !userCoords) {
                      await handleEnableNearby();
                    } else {
                      handleFilterChange('sort', nextSort);
                    }
                  }}
                  className="text-sm font-medium text-[#202820] bg-transparent focus:outline-none"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="nearest">Sort: Nearest</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Academic Preset Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#737B73] mr-1">Quick views:</span>
            {[
              { label: 'Class 9', patch: { category: 'School Books', classGrade: 'Class 9' } },
              {
                label: 'Cambridge O Level',
                patch: { category: 'School Books', educationBoard: 'Cambridge (O Level)' },
              },
              {
                label: 'Cambridge A Level',
                patch: { category: 'School Books', educationBoard: 'Cambridge (A Level)' },
              },
              {
                label: 'Federal Board',
                patch: { category: 'School Books', educationBoard: 'Federal Board (FBISE)' },
              },
              {
                label: 'Karachi Board',
                patch: { category: 'School Books', educationBoard: 'Karachi Board (BSEK)' },
              },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, ...chip.patch }))}
                className="px-3 py-1 rounded-full text-xs font-medium bg-white border border-[#E2E6DE] hover:border-[#176B45] hover:bg-[#E8F5EC]/60 text-[#202820] transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E2E6DE] rounded-xl p-5 sticky top-24 shadow-editorial">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#F0F2ED]">
              <h2 className="font-serif text-lg font-semibold text-[#202820]">Refine Books</h2>
              {activeFilterCount > 0 && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#E8F5EC] text-[#104D35]">
                  {activeFilterCount} active
                </span>
              )}
            </div>
            {renderFilterControls()}
          </aside>

          {/* Book Results */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <BookSkeleton key={idx} />
                ))}
              </div>
            ) : books.length > 0 ? (
              <>
                <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {books.map((book) => (
                    <StaggerItem key={book._id}>
                      <BookCard book={book} />
                    </StaggerItem>
                  ))}
                </StaggerGrid>

                {pagination.hasMore && (
                  <div className="mt-10 text-center">
                    <button
                      type="button"
                      onClick={() => loadBooks(pagination.page + 1, true)}
                      disabled={loadingMore}
                      className="px-6 py-3 bg-white border border-[#E2E6DE] hover:border-[#176B45] text-[#104D35] text-sm font-semibold rounded-xl transition-colors shadow-sm disabled:opacity-60"
                    >
                      {loadingMore ? 'Loading more books...' : 'Load More Books'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white border border-[#E2E6DE] rounded-xl p-12 text-center">
                <BookOpen className="w-10 h-10 text-[#176B45] mx-auto mb-3" />
                <h3 className="font-serif text-2xl font-semibold text-[#202820]">
                  No matching books found
                </h3>
                <p className="text-sm text-[#737B73] mt-2 max-w-md mx-auto">
                  Try widening your distance radius, switching boards or classes, or clearing some
                  filters to see more available donations.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-5 px-5 py-2.5 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        <AnimatePresence>
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileFiltersOpen(false)}
                className="fixed inset-0 bg-[#202820]/45"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 shadow-xl"
              >
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E2E6DE]">
                  <h2 className="font-serif text-xl font-semibold text-[#202820]">Filters</h2>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-[#F7F8F4]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {renderFilterControls()}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </EditorialPageTransition>
  );
};

export default BrowseBooksPage;
