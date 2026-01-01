'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { FaGraduationCap, FaUsers, FaChartLine, FaBolt } from 'react-icons/fa';

export default function HomePage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push('/feed');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FaGraduationCap className="text-3xl text-primary-600" />
            <h1 className="text-2xl font-bold text-gray-900">EdLink</h1>
          </div>
          <div className="flex gap-4">
            <Link href="/login" className="btn-secondary">
              Login
            </Link>
            <Link href="/register" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-5xl font-bold text-gray-900 mb-6">
          Your Success Network for<br />
          <span className="text-primary-600">Government Exams</span>
        </h2>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Connect with fellow aspirants, learn from mentors, join study circles, 
          and track your journey to success—all in one place.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/register" className="btn-primary text-lg px-8 py-3">
            Join Free Today
          </Link>
          <Link href="/login" className="btn-secondary text-lg px-8 py-3">
            Sign In
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            icon={<FaUsers className="text-4xl text-primary-600" />}
            title="Build Connections"
            description="Connect with aspirants preparing for the same exams. Share strategies and motivate each other."
          />
          <FeatureCard
            icon={<FaGraduationCap className="text-4xl text-primary-600" />}
            title="Learn from Mentors"
            description="Get guidance from verified mentors and successful candidates who've been there."
          />
          <FeatureCard
            icon={<FaBolt className="text-4xl text-primary-600" />}
            title="Join Study Circles"
            description="Form or join exam-specific groups. Share notes, discuss topics, and prepare together."
          />
          <FeatureCard
            icon={<FaChartLine className="text-4xl text-primary-600" />}
            title="Track Progress"
            description="Maintain study streaks, earn badges, and showcase your preparation journey."
          />
        </div>
      </section>

      {/* Exams Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">Popular Exams</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {['KPSC KAS', 'FDA/SDA', 'PDO', 'PSI', 'Police Constable'].map((exam) => (
              <div key={exam} className="card text-center hover:shadow-lg transition-shadow">
                <p className="font-semibold text-gray-800">{exam}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>&copy; 2024 EdLink. All rights reserved.</p>
          <p className="text-gray-400 mt-2">Empowering Government Exam Aspirants</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="card text-center hover:shadow-lg transition-shadow">
      <div className="flex justify-center mb-4">{icon}</div>
      <h4 className="text-xl font-semibold mb-2">{title}</h4>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
