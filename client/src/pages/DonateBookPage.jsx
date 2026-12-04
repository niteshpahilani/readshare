import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createBook } from '../services/bookService';
import { useAuth } from '../context/AuthContext';
import BookForm from '../components/BookForm';
import { EditorialPageTransition } from '../components/MotionPrimitives';

const DonateBookPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleDonateSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const res = await createBook(formData);
      toast.success('Book published! Thank you for sharing knowledge.');
      navigate(`/books/${res.book._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish book listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <EditorialPageTransition>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
            Community Donation
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#202820] mt-1">
            Donate a Book
          </h1>
          <p className="text-sm text-[#737B73] mt-2">
            List an unused textbook, guide, or novel for free. A student in your city will be able
            to find it and contact you directly.
          </p>
        </div>

        <BookForm
          defaultPhone={user?.phone || ''}
          defaultCity={user?.city || 'Karachi'}
          onSubmit={handleDonateSubmit}
          submitLabel="Publish Book Listing"
          submitting={submitting}
        />
      </div>
    </EditorialPageTransition>
  );
};

export default DonateBookPage;
