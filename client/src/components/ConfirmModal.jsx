import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  confirmTone = 'danger',
  loading = false,
  children,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#202820]/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md bg-white border border-[#E2E6DE] rounded-xl shadow-xl p-6"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <h3 className="font-serif text-xl font-semibold text-[#202820]">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-[#737B73] hover:text-[#202820] rounded-lg hover:bg-[#F7F8F4] transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {description && <p className="text-sm text-[#737B73] mb-4 leading-relaxed">{description}</p>}

            {children}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-[#202820] bg-[#F7F8F4] hover:bg-[#E2E6DE]/60 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-60 ${
                  confirmTone === 'danger'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#176B45] hover:bg-[#104D35]'
                }`}
              >
                {loading ? 'Please wait...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
