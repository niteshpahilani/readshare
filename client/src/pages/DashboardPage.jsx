import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  Clock,
  Library,
  PlusCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchUserDashboard } from '../services/bookService';
import { useAuth } from '../context/AuthContext';
import { EditorialPageTransition } from '../components/MotionPrimitives';
import { formatDate, resolveBookImage } from '../utils/formatters';
import { EDITORIAL_FALLBACK_COVER } from '../utils/constants';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    reservedBooks: 0,
    donatedBooks: 0,
  });
  const [recentBooks, setRecentBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await fetchUserDashboard();
        setStats(data.stats);
        setRecentBooks(data.recentBooks || []);
      } catch {
        toast.error('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const statCards = [
    {
      label: 'Total Uploaded',
      value: stats.totalBooks,
      icon: Library,
      tone: 'bg-white border-[#E2E6DE] text-[#202820]',
    },
    {
      label: 'Available',
      value: stats.availableBooks,
      icon: BookOpen,
      tone: 'bg-[#E8F5EC] border-[#D7E9D7] text-[#104D35]',
    },
    {
      label: 'Reserved',
      value: stats.reservedBooks,
      icon: Clock,
      tone: 'bg-amber-50 border-amber-200 text-amber-900',
    },
    {
      label: 'Donated',
      value: stats.donatedBooks,
      icon: BookCheck,
      tone: 'bg-white border-[#E2E6DE] text-[#176B45]',
    },
  ];

  return (
    <EditorialPageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              Donor Dashboard
            </span>
            <h1 className="font-serif text-3xl font-semibold text-[#202820] mt-1">
              Assalam-o-Alaikum, {user?.name}
            </h1>
            <p className="text-sm text-[#737B73] mt-1">
              Track your donated books and keep availability updated for students.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/my-listings"
              className="px-4 py-2.5 border border-[#E2E6DE] bg-white hover:border-[#176B45] rounded-lg text-sm font-medium text-[#202820]"
            >
              Manage My Listings
            </Link>
            <Link
              to="/donate"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#176B45] hover:bg-[#104D35] text-white rounded-lg text-sm font-semibold transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Donate a Book
            </Link>
          </div>
        </div>

        {/* Summary Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <div key={card.label} className={`border rounded-xl p-5 shadow-editorial ${card.tone}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  {card.label}
                </span>
                <card.icon className="w-4 h-4 opacity-80" />
              </div>
              <p className="font-serif text-3xl font-semibold">
                {loading ? '—' : card.value}
              </p>
            </div>
          ))}
        </div>

        {/* Recent Listings */}
        <div className="bg-white border border-[#E2E6DE] rounded-xl p-6 shadow-editorial">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#F0F2ED]">
            <h2 className="font-serif text-xl font-semibold text-[#202820]">
              Your Recent Listings
            </h2>
            <Link
              to="/my-listings"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#176B45] hover:underline"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-[#737B73] py-6">Loading your listings...</p>
          ) : recentBooks.length > 0 ? (
            <div className="divide-y divide-[#F0F2ED]">
              {recentBooks.map((book) => (
                <div
                  key={book._id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={resolveBookImage(book.image)}
                      alt={book.title}
                      onError={(e) => {
                        e.currentTarget.src = EDITORIAL_FALLBACK_COVER;
                      }}
                      className="w-12 h-16 object-cover rounded-lg border border-[#E2E6DE]"
                    />
                    <div>
                      <Link
                        to={`/books/${book._id}`}
                        className="font-serif text-base font-semibold text-[#202820] hover:text-[#176B45]"
                      >
                        {book.title}
                      </Link>
                      <p className="text-xs text-[#737B73]">
                        {book.category}
                        {book.classGrade ? ` • ${book.classGrade}` : ''} • Posted{' '}
                        {formatDate(book.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        book.status === 'Available'
                          ? 'bg-[#E8F5EC] text-[#104D35]'
                          : book.status === 'Reserved'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {book.status}
                    </span>
                    <Link
                      to={`/edit-book/${book._id}`}
                      className="text-xs font-semibold text-[#176B45] hover:underline"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-sm text-[#737B73] mb-4">
                You haven’t uploaded any books yet. Share your first unused book today!
              </p>
              <Link
                to="/donate"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#176B45] text-white text-sm font-semibold rounded-lg"
              >
                <PlusCircle className="w-4 h-4" />
                Donate Your First Book
              </Link>
            </div>
          )}
        </div>
      </div>
    </EditorialPageTransition>
  );
};

export default DashboardPage;
