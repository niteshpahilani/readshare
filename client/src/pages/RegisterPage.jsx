import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Lock, Mail, MapPin, Phone, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { EditorialPageTransition } from '../components/MotionPrimitives';
import { CITIES } from '../utils/constants';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Karachi',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.password) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to BookBridge.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <EditorialPageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E2E6DE] rounded-2xl overflow-hidden shadow-editorial">
          <div className="lg:col-span-5 bg-[#E8F5EC] text-[#104D35] p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#D7E9D7]">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-[#176B45] text-white flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h1 className="font-serif text-3xl font-semibold leading-tight text-[#202820]">
                Join our community of book donors.
              </h1>
              <p className="text-sm text-[#737B73] leading-relaxed">
                Every textbook, past paper, or storybook you pass on helps another learner save
                money and succeed in school or university.
              </p>
            </div>

            <ul className="space-y-2 text-xs text-[#104D35] font-medium pt-8">
              <li>&bull; Publish book donations in under 2 minutes</li>
              <li>&bull; Mark books as Reserved or Donated anytime</li>
              <li>&bull; Exact home coordinates are never exposed</li>
            </ul>
          </div>

          <div className="lg:col-span-7 p-8 sm:p-10">
            <h2 className="font-serif text-2xl font-semibold text-[#202820]">Create Account</h2>
            <p className="text-sm text-[#737B73] mt-1 mb-6">
              Register as a BookBridge community member.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1">
                  Full Name *
                </label>
                <div className="flex items-center gap-2.5 border border-[#E2E6DE] focus-within:border-[#176B45] rounded-lg px-3.5 py-2.5">
                  <User className="w-4 h-4 text-[#737B73]" />
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Hamza Tariq"
                    className="w-full text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1">
                    Email *
                  </label>
                  <div className="flex items-center gap-2.5 border border-[#E2E6DE] focus-within:border-[#176B45] rounded-lg px-3.5 py-2.5">
                    <Mail className="w-4 h-4 text-[#737B73]" />
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1">
                    Phone Number *
                  </label>
                  <div className="flex items-center gap-2.5 border border-[#E2E6DE] focus-within:border-[#176B45] rounded-lg px-3.5 py-2.5">
                    <Phone className="w-4 h-4 text-[#737B73]" />
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="03001234567"
                      className="w-full text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1">
                  City *
                </label>
                <div className="flex items-center gap-2.5 border border-[#E2E6DE] focus-within:border-[#176B45] rounded-lg px-3.5 py-2.5">
                  <MapPin className="w-4 h-4 text-[#737B73]" />
                  <select
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    className="w-full text-sm bg-transparent focus:outline-none"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1">
                    Password *
                  </label>
                  <div className="flex items-center gap-2.5 border border-[#E2E6DE] focus-within:border-[#176B45] rounded-lg px-3.5 py-2.5">
                    <Lock className="w-4 h-4 text-[#737B73]" />
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Min 6 characters"
                      className="w-full text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#202820] mb-1">
                    Confirm Password *
                  </label>
                  <div className="flex items-center gap-2.5 border border-[#E2E6DE] focus-within:border-[#176B45] rounded-lg px-3.5 py-2.5">
                    <Lock className="w-4 h-4 text-[#737B73]" />
                    <input
                      type="password"
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repeat password"
                      className="w-full text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={submitting}
                className="w-full py-3 mt-2 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
              </motion.button>
            </form>

            <p className="text-sm text-[#737B73] mt-6 text-center">
              Already have an account?{' '}
              <Link to="/login" className="text-[#176B45] font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </EditorialPageTransition>
  );
};

export default RegisterPage;
