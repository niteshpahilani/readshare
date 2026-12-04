import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle, Mail, MapPin, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { EditorialPageTransition } from '../components/MotionPrimitives';

const FAQS = [
  {
    q: 'Are all books on BookBridge really free?',
    a: 'Yes! BookBridge is strictly a community book donation platform. Selling, pricing, or requesting payment for any book is against our charter. If anyone asks for money, please report the listing.',
  },
  {
    q: 'Do I need an account to browse and request books?',
    a: 'No. Any student or parent can browse, search by Class/Grade and Education Board, and contact donors via WhatsApp or phone without registering. You only need an account to donate books.',
  },
  {
    q: 'How do I find textbooks for my specific board and class?',
    a: 'Visit Browse Books and select "School Books" as the category, then filter by your Class/Grade (e.g., Class 9), Education Board (Karachi Board, Cambridge O Level, A Level, Federal Board), and Subject.',
  },
  {
    q: 'Is my home address or exact GPS location shown publicly?',
    a: 'Never. Your exact coordinates are used only on our server to calculate approximate distance (e.g., "2.4 km away"). Only your city and selected neighborhood are visible.',
  },
  {
    q: 'What should I do after donating my book to a student?',
    a: 'Open "My Listings" in your dashboard and change the book status to "Donated". This removes it from active browsing results and adds to our community impact counter.',
  },
];

const ContactHelpPage = () => {
  const [openIndex, setOpenIndex] = useState(0);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    toast.success('Thank you! Your message has been received by the BookBridge student team.');
    setContactForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <EditorialPageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
            Support &amp; Guidelines
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#202820] mt-1">
            Contact &amp; Help Center
          </h1>
          <p className="text-sm sm:text-base text-[#737B73] mt-2">
            Answers to common questions, safe book exchange guidelines, and how to reach our
            student volunteer team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: FAQ + Safe Pickup Guide */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#202820] flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#176B45]" />
                Frequently Asked Questions
              </h2>

              <div className="space-y-3">
                {FAQS.map((item, index) => {
                  const isOpen = openIndex === index;
                  return (
                    <div
                      key={item.q}
                      className="bg-white border border-[#E2E6DE] rounded-xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? -1 : index)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                      >
                        <span className="font-medium text-sm sm:text-base text-[#202820]">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#737B73] shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-4 text-sm text-[#737B73] leading-relaxed border-t border-[#F0F2ED] pt-3">
                              {item.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#E8F5EC]/60 border border-[#D7E9D7] rounded-xl p-6 space-y-3">
              <h3 className="font-serif text-xl font-semibold text-[#104D35] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                Safe Pickup Guidelines
              </h3>
              <ul className="space-y-2 text-sm text-[#202820]/90">
                <li>&bull; Arrange pickups in daylight at public spots (libraries, mosques, campus gates, or neighborhood parks).</li>
                <li>&bull; Students under 18 should coordinate pickup with a parent or guardian.</li>
                <li>&bull; Confirm book edition and availability on WhatsApp before traveling.</li>
              </ul>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#E2E6DE] rounded-xl p-6 sm:p-8 shadow-editorial space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#202820]">Send a Message</h2>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#202820] mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#202820] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#202820] mb-1">
                    Topic
                  </label>
                  <input
                    type="text"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm((p) => ({ ...p, subject: e.target.value }))}
                    placeholder="Book drive, school partnership, or help"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#202820] mb-1">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="How can we help?"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E2E6DE] rounded-lg focus:outline-none focus:border-[#176B45]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Send Inquiry
                </button>
              </form>

              <div className="pt-4 border-t border-[#F0F2ED] space-y-2 text-xs text-[#737B73]">
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#176B45]" />
                  support@bookbridge.org
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#176B45]" />
                  Karachi, Pakistan (University Community Service Initiative)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </EditorialPageTransition>
  );
};

export default ContactHelpPage;
