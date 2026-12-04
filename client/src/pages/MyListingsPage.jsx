import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, PlusCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { deleteBook, fetchMyListings, updateBook } from '../services/bookService';
import ConfirmModal from '../components/ConfirmModal';
import { EditorialPageTransition } from '../components/MotionPrimitives';
import { BOOK_STATUSES, EDITORIAL_FALLBACK_COVER } from '../utils/constants';
import { formatDate, resolveBookImage } from '../utils/formatters';

const MyListingsPage = () => {
  const [books, setBooks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMyListings(statusFilter);
      setBooks(data.books || []);
    } catch {
      toast.error('Could not fetch your listings.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleStatusChange = async (bookId, nextStatus) => {
    try {
      await updateBook(bookId, { status: nextStatus });
      toast.success(`Book marked as ${nextStatus}.`);
      loadListings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteBook(deleteTarget._id);
      toast.success('Book listing deleted.');
      setDeleteTarget(null);
      loadListings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete listing.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <EditorialPageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              Manage Donations
            </span>
            <h1 className="font-serif text-3xl font-semibold text-[#202820] mt-1">My Listings</h1>
          </div>

          <Link
            to="/donate"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Donate Another Book
          </Link>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {['All', ...BOOK_STATUSES].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                statusFilter === tab
                  ? 'bg-[#176B45] text-white border-[#176B45]'
                  : 'bg-white text-[#202820] border-[#E2E6DE] hover:border-[#176B45]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="bg-white border border-[#E2E6DE] rounded-xl p-8 text-center text-sm text-[#737B73]">
            Loading your donated books...
          </div>
        ) : books.length > 0 ? (
          <div className="space-y-4">
            {books.map((book) => (
              <div
                key={book._id}
                className="bg-white border border-[#E2E6DE] rounded-xl p-4 sm:p-5 shadow-editorial flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={resolveBookImage(book.image)}
                    alt={book.title}
                    onError={(e) => {
                      e.currentTarget.src = EDITORIAL_FALLBACK_COVER;
                    }}
                    className="w-20 h-28 object-cover rounded-lg border border-[#E2E6DE] shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          book.status === 'Available'
                            ? 'bg-[#E8F5EC] text-[#104D35]'
                            : book.status === 'Reserved'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {book.status}
                      </span>
                      <span className="text-xs text-[#737B73]">
                        Posted {formatDate(book.createdAt)}
                      </span>
                    </div>

                    <h2 className="font-serif text-xl font-semibold text-[#202820]">
                      {book.title}
                    </h2>
                    <p className="text-sm text-[#737B73]">
                      by {book.author} &bull; {book.area}, {book.city}
                    </p>
                    <p className="text-xs text-[#176B45] font-medium">
                      {book.category}
                      {book.classGrade ? ` • ${book.classGrade}` : ''}
                      {book.educationBoard ? ` • ${book.educationBoard}` : ''}
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
                  <select
                    value={book.status}
                    onChange={(e) => handleStatusChange(book._id, e.target.value)}
                    aria-label="Change availability status"
                    className="px-3 py-2 text-xs font-semibold bg-[#F7F8F4] border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                  >
                    <option value="Available">Mark Available</option>
                    <option value="Reserved">Mark Reserved</option>
                    <option value="Donated">Mark Donated</option>
                  </select>

                  <Link
                    to={`/books/${book._id}`}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-[#E2E6DE] hover:border-[#176B45] rounded-lg text-[#202820]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View
                  </Link>

                  <Link
                    to={`/edit-book/${book._id}`}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#E8F5EC] hover:bg-[#D7E9D7] text-[#104D35] rounded-lg"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(book)}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E2E6DE] rounded-xl p-12 text-center">
            <h3 className="font-serif text-xl font-semibold text-[#202820]">
              No listings found in this view
            </h3>
            <p className="text-sm text-[#737B73] mt-1 mb-5">
              Donate a textbook or novel so someone in your neighborhood can use it.
            </p>
            <Link
              to="/donate"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#176B45] text-white text-sm font-semibold rounded-lg"
            >
              <PlusCircle className="w-4 h-4" />
              Donate a Book
            </Link>
          </div>
        )}

        <ConfirmModal
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
          title="Delete Book Listing"
          description={`Are you sure you want to permanently remove "${deleteTarget?.title}"? If you already gave it away, consider marking it as "Donated" instead to contribute to community impact stats!`}
          confirmLabel="Delete Listing"
          confirmTone="danger"
          loading={deleting}
        />
      </div>
    </EditorialPageTransition>
  );
};

export default MyListingsPage;
