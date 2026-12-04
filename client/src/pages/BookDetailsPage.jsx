import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Flag,
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchBookById, reportBook } from '../services/bookService';
import { useAuth } from '../context/AuthContext';
import BookCard from '../components/BookCard';
import NeighborhoodMap from '../components/NeighborhoodMap';
import ConfirmModal from '../components/ConfirmModal';
import { EditorialPageTransition } from '../components/MotionPrimitives';
import { EDITORIAL_FALLBACK_COVER } from '../utils/constants';
import { buildWhatsAppUrl, formatDate, resolveBookImage } from '../utils/formatters';

const BookDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [book, setBook] = useState(null);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading or incorrect details');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);

  useEffect(() => {
    const loadBook = async () => {
      setLoading(true);
      try {
        const data = await fetchBookById(id);
        setBook(data.book);
        setSimilarBooks(data.similarBooks || []);
      } catch {
        toast.error('Book listing could not be found.');
        navigate('/browse');
      } finally {
        setLoading(false);
      }
    };

    loadBook();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id, navigate]);

  const handleReportSubmit = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to report a listing.');
      navigate('/login');
      return;
    }

    setReportSubmitting(true);
    try {
      await reportBook(book._id, { reason: reportReason, details: reportDetails });
      toast.success('Report submitted. Thank you for helping keep BookBridge safe.');
      setReportOpen(false);
      setReportDetails('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit report.');
    } finally {
      setReportSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-5 aspect-[3/4] bg-[#E8F5EC] rounded-xl" />
          <div className="lg:col-span-7 space-y-4">
            <div className="h-6 w-32 bg-[#E8F5EC] rounded" />
            <div className="h-10 w-3/4 bg-[#E2E6DE] rounded" />
            <div className="h-5 w-1/3 bg-[#E2E6DE] rounded" />
            <div className="h-32 bg-white rounded-xl border border-[#E2E6DE]" />
          </div>
        </div>
      </div>
    );
  }

  if (!book) return null;

  const whatsappUrl = buildWhatsAppUrl(book.whatsapp || book.phone, book.title);

  return (
    <EditorialPageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to="/browse"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#737B73] hover:text-[#176B45] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Browse Books
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Large Book Cover */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#E2E6DE] rounded-2xl p-3 shadow-editorial">
              <img
                src={resolveBookImage(book.image)}
                alt={book.title}
                onError={(e) => {
                  e.currentTarget.src = EDITORIAL_FALLBACK_COVER;
                }}
                className="w-full aspect-[3/4] object-cover rounded-xl"
              />
            </div>
          </div>

          {/* Right: Book Details & Donor Contact */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    book.status === 'Available'
                      ? 'bg-[#E8F5EC] text-[#104D35]'
                      : book.status === 'Reserved'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {book.status}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-white border border-[#E2E6DE] text-[#202820]">
                  Free Community Donation
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-white border border-[#E2E6DE] text-[#737B73]">
                  Condition: {book.condition}
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#202820] leading-tight">
                {book.title}
              </h1>
              <p className="text-base text-[#737B73] mt-1.5">by {book.author}</p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-white border border-[#E2E6DE] rounded-xl p-5">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#737B73]">Category</p>
                <p className="text-sm font-semibold text-[#202820] mt-0.5 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-[#176B45]" />
                  {book.category}
                </p>
              </div>

              {book.classGrade && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#737B73]">Class / Grade</p>
                  <p className="text-sm font-semibold text-[#202820] mt-0.5 flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-[#176B45]" />
                    {book.classGrade}
                  </p>
                </div>
              )}

              {book.educationBoard && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#737B73]">
                    Education Board
                  </p>
                  <p className="text-sm font-semibold text-[#202820] mt-0.5">
                    {book.educationBoard}
                  </p>
                </div>
              )}

              {book.subject && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#737B73]">Subject</p>
                  <p className="text-sm font-semibold text-[#202820] mt-0.5">{book.subject}</p>
                </div>
              )}

              {book.bookType && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#737B73]">Book Type</p>
                  <p className="text-sm font-semibold text-[#202820] mt-0.5">{book.bookType}</p>
                </div>
              )}

              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#737B73]">Posted On</p>
                <p className="text-sm font-semibold text-[#202820] mt-0.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#176B45]" />
                  {formatDate(book.createdAt)}
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white border border-[#E2E6DE] rounded-xl p-5 space-y-2">
              <h2 className="font-serif text-lg font-semibold text-[#202820]">About This Copy</h2>
              <p className="text-sm text-[#202820]/90 leading-relaxed whitespace-pre-line">
                {book.description}
              </p>
            </div>

            {/* Donor & Pickup Card */}
            <div className="bg-[#E8F5EC]/60 border border-[#D7E9D7] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#176B45] text-white flex items-center justify-center">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-[#737B73]">Donated by</p>
                    <p className="font-semibold text-[#202820]">{book.user?.name || 'Community Donor'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-sm font-medium text-[#104D35]">
                  <MapPin className="w-4 h-4 text-[#176B45]" />
                  {book.area}, {book.city}
                </div>
              </div>

              {book.status !== 'Donated' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <motion.a
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Contact on WhatsApp
                  </motion.a>

                  <motion.a
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    href={`tel:${book.phone}`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-[#F7F8F4] text-[#104D35] border border-[#176B45]/30 text-sm font-semibold rounded-xl transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    Call Donor ({book.phone})
                  </motion.a>
                </div>
              ) : (
                <div className="p-3 bg-white rounded-lg border border-[#E2E6DE] text-sm text-[#737B73]">
                  This book has already been donated to another student.
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-[#D7E9D7] text-xs text-[#737B73]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#176B45]" />
                  Meet in a public spot nearby for safe pickup. Never pay for books on BookBridge.
                </span>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1 text-[#737B73] hover:text-red-600 shrink-0 ml-2"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report
                </button>
              </div>
            </div>

            {/* Approximate Area Map (Never exact donor coordinates) */}
            {book.areaCenter && (
              <div className="space-y-2">
                <h3 className="font-serif text-lg font-semibold text-[#202820]">
                  Approximate Pickup Area: {book.area}, {book.city}
                </h3>
                <NeighborhoodMap
                  center={book.areaCenter}
                  zoom={13}
                  markers={[
                    {
                      lat: book.areaCenter.lat,
                      lng: book.areaCenter.lng,
                      label: `${book.area}, ${book.city}`,
                      radius: 850,
                    },
                  ]}
                  heightClass="h-56"
                />
              </div>
            )}
          </div>
        </div>

        {/* Similar Books */}
        {similarBooks.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#E2E6DE]">
            <h2 className="font-serif text-2xl font-semibold text-[#202820] mb-6">
              Similar Books Available
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarBooks.map((item) => (
                <BookCard key={item._id} book={item} />
              ))}
            </div>
          </section>
        )}

        {/* Report Listing Modal */}
        <ConfirmModal
          isOpen={reportOpen}
          onClose={() => setReportOpen(false)}
          onConfirm={handleReportSubmit}
          title="Report This Listing"
          description="Let our volunteer moderators know if this listing violates BookBridge's free community guidelines (e.g., asking for money, spam, or wrong information)."
          confirmLabel="Submit Report"
          confirmTone="primary"
          loading={reportSubmitting}
        >
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#202820] mb-1">Reason</label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
              >
                <option value="Donor is asking for payment">Donor is asking for payment</option>
                <option value="Misleading or incorrect details">
                  Misleading or incorrect details
                </option>
                <option value="Inappropriate content or spam">Inappropriate content or spam</option>
                <option value="Book already unavailable">Book already unavailable</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#202820] mb-1">
                Additional Notes (optional)
              </label>
              <textarea
                rows={3}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Share any helpful context..."
                className="w-full px-3 py-2 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
              />
            </div>
          </div>
        </ConfirmModal>
      </div>
    </EditorialPageTransition>
  );
};

export default BookDetailsPage;
