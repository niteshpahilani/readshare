import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchBookById, updateBook } from '../services/bookService';
import BookForm from '../components/BookForm';
import { EditorialPageTransition } from '../components/MotionPrimitives';

const EditBookPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadBook = async () => {
      try {
        const res = await fetchBookById(id);
        setBook(res.book);
      } catch {
        toast.error('Book listing could not be loaded.');
        navigate('/my-listings');
      } finally {
        setLoading(false);
      }
    };

    loadBook();
  }, [id, navigate]);

  const handleUpdate = async (formData) => {
    setSubmitting(true);
    try {
      await updateBook(id, formData);
      toast.success('Book listing updated!');
      navigate('/my-listings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#176B45] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <EditorialPageTransition>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to="/my-listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#737B73] hover:text-[#176B45] mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Listings
        </Link>

        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
            Update Listing
          </span>
          <h1 className="font-serif text-3xl font-semibold text-[#202820] mt-1">Edit Book</h1>
        </div>

        {book && (
          <BookForm
            initialData={book}
            onSubmit={handleUpdate}
            submitLabel="Save Book Changes"
            submitting={submitting}
          />
        )}
      </div>
    </EditorialPageTransition>
  );
};

export default EditBookPage;
