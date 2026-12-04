import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  BookCheck,
  BookOpen,
  FolderPlus,
  Library,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  createAdminCategory,
  deleteAdminBook,
  deleteAdminCategory,
  deleteAdminUser,
  fetchAdminBooks,
  fetchAdminReports,
  fetchAdminStats,
  fetchAdminUsers,
  updateAdminReportStatus,
  updateAdminUserRole,
} from '../services/adminService';
import { fetchCategories } from '../services/bookService';
import ConfirmModal from '../components/ConfirmModal';
import { EditorialPageTransition } from '../components/MotionPrimitives';
import { formatDate } from '../utils/formatters';

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBooks: 0,
    availableBooks: 0,
    reservedBooks: 0,
    donatedBooks: 0,
    pendingReports: 0,
  });
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [boardBreakdown, setBoardBreakdown] = useState([]);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [deleteBookTarget, setDeleteBookTarget] = useState(null);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, booksRes, reportsRes, catRes] = await Promise.all([
        fetchAdminStats(),
        fetchAdminUsers(),
        fetchAdminBooks(),
        fetchAdminReports(),
        fetchCategories(),
      ]);
      setStats(statsRes.stats);
      setCategoryBreakdown(statsRes.categoryBreakdown || []);
      setBoardBreakdown(statsRes.boardBreakdown || []);
      setUsers(usersRes.users || []);
      setBooks(booksRes.books || []);
      setReports(reportsRes.reports || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load admin console.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleDeleteBook = async () => {
    if (!deleteBookTarget) return;
    try {
      await deleteAdminBook(deleteBookTarget._id);
      toast.success('Book listing deleted by moderator.');
      setDeleteBookTarget(null);
      loadAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete book.');
    }
  };

  const handleToggleRole = async (user) => {
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await updateAdminUserRole(user._id, nextRole);
      toast.success(`${user.name} is now ${nextRole}.`);
      loadAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update role.');
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await deleteAdminUser(userId);
      toast.success('User removed.');
      loadAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove user.');
    }
  };

  const handleReportStatus = async (reportId, status) => {
    try {
      await updateAdminReportStatus(reportId, status);
      toast.success(`Report marked ${status}.`);
      loadAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update report.');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    try {
      await createAdminCategory(newCategory);
      toast.success('Category added.');
      setNewCategory({ name: '', description: '' });
      loadAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create category.');
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    try {
      await deleteAdminCategory(categoryId);
      toast.success('Category deleted.');
      loadAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete category.');
    }
  };

  const maxCatCount = Math.max(...categoryBreakdown.map((c) => c.count), 1);

  return (
    <EditorialPageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              <ShieldCheck className="w-4 h-4" />
              Moderation Console
            </span>
            <h1 className="font-serif text-3xl font-semibold text-[#202820] mt-1">
              Admin Dashboard
            </h1>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'books', label: `Listings (${books.length})` },
              { id: 'users', label: `Users (${users.length})` },
              { id: 'categories', label: 'Categories' },
              { id: 'reports', label: `Reports (${stats.pendingReports})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#176B45] text-white border-[#176B45]'
                    : 'bg-white text-[#202820] border-[#E2E6DE] hover:border-[#176B45]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Top Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Registered Users', value: stats.totalUsers, icon: Users },
            { label: 'Total Books', value: stats.totalBooks, icon: Library },
            { label: 'Available Books', value: stats.availableBooks, icon: BookOpen },
            { label: 'Donated Books', value: stats.donatedBooks, icon: BookCheck },
            { label: 'Pending Reports', value: stats.pendingReports, icon: AlertTriangle },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-white border border-[#E2E6DE] rounded-xl p-5 shadow-editorial"
            >
              <div className="flex items-center justify-between text-[#737B73] mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">{item.label}</span>
                <item.icon className="w-4 h-4 text-[#176B45]" />
              </div>
              <p className="font-serif text-3xl font-semibold text-[#202820]">
                {loading ? '—' : item.value}
              </p>
            </div>
          ))}
        </div>

        {/* OVERVIEW TAB: Clean Minimal Analytics Charts */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E6DE] rounded-xl p-6 shadow-editorial space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#F0F2ED]">
                <BarChart3 className="w-5 h-5 text-[#176B45]" />
                <h2 className="font-serif text-xl font-semibold text-[#202820]">
                  Books by Category
                </h2>
              </div>
              <div className="space-y-3">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-[#202820]">
                      <span>{cat.name}</span>
                      <span>{cat.count}</span>
                    </div>
                    <div className="w-full h-2.5 bg-[#F7F8F4] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#176B45] rounded-full"
                        style={{ width: `${(cat.count / maxCatCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
                {categoryBreakdown.length === 0 && (
                  <p className="text-sm text-[#737B73]">No books uploaded yet.</p>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#E2E6DE] rounded-xl p-6 shadow-editorial space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#F0F2ED]">
                <BarChart3 className="w-5 h-5 text-[#176B45]" />
                <h2 className="font-serif text-xl font-semibold text-[#202820]">
                  School Books by Education Board
                </h2>
              </div>
              <div className="space-y-3">
                {boardBreakdown.map((board) => (
                  <div
                    key={board.name}
                    className="flex items-center justify-between p-3 rounded-lg bg-[#F7F8F4] border border-[#E2E6DE]"
                  >
                    <span className="text-sm font-medium text-[#202820]">{board.name}</span>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E8F5EC] text-[#104D35]">
                      {board.count} books
                    </span>
                  </div>
                ))}
                {boardBreakdown.length === 0 && (
                  <p className="text-sm text-[#737B73]">No school board listings yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* BOOK LISTINGS TAB */}
        {activeTab === 'books' && (
          <div className="bg-white border border-[#E2E6DE] rounded-xl overflow-hidden shadow-editorial">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F8F4] border-b border-[#E2E6DE] text-xs uppercase text-[#737B73]">
                  <tr>
                    <th className="px-5 py-3.5">Book</th>
                    <th className="px-5 py-3.5">Donor</th>
                    <th className="px-5 py-3.5">Category / Academic</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2ED]">
                  {books.map((book) => (
                    <tr key={book._id} className="hover:bg-[#F7F8F4]/50">
                      <td className="px-5 py-3.5">
                        <Link
                          to={`/books/${book._id}`}
                          className="font-semibold text-[#202820] hover:text-[#176B45]"
                        >
                          {book.title}
                        </Link>
                        <p className="text-xs text-[#737B73]">{book.author}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#202820]">
                        {book.user?.name || 'Unknown'}
                        <p className="text-[#737B73]">{book.user?.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <span className="font-medium text-[#202820]">{book.category}</span>
                        {book.classGrade && (
                          <p className="text-[#737B73]">
                            {book.classGrade} • {book.educationBoard}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#737B73]">
                        {book.area}, {book.city}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F5EC] text-[#104D35]">
                          {book.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteBookTarget(book)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="bg-white border border-[#E2E6DE] rounded-xl overflow-hidden shadow-editorial">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F8F4] border-b border-[#E2E6DE] text-xs uppercase text-[#737B73]">
                  <tr>
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Phone / City</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Joined</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2ED]">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-[#F7F8F4]/50">
                      <td className="px-5 py-3.5 font-medium text-[#202820]">{u.name}</td>
                      <td className="px-5 py-3.5 text-xs text-[#737B73]">{u.email}</td>
                      <td className="px-5 py-3.5 text-xs text-[#737B73]">
                        {u.phone} • {u.city}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            u.role === 'admin'
                              ? 'bg-[#104D35] text-white'
                              : 'bg-[#E8F5EC] text-[#104D35]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#737B73]">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleToggleRole(u)}
                          className="px-2.5 py-1.5 text-xs font-medium border border-[#E2E6DE] hover:border-[#176B45] rounded-lg"
                        >
                          Toggle Role
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u._id)}
                          className="px-2.5 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-[#E2E6DE] rounded-xl p-6 shadow-editorial h-fit">
              <h2 className="font-serif text-xl font-semibold text-[#202820] mb-4 flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-[#176B45]" />
                Add Category
              </h2>
              <form onSubmit={handleAddCategory} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#202820] mb-1">
                    Category Name
                  </label>
                  <input
                    type="text"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Medical & Nursing"
                    className="w-full px-3.5 py-2 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#202820] mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Short description..."
                    className="w-full px-3.5 py-2 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-lg"
                >
                  Create Category
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E2E6DE] rounded-xl p-6 shadow-editorial space-y-3">
              <h2 className="font-serif text-xl font-semibold text-[#202820] mb-2">
                Active Book Categories
              </h2>
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="flex items-center justify-between p-3.5 rounded-lg border border-[#E2E6DE] bg-[#F7F8F4]/70"
                >
                  <div>
                    <p className="font-semibold text-sm text-[#202820]">{cat.name}</p>
                    <p className="text-xs text-[#737B73]">{cat.description}</p>
                  </div>
                  {cat.name !== 'School Books' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat._id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            {reports.length > 0 ? (
              reports.map((report) => (
                <div
                  key={report._id}
                  className="bg-white border border-[#E2E6DE] rounded-xl p-5 shadow-editorial flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        {report.status}
                      </span>
                      <span className="text-xs text-[#737B73]">
                        Reported {formatDate(report.createdAt)} by {report.user?.name || 'User'}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-[#202820]">
                      {report.book?.title || 'Deleted Book'}
                    </h3>
                    <p className="text-sm text-[#202820]">Reason: {report.reason}</p>
                    {report.details && <p className="text-xs text-[#737B73]">{report.details}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReportStatus(report._id, 'Reviewed')}
                      className="px-3 py-1.5 text-xs font-medium bg-[#E8F5EC] text-[#104D35] rounded-lg"
                    >
                      Mark Reviewed
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReportStatus(report._id, 'Dismissed')}
                      className="px-3 py-1.5 text-xs font-medium border border-[#E2E6DE] rounded-lg"
                    >
                      Dismiss
                    </button>
                    {report.book && (
                      <button
                        type="button"
                        onClick={() => setDeleteBookTarget(report.book)}
                        className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg"
                      >
                        Remove Book
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white border border-[#E2E6DE] rounded-xl p-10 text-center text-sm text-[#737B73]">
                No reported listings right now. The community looks clean!
              </div>
            )}
          </div>
        )}

        <ConfirmModal
          isOpen={Boolean(deleteBookTarget)}
          onClose={() => setDeleteBookTarget(null)}
          onConfirm={handleDeleteBook}
          title="Remove Listing (Admin)"
          description={`Are you sure you want to delete "${deleteBookTarget?.title}" from BookBridge?`}
          confirmLabel="Delete Listing"
          confirmTone="danger"
        />
      </div>
    </EditorialPageTransition>
  );
};

export default AdminDashboardPage;
