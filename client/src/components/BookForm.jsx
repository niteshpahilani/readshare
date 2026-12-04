import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  GraduationCap,
  ImagePlus,
  MapPin,
  Phone,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchCategories } from '../services/bookService';
import useGeolocation from '../hooks/useGeolocation';
import {
  BOOK_CONDITIONS,
  BOOK_TYPES,
  CITIES,
  CITY_AREAS,
  CLASS_GRADES,
  DEFAULT_CATEGORIES,
  EDUCATION_BOARDS,
  SUBJECTS,
} from '../utils/constants';
import { resolveBookImage } from '../utils/formatters';

const BookForm = ({
  initialData = null,
  defaultPhone = '',
  defaultCity = 'Karachi',
  onSubmit,
  submitLabel = 'Publish Book Listing',
  submitting = false,
}) => {
  const fileInputRef = useRef(null);
  const { requestLocation, loading: geoLoading } = useGeolocation();

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    initialData?.image ? resolveBookImage(initialData.image) : ''
  );
  const [gpsCoords, setGpsCoords] = useState(null);

  const [form, setForm] = useState({
    title: initialData?.title || '',
    author: initialData?.author || '',
    description: initialData?.description || '',
    category: initialData?.category || 'School Books',
    condition: initialData?.condition || 'Good',
    classGrade: initialData?.classGrade || '',
    educationBoard: initialData?.educationBoard || '',
    subject: initialData?.subject || '',
    bookType: initialData?.bookType || '',
    city: initialData?.city || defaultCity || 'Karachi',
    area: initialData?.area || 'Gulshan-e-Iqbal',
    phone: initialData?.phone || defaultPhone || '',
    whatsapp: initialData?.whatsapp || defaultPhone || '',
    status: initialData?.status || 'Available',
  });

  useEffect(() => {
    fetchCategories()
      .then((res) => {
        if (res.categories?.length) {
          setCategories(res.categories.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  const isSchoolBooks = form.category === 'School Books';
  const availableAreas = CITY_AREAS[form.city] || CITY_AREAS.Karachi;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'city') {
        const nextAreas = CITY_AREAS[value] || [];
        updated.area = nextAreas[0] || '';
      }
      return updated;
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB.');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleDetectLocation = async () => {
    try {
      const detected = await requestLocation();
      setGpsCoords(detected);
      toast.success('Current location attached privately for nearby student discovery!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.author.trim() || !form.description.trim()) {
      toast.error('Please complete the book title, author, and description.');
      return;
    }

    if (isSchoolBooks) {
      if (!form.classGrade || !form.educationBoard || !form.subject || !form.bookType) {
        toast.error(
          'For School Books, please select Class / Grade, Education Board, Subject, and Book Type.'
        );
        return;
      }
    }

    if (!initialData && !imageFile) {
      toast.error('Please upload a cover photo of the book.');
      return;
    }

    if (!form.city || !form.area) {
      toast.error('Please select your city and area.');
      return;
    }

    if (!form.phone.trim()) {
      toast.error('Please enter a phone number so students can contact you.');
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      payload.append(key, value);
    });

    if (imageFile) {
      payload.append('image', imageFile);
    }

    if (gpsCoords) {
      payload.append('latitude', gpsCoords.lat);
      payload.append('longitude', gpsCoords.lng);
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-8">
      {/* SECTION 1: Basic Information */}
      <div className="bg-white border border-[#E2E6DE] rounded-xl p-6 sm:p-8 shadow-editorial space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0F2ED]">
          <BookOpen className="w-5 h-5 text-[#176B45]" />
          <h2 className="font-serif text-xl font-semibold text-[#202820]">
            1. Basic Book Information
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
              Book Title *
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Cambridge O Level Physics"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
              Author / Publisher *
            </label>
            <input
              type="text"
              name="author"
              value={form.author}
              onChange={handleChange}
              placeholder="e.g. Tom Duncan / Sindh Textbook Board"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
              Category *
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
              Book Condition *
            </label>
            <select
              name="condition"
              value={form.condition}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
            >
              {BOOK_CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
            Description &amp; Notes for Students *
          </label>
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Mention the edition, whether pages are highlighted, and any included notes or CDs..."
            className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
            required
          />
        </div>
      </div>

      {/* SECTION 2: Conditional Educational Details */}
      <AnimatePresence initial={false}>
        {isSchoolBooks && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden"
          >
            <div className="bg-[#E8F5EC]/55 border border-[#D7E9D7] rounded-xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#D7E9D7]">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="w-5 h-5 text-[#176B45]" />
                  <h2 className="font-serif text-xl font-semibold text-[#104D35]">
                    2. Educational Details (School Books)
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#176B45] bg-white px-2.5 py-1 rounded-full border border-[#D7E9D7]">
                  Required for School Books
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
                    Class / Grade *
                  </label>
                  <select
                    name="classGrade"
                    value={form.classGrade}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                    required={isSchoolBooks}
                  >
                    <option value="">Select Class / Grade</option>
                    {CLASS_GRADES.map((grade) => (
                      <option key={grade} value={grade}>
                        {grade}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
                    Education Board / System *
                  </label>
                  <select
                    name="educationBoard"
                    value={form.educationBoard}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                    required={isSchoolBooks}
                  >
                    <option value="">Select Education Board</option>
                    {EDUCATION_BOARDS.map((board) => (
                      <option key={board} value={board}>
                        {board}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
                    Subject *
                  </label>
                  <select
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                    required={isSchoolBooks}
                  >
                    <option value="">Select Subject</option>
                    {SUBJECTS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
                    Book Type *
                  </label>
                  <select
                    name="bookType"
                    value={form.bookType}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                    required={isSchoolBooks}
                  >
                    <option value="">Select Book Type</option>
                    {BOOK_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION 3: Book Cover Upload */}
      <div className="bg-white border border-[#E2E6DE] rounded-xl p-6 sm:p-8 shadow-editorial space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0F2ED]">
          <ImagePlus className="w-5 h-5 text-[#176B45]" />
          <h2 className="font-serif text-xl font-semibold text-[#202820]">Book Cover Photo</h2>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        {imagePreview ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <img
              src={imagePreview}
              alt="Book cover preview"
              className="w-40 h-52 object-cover rounded-xl border border-[#E2E6DE]"
            />
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#202820]">Cover preview ready</p>
              <p className="text-xs text-[#737B73]">
                Clear, well-lit cover photos help students confirm the exact edition.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#F7F8F4] hover:bg-[#E8F5EC] border border-[#E2E6DE] rounded-lg text-sm font-medium text-[#104D35] transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Replace Cover Image
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-[#D7E9D7] hover:border-[#176B45] bg-[#F7F8F4]/70 hover:bg-[#E8F5EC]/50 rounded-xl p-10 text-center transition-colors"
          >
            <ImagePlus className="w-9 h-9 text-[#176B45] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#202820]">
              Click to upload a book cover photo
            </p>
            <p className="text-xs text-[#737B73] mt-1">JPG, PNG, or WebP up to 5MB</p>
          </button>
        )}
      </div>

      {/* SECTION 4: Location & Pickup Area */}
      <div className="bg-white border border-[#E2E6DE] rounded-xl p-6 sm:p-8 shadow-editorial space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F0F2ED]">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-[#176B45]" />
            <h2 className="font-serif text-xl font-semibold text-[#202820]">
              Pickup Neighborhood
            </h2>
          </div>

          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={geoLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#E8F5EC] hover:bg-[#D7E9D7] text-[#104D35] text-xs font-semibold rounded-lg transition-colors"
          >
            <Compass className="w-4 h-4" />
            {geoLoading
              ? 'Detecting...'
              : gpsCoords
                ? 'GPS Coordinates Attached'
                : 'Use My Current Location'}
          </button>
        </div>

        <p className="text-xs text-[#737B73]">
          Your exact address or GPS coordinates are never displayed publicly. Only your city and
          selected area are shown so nearby students can calculate distance.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
              City *
            </label>
            <select
              name="city"
              value={form.city}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
              Area / Neighborhood *
            </label>
            <select
              name="area"
              value={form.area}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
            >
              {availableAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 5: Contact Information */}
      <div className="bg-white border border-[#E2E6DE] rounded-xl p-6 sm:p-8 shadow-editorial space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0F2ED]">
          <Phone className="w-5 h-5 text-[#176B45]" />
          <h2 className="font-serif text-xl font-semibold text-[#202820]">Contact Details</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
              Phone Number *
            </label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="e.g. 03001234567"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
              WhatsApp Number
            </label>
            <input
              type="tel"
              name="whatsapp"
              value={form.whatsapp}
              onChange={handleChange}
              placeholder="e.g. 03001234567"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
            />
          </div>
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-4">
        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={submitting}
          className="px-7 py-3.5 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-60"
        >
          {submitting ? 'Publishing...' : submitLabel}
        </motion.button>
      </div>
    </form>
  );
};

export default BookForm;
