import { motion } from 'framer-motion';

const BookSkeleton = () => {
  return (
    <motion.div
      initial={{ opacity: 0.5 }}
      animate={{ opacity: [0.5, 0.9, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      className="bg-white border border-[#E2E6DE] rounded-xl overflow-hidden flex flex-col"
    >
      <div className="aspect-[4/3] bg-[#E8F5EC]/70" />
      <div className="p-4 space-y-3">
        <div className="flex gap-2">
          <div className="h-5 w-20 bg-[#E8F5EC] rounded-md" />
          <div className="h-5 w-16 bg-[#F0F2ED] rounded-md" />
        </div>
        <div className="h-5 w-4/5 bg-[#E6EAE2] rounded" />
        <div className="h-4 w-1/2 bg-[#EEF1EA] rounded" />
        <div className="pt-2 border-t border-[#F0F2ED] flex justify-between items-center">
          <div className="h-4 w-28 bg-[#EEF1EA] rounded" />
          <div className="h-8 w-24 bg-[#E8F5EC] rounded-lg" />
        </div>
      </div>
    </motion.div>
  );
};

export default BookSkeleton;
