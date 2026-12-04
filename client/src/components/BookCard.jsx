import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, ArrowUpRight, GraduationCap, BookOpen, Navigation } from 'lucide-react';
import { resolveBookImage } from '../utils/formatters';
import { EDITORIAL_FALLBACK_COVER } from '../utils/constants';

const STATUS_STYLES = {
  Available: 'bg-[#E8F5EC] text-[#104D35] border-[#D7E9D7]',
  Reserved: 'bg-amber-50 text-amber-800 border-amber-200',
  Donated: 'bg-stone-100 text-stone-600 border-stone-200',
};

const BookCard = ({ book }) => {
  const statusClass = STATUS_STYLES[book.status] || STATUS_STYLES.Available;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="group bg-white border border-[#E2E6DE] rounded-xl overflow-hidden shadow-editorial hover:shadow-editorial-hover transition-shadow flex flex-col h-full"
    >
      {/* Book Cover */}
      <Link
        to={`/books/${book._id}`}
        className="relative block aspect-[4/3] bg-[#E8F5EC]/40 overflow-hidden"
      >
        <img
          src={resolveBookImage(book.image)}
          alt={book.title}
          onError={(e) => {
            e.currentTarget.src = EDITORIAL_FALLBACK_COVER;
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border backdrop-blur-sm ${statusClass}`}
          >
            {book.status}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-white/95 text-[#202820] border border-[#E2E6DE]">
            {book.condition}
          </span>
        </div>

        {/* Distance pill if nearby search active */}
        {book.distanceKm !== null && book.distanceKm !== undefined && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#104D35]/90 text-white">
            <Navigation className="w-3 h-3" />
            <span>{book.distanceKm} km away</span>
          </div>
        )}
      </Link>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[#F7F8F4] text-[#176B45] border border-[#D7E9D7]">
            <BookOpen className="w-3 h-3" />
            {book.category}
          </span>
          {book.classGrade && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[#E8F5EC] text-[#104D35]">
              <GraduationCap className="w-3 h-3" />
              {book.classGrade}
            </span>
          )}
        </div>

        <Link to={`/books/${book._id}`} className="block group-hover:text-[#176B45] transition-colors">
          <h3 className="font-serif text-lg font-semibold text-[#202820] leading-snug line-clamp-2 mb-1">
            {book.title}
          </h3>
        </Link>

        <p className="text-sm text-[#737B73] line-clamp-1 mb-3">by {book.author}</p>

        {/* Academic Details Chips when present */}
        {(book.educationBoard || book.subject) && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {book.educationBoard && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#F7F8F4] text-[#202820] border border-[#E2E6DE]">
                {book.educationBoard}
              </span>
            )}
            {book.subject && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#F7F8F4] text-[#737B73] border border-[#E2E6DE]">
                {book.subject}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto pt-3 border-t border-[#EEF1EA] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[#737B73] min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#176B45] shrink-0" />
            <span className="truncate">
              {book.area}, {book.city}
            </span>
          </div>

          <Link
            to={`/books/${book._id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:text-[#104D35] px-2.5 py-1.5 rounded-lg bg-[#E8F5EC]/70 hover:bg-[#D7E9D7] transition-colors shrink-0"
          >
            View Details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
};

export default BookCard;
