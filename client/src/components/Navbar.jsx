import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  ChevronDown,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors py-1.5 ${
      isActive ? 'text-[#176B45] font-semibold' : 'text-[#202820] hover:text-[#176B45]'
    }`;

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 bg-[#F7F8F4]/95 backdrop-blur-md border-b border-[#E2E6DE]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-[#176B45] text-white flex items-center justify-center shadow-sm group-hover:bg-[#104D35] transition-colors">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="font-serif text-xl font-semibold text-[#104D35] tracking-tight block">
              BookBridge
            </span>
            <span className="text-[10px] uppercase tracking-widest text-[#737B73] hidden sm:block">
              Give a Book, Share Knowledge
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/browse" className={navLinkClass}>
            Browse Books
          </NavLink>
          <NavLink to="/donate" className={navLinkClass}>
            Donate a Book
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-[#202820] hover:text-[#176B45] transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-medium text-white bg-[#176B45] hover:bg-[#104D35] rounded-lg transition-colors shadow-sm"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/donate"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-[#E8F5EC] text-[#104D35] hover:bg-[#D7E9D7] rounded-lg transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                Donate Book
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 pl-2.5 pr-3 py-1.5 bg-white border border-[#E2E6DE] hover:border-[#176B45] rounded-lg transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-[#176B45] text-white text-xs font-semibold flex items-center justify-center">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-medium text-[#202820] max-w-[120px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#737B73] transition-transform ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-56 bg-white border border-[#E2E6DE] rounded-xl shadow-lg py-2 z-50"
                    >
                      <div className="px-4 py-2 border-b border-[#F0F2ED]">
                        <p className="text-xs font-semibold text-[#202820] truncate">{user?.name}</p>
                        <p className="text-xs text-[#737B73] truncate">{user?.email}</p>
                      </div>

                      <Link
                        to="/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#202820] hover:bg-[#F7F8F4] hover:text-[#176B45]"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        My Dashboard
                      </Link>
                      <Link
                        to="/my-listings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#202820] hover:bg-[#F7F8F4] hover:text-[#176B45]"
                      >
                        <Library className="w-4 h-4" />
                        My Listings
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#104D35] font-medium hover:bg-[#E8F5EC]/60"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          Admin Dashboard
                        </Link>
                      )}
                      <div className="border-t border-[#F0F2ED] mt-1 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-[#202820] hover:bg-[#E8F5EC] transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Animated Mobile Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="md:hidden overflow-hidden bg-white border-b border-[#E2E6DE]"
          >
            <div className="px-4 py-4 space-y-2">
              <NavLink
                to="/"
                end
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#202820] hover:bg-[#F7F8F4]"
              >
                Home
              </NavLink>
              <NavLink
                to="/browse"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#202820] hover:bg-[#F7F8F4]"
              >
                Browse Books
              </NavLink>
              <NavLink
                to="/donate"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#202820] hover:bg-[#F7F8F4]"
              >
                Donate a Book
              </NavLink>
              <NavLink
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#202820] hover:bg-[#F7F8F4]"
              >
                About Us
              </NavLink>
              <NavLink
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#202820] hover:bg-[#F7F8F4]"
              >
                Contact / Help
              </NavLink>

              <div className="pt-3 border-t border-[#E2E6DE]">
                {!isAuthenticated ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="text-center px-3 py-2.5 text-sm font-medium border border-[#E2E6DE] rounded-lg text-[#202820]"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="text-center px-3 py-2.5 text-sm font-medium bg-[#176B45] text-white rounded-lg"
                    >
                      Register
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 px-3 py-2 bg-[#F7F8F4] rounded-lg">
                      <User className="w-4 h-4 text-[#176B45]" />
                      <span className="text-sm font-medium text-[#202820]">{user?.name}</span>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 text-sm text-[#202820] hover:bg-[#F7F8F4] rounded-lg"
                    >
                      My Dashboard
                    </Link>
                    <Link
                      to="/my-listings"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 text-sm text-[#202820] hover:bg-[#F7F8F4] rounded-lg"
                    >
                      My Listings
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="block px-3 py-2 text-sm font-medium text-[#176B45] hover:bg-[#E8F5EC] rounded-lg"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;
