const Book = require('../models/Book');
const User = require('../models/User');
const Report = require('../models/Report');
const { saveBookImage } = require('../middleware/uploadMiddleware');
const { getAreaCoordinates } = require('../utils/locationData');
const { calculateHaversineDistance, formatPublicBook } = require('../utils/haversine');

/**
 * Builds a MongoDB filter object from query parameters.
 * Excludes 'Donated' books from public browsing results.
 */
const buildBookFilter = (query) => {
  const filter = {};

  // Public browsing excludes Donated books so donated listings disappear from search
  if (query.status === 'Reserved') {
    filter.status = 'Reserved';
  } else if (query.status === 'all_active') {
    filter.status = { $in: ['Available', 'Reserved'] };
  } else {
    filter.status = 'Available';
  }

  if (query.category && query.category !== 'All') {
    filter.category = query.category;
  }

  if (query.classGrade && query.classGrade !== 'All') {
    filter.classGrade = query.classGrade;
  }

  if (query.educationBoard && query.educationBoard !== 'All') {
    filter.educationBoard = query.educationBoard;
  }

  if (query.subject && query.subject !== 'All') {
    filter.subject = query.subject;
  }

  if (query.bookType && query.bookType !== 'All') {
    filter.bookType = query.bookType;
  }

  if (query.condition && query.condition !== 'All') {
    filter.condition = query.condition;
  }

  if (query.city && query.city !== 'All') {
    filter.city = new RegExp(`^${query.city.trim()}$`, 'i');
  }

  if (query.area && query.area !== 'All') {
    filter.area = new RegExp(`^${query.area.trim()}$`, 'i');
  }

  if (query.search && query.search.trim()) {
    const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { title: regex },
      { author: regex },
      { subject: regex },
      { classGrade: regex },
      { educationBoard: regex },
      { description: regex },
    ];
  }

  return filter;
};

/**
 * @desc    Browse & filter books with pagination, sorting, and optional distance filtering
 * @route   GET /api/books
 * @access  Public
 */
const getBooks = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);
    const skip = (page - 1) * limit;

    const filter = buildBookFilter(req.query);

    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
    const maxDistanceKm = parseFloat(req.query.maxDistance);
    const userCoords = hasCoords ? { lat, lng } : null;

    // If user requested distance filter or nearest sort with coordinates
    if (hasCoords && (req.query.sort === 'nearest' || (Number.isFinite(maxDistanceKm) && maxDistanceKm > 0))) {
      const geoNearStage = {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distanceMeters',
          spherical: true,
          query: filter,
        },
      };

      if (Number.isFinite(maxDistanceKm) && maxDistanceKm > 0) {
        geoNearStage.$geoNear.maxDistance = maxDistanceKm * 1000;
      }

      const pipeline = [
        geoNearStage,
        ...(req.query.sort === 'newest' ? [{ $sort: { createdAt: -1 } }] : []),
        {
          $lookup: {
            from: 'users',
            localField: 'user',
            foreignField: '_id',
            as: 'donor',
          },
        },
        { $unwind: { path: '$donor', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            'donor.password': 0,
            'donor.email': 0,
          },
        },
        {
          $facet: {
            books: [{ $skip: skip }, { $limit: limit }],
            totalCount: [{ $count: 'count' }],
          },
        },
      ];

      const [result] = await Book.aggregate(pipeline);
      const total = result.totalCount[0]?.count || 0;
      const books = result.books.map((book) => {
        const formatted = formatPublicBook(book, userCoords);
        formatted.user = book.donor
          ? { _id: book.donor._id, name: book.donor.name, city: book.donor.city }
          : null;
        delete formatted.donor;
        return formatted;
      });

      return res.json({
        books,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit) || 1,
          hasMore: skip + books.length < total,
        },
      });
    }

    const total = await Book.countDocuments(filter);
    const bookDocs = await Book.find(filter)
      .populate('user', 'name city')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const books = bookDocs.map((doc) => formatPublicBook(doc, userCoords));

    res.json({
      books,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
        hasMore: skip + books.length < total,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Find books near user coordinates using MongoDB geospatial query + Haversine
 * @route   GET /api/books/nearby
 * @access  Public
 */
const getNearbyBooks = async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const maxDistanceKm = parseFloat(req.query.maxDistance);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 24, 1), 60);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({
        message: 'Valid latitude (lat) and longitude (lng) coordinates are required.',
      });
    }

    const filter = buildBookFilter(req.query);

    const geoNearOptions = {
      near: { type: 'Point', coordinates: [lng, lat] },
      distanceField: 'distanceMeters',
      spherical: true,
      query: filter,
    };

    if (Number.isFinite(maxDistanceKm) && maxDistanceKm > 0) {
      geoNearOptions.maxDistance = maxDistanceKm * 1000;
    }

    const rawBooks = await Book.aggregate([
      { $geoNear: geoNearOptions },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'donor',
        },
      },
      { $unwind: { path: '$donor', preserveNullAndEmptyArrays: true } },
    ]);

    const books = rawBooks.map((book) => {
      const [bookLng, bookLat] = book.location?.coordinates || [67.0011, 24.8607];
      const distanceKm = calculateHaversineDistance(lat, lng, bookLat, bookLng);
      const formatted = formatPublicBook(book, null);
      formatted.distanceKm = distanceKm;
      formatted.user = book.donor
        ? { _id: book.donor._id, name: book.donor.name, city: book.donor.city }
        : null;
      delete formatted.donor;
      return formatted;
    });

    res.json({ books, count: books.length });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Public community impact statistics for the homepage
 * @route   GET /api/books/stats
 * @access  Public
 */
const getCommunityStats = async (req, res, next) => {
  try {
    const [totalBooks, availableBooks, donatedBooks, totalUsers, distinctAreas] = await Promise.all([
      Book.countDocuments(),
      Book.countDocuments({ status: 'Available' }),
      Book.countDocuments({ status: 'Donated' }),
      User.countDocuments(),
      Book.distinct('area'),
    ]);

    res.json({
      totalBooks,
      availableBooks,
      donatedBooks,
      totalDonors: totalUsers,
      neighborhoodsCovered: distinctAreas.filter(Boolean).length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single book details + similar books
 * @route   GET /api/books/:id
 * @access  Public
 */
const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id).populate('user', 'name city createdAt');
    if (!book) {
      return res.status(404).json({ message: 'Book listing not found.' });
    }

    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const userCoords = Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;

    // Find up to 4 similar available books
    const similarQuery = {
      _id: { $ne: book._id },
      status: 'Available',
      $or: [{ category: book.category }],
    };

    if (book.subject) similarQuery.$or.push({ subject: book.subject });
    if (book.classGrade) similarQuery.$or.push({ classGrade: book.classGrade });
    if (book.educationBoard) similarQuery.$or.push({ educationBoard: book.educationBoard });

    const similarDocs = await Book.find(similarQuery)
      .populate('user', 'name city')
      .sort({ createdAt: -1 })
      .limit(4);

    res.json({
      book: formatPublicBook(book, userCoords),
      similarBooks: similarDocs.map((doc) => formatPublicBook(doc, userCoords)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new donated book listing
 * @route   POST /api/books
 * @access  Private
 */
const createBook = async (req, res, next) => {
  try {
    const {
      title,
      author,
      description,
      category,
      condition,
      city,
      area,
      phone,
      whatsapp,
      classGrade,
      educationBoard,
      subject,
      bookType,
      latitude,
      longitude,
      imageUrl,
    } = req.body;

    if (!title || !author || !description || !category || !condition || !city || !area || !phone) {
      return res.status(400).json({ message: 'Please fill in all required book and contact fields.' });
    }

    if (category === 'School Books') {
      if (!classGrade || !educationBoard || !subject || !bookType) {
        return res.status(400).json({
          message:
            'For School Books, please select Class / Grade, Education Board, Subject, and Book Type.',
        });
      }
    }

    let finalImage = imageUrl || '';
    let finalPublicId = '';

    if (req.file) {
      const uploaded = await saveBookImage(req.file, req);
      finalImage = uploaded.url;
      finalPublicId = uploaded.publicId;
    }

    if (!finalImage) {
      return res.status(400).json({ message: 'Please upload a photo of the book cover.' });
    }

    const parsedLat = parseFloat(latitude);
    const parsedLng = parseFloat(longitude);
    const coordinates =
      Number.isFinite(parsedLat) && Number.isFinite(parsedLng)
        ? [parsedLng, parsedLat]
        : getAreaCoordinates(city.trim(), area.trim());

    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      description: description.trim(),
      category: category.trim(),
      condition,
      image: finalImage,
      imagePublicId: finalPublicId,
      user: req.user._id,
      phone: phone.trim(),
      whatsapp: (whatsapp || phone).trim(),
      city: city.trim(),
      area: area.trim(),
      location: {
        type: 'Point',
        coordinates,
      },
      classGrade: category === 'School Books' ? classGrade : classGrade || '',
      educationBoard: category === 'School Books' ? educationBoard : educationBoard || '',
      subject: category === 'School Books' ? subject : subject || '',
      bookType: category === 'School Books' ? bookType : bookType || '',
      status: 'Available',
    });

    const populated = await Book.findById(book._id).populate('user', 'name city');
    res.status(201).json({
      message: 'Book listing published successfully!',
      book: formatPublicBook(populated),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a book listing or its availability status
 * @route   PUT /api/books/:id
 * @access  Private (Owner or Admin)
 */
const updateBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book listing not found.' });
    }

    const isOwner = book.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to edit this book listing.' });
    }

    const {
      title,
      author,
      description,
      category,
      condition,
      city,
      area,
      phone,
      whatsapp,
      classGrade,
      educationBoard,
      subject,
      bookType,
      status,
      latitude,
      longitude,
    } = req.body;

    if (category === 'School Books') {
      const nextGrade = classGrade !== undefined ? classGrade : book.classGrade;
      const nextBoard = educationBoard !== undefined ? educationBoard : book.educationBoard;
      const nextSubject = subject !== undefined ? subject : book.subject;
      const nextType = bookType !== undefined ? bookType : book.bookType;
      if (!nextGrade || !nextBoard || !nextSubject || !nextType) {
        return res.status(400).json({
          message:
            'For School Books, Class / Grade, Education Board, Subject, and Book Type are required.',
        });
      }
    }

    if (req.file) {
      const uploaded = await saveBookImage(req.file, req);
      book.image = uploaded.url;
      book.imagePublicId = uploaded.publicId;
    }

    if (title !== undefined) book.title = title.trim();
    if (author !== undefined) book.author = author.trim();
    if (description !== undefined) book.description = description.trim();
    if (category !== undefined) book.category = category.trim();
    if (condition !== undefined) book.condition = condition;
    if (city !== undefined) book.city = city.trim();
    if (area !== undefined) book.area = area.trim();
    if (phone !== undefined) book.phone = phone.trim();
    if (whatsapp !== undefined) book.whatsapp = whatsapp.trim();
    if (status !== undefined) book.status = status;

    if (book.category === 'School Books') {
      if (classGrade !== undefined) book.classGrade = classGrade;
      if (educationBoard !== undefined) book.educationBoard = educationBoard;
      if (subject !== undefined) book.subject = subject;
      if (bookType !== undefined) book.bookType = bookType;
    } else if (category !== undefined && category !== 'School Books') {
      book.classGrade = classGrade || '';
      book.educationBoard = educationBoard || '';
      book.subject = subject || '';
      book.bookType = bookType || '';
    }

    const parsedLat = parseFloat(latitude);
    const parsedLng = parseFloat(longitude);
    if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng)) {
      book.location = {
        type: 'Point',
        coordinates: [parsedLng, parsedLat],
      };
    } else if (city !== undefined || area !== undefined) {
      book.location = {
        type: 'Point',
        coordinates: getAreaCoordinates(book.city, book.area),
      };
    }

    await book.save();
    const populated = await Book.findById(book._id).populate('user', 'name city');

    res.json({
      message: 'Book listing updated successfully.',
      book: formatPublicBook(populated),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a book listing
 * @route   DELETE /api/books/:id
 * @access  Private (Owner or Admin)
 */
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book listing not found.' });
    }

    const isOwner = book.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to delete this listing.' });
    }

    await Report.deleteMany({ book: book._id });
    await book.deleteOne();

    res.json({ message: 'Book listing removed successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Report an inappropriate or inaccurate listing
 * @route   POST /api/books/:id/report
 * @access  Private
 */
const reportBook = async (req, res, next) => {
  try {
    const { reason, details } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: 'Please select or enter a reason for reporting.' });
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book listing not found.' });
    }

    const report = await Report.create({
      book: book._id,
      user: req.user._id,
      reason: reason.trim(),
      details: (details || '').trim(),
    });

    res.status(201).json({
      message: 'Thank you. Our community moderators will review this report.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBooks,
  getNearbyBooks,
  getCommunityStats,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  reportBook,
};
