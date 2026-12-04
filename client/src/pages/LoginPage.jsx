import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { EditorialPageTransition } from '../components/MotionPrimitives';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'admin' && redirectTo === '/dashboard' ? '/admin' : redirectTo, {
        replace: true,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid login credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <EditorialPageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E2E6DE] rounded-2xl overflow-hidden shadow-editorial">
          {/* Editorial Left Column */}
          <div className="lg:col-span-5 bg-[#104D35] text-white p-8 sm:p-10 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-[#E8F5EC] text-[#104D35] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h1 className="font-serif text-3xl font-semibold leading-tight">
                Welcome back to BookBridge.
              </h1>
              <p className="text-sm text-[#D7E9D7]/90 leading-relaxed">
                Sign in to donate books, update your listing availability, and help students in your
                neighborhood find free study materials.
              </p>
            </div>

            <div className="pt-8 mt-8 border-t border-white/15 text-xs text-[#D7E9D7]/80">
              Visiting to find books? You don’t need an account to browse or contact donors.
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 p-8 sm:p-10">
            <h2 className="font-serif text-2xl font-semibold text-[#202820]">Sign In</h2>
            <p className="text-sm text-[#737B73] mt-1 mb-6">
              Enter your registered email and password below.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
                  Email Address
                </label>
                <div className="flex items-center gap-2.5 border border-[#E2E6DE] focus-within:border-[#176B45] rounded-lg px-3.5 py-2.5">
                  <Mail className="w-4 h-4 text-[#737B73]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1.5">
                  Password
                </label>
                <div className="flex items-center gap-2.5 border border-[#E2E6DE] focus-within:border-[#176B45] rounded-lg px-3.5 py-2.5">
                  <Lock className="w-4 h-4 text-[#737B73]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </motion.button>
            </form>

            <p className="text-sm text-[#737B73] mt-6 text-center">
              New to BookBridge?{' '}
              <Link to="/register" className="text-[#176B45] font-semibold hover:underline">
                Create a free account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </EditorialPageTransition>
  );
};

export default LoginPage;
