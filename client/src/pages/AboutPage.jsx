import { Link } from 'react-router-dom';
import { BookHeart, Globe, GraduationCap, HeartHandshake, ShieldCheck } from 'lucide-react';
import { EditorialPageTransition, RevealSection } from '../components/MotionPrimitives';

const AboutPage = () => {
  return (
    <EditorialPageTransition>
      {/* Editorial Hero */}
      <section className="border-b border-[#E2E6DE] bg-white py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
            University Community Service Project
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#202820] leading-tight">
            Keeping textbooks in students’ hands, not tucked away on dusty shelves.
          </h1>
          <p className="text-base sm:text-lg text-[#737B73] max-w-3xl mx-auto leading-relaxed">
            BookBridge is a non-commercial, community-powered book exchange platform built to connect
            donors who have outgrown their textbooks with students who need them for their next
            academic year — completely free of charge.
          </p>
        </div>
      </section>

      {/* Story + Photography */}
      <RevealSection className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <img
              src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80"
              alt="Library bookshelves"
              className="w-full h-80 object-cover rounded-2xl border border-[#E2E6DE]"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-serif text-3xl font-semibold text-[#202820]">Why We Built BookBridge</h2>
            <p className="text-sm sm:text-base text-[#737B73] leading-relaxed">
              Every year in Karachi and across Pakistan, families spend thousands of rupees on
              Matric (BSEK), Federal Board (FBISE), Cambridge O/A Level, and university textbooks —
              only for those books to sit unused once exams finish.
            </p>
            <p className="text-sm sm:text-base text-[#737B73] leading-relaxed">
              Unlike commercial classifieds, BookBridge has zero pricing, zero bidding, and zero
              fees. Students can filter directly by their Class/Grade, Education Board, Subject, and
              neighborhood so finding the exact book takes seconds.
            </p>
          </div>
        </div>
      </RevealSection>

      {/* Pillars */}
      <RevealSection className="bg-[#E8F5EC]/55 border-y border-[#D7E9D7] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-[#202820] text-center mb-10">
            Our Guiding Principles
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: HeartHandshake,
                title: '100% Free Forever',
                text: 'Books on BookBridge are gifts to the community. Selling or charging fees is strictly prohibited.',
              },
              {
                icon: GraduationCap,
                title: 'Curriculum-First Search',
                text: 'Dedicated filtering for Karachi Board, O/A Level, Federal Board, and every grade from Nursery to Class 12.',
              },
              {
                icon: ShieldCheck,
                title: 'Neighborhood Privacy',
                text: 'Distance matching helps students find nearby books while keeping exact home addresses private.',
              },
              {
                icon: Globe,
                title: 'Sustainable Sharing',
                text: 'Reusing textbooks reduces paper waste and eases financial pressure on families every academic term.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white border border-[#E2E6DE] rounded-xl p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-[#E8F5EC] text-[#176B45] flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#202820]">{item.title}</h3>
                <p className="text-sm text-[#737B73] leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Call to Action */}
      <RevealSection className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-5">
        <BookHeart className="w-10 h-10 text-[#176B45] mx-auto" />
        <h2 className="font-serif text-3xl font-semibold text-[#202820]">
          Have books waiting on your shelf?
        </h2>
        <p className="text-sm sm:text-base text-[#737B73] max-w-xl mx-auto">
          List a book in two minutes or explore what neighbors nearby have shared.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/donate"
            className="px-6 py-3 bg-[#176B45] hover:bg-[#104D35] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Donate a Book
          </Link>
          <Link
            to="/browse"
            className="px-6 py-3 bg-white border border-[#E2E6DE] hover:border-[#176B45] text-[#202820] text-sm font-semibold rounded-lg transition-colors"
          >
            Explore Available Books
          </Link>
        </div>
      </RevealSection>
    </EditorialPageTransition>
  );
};

export default AboutPage;
