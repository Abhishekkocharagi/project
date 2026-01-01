'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { opportunityAPI, examAPI } from '@/utils/api';
import { toast } from 'react-toastify';
import {
  FaBell,
  FaFileAlt,
  FaTrophy,
  FaSchool,
  FaGraduationCap,
  FaExternalLinkAlt,
  FaFilter
} from 'react-icons/fa';
import { format } from 'date-fns';

export default function OpportunitiesPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [opportunities, setOpportunities] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [filterExam, setFilterExam] = useState('all');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    fetchData();
  }, [isAuthenticated]);

  const fetchData = async () => {
    try {
      const [oppsRes, examsRes] = await Promise.all([
        opportunityAPI.getAllOpportunities(),
        examAPI.getAllExams()
      ]);

      setOpportunities(oppsRes.data.opportunities);
      setExams(examsRes.data.exams);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
      toast.error('Failed to load opportunities');
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'notification':
        return <FaBell className="text-blue-500" />;
      case 'admit_card':
        return <FaFileAlt className="text-green-500" />;
      case 'result':
        return <FaTrophy className="text-yellow-500" />;
      case 'scholarship':
        return <FaSchool className="text-purple-500" />;
      case 'training':
        return <FaGraduationCap className="text-indigo-500" />;
      default:
        return <FaBell className="text-gray-500" />;
    }
  };

  const filteredOpportunities = opportunities.filter(opp => {
    const typeMatch = filterType === 'all' || opp.type === filterType;
    const examMatch = filterExam === 'all' || opp.exam?._id === filterExam;
    return typeMatch && examMatch;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Opportunities & Notifications</h1>
          <p className="text-gray-600">
            Stay updated with exam notifications, admit cards, results, and more
          </p>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <FaFilter className="text-gray-600" />
              <span className="font-medium">Filters:</span>
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Types</option>
              <option value="notification">Notifications</option>
              <option value="admit_card">Admit Cards</option>
              <option value="result">Results</option>
              <option value="scholarship">Scholarships</option>
              <option value="training">Training Programs</option>
            </select>

            <select
              value={filterExam}
              onChange={(e) => setFilterExam(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Exams</option>
              {exams.map(exam => (
                <option key={exam._id} value={exam._id}>
                  {exam.shortCode}
                </option>
              ))}
            </select>

            {(filterType !== 'all' || filterExam !== 'all') && (
              <button
                onClick={() => {
                  setFilterType('all');
                  setFilterExam('all');
                }}
                className="text-primary-600 hover:underline text-sm"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Opportunities List */}
        <div className="space-y-4">
          {filteredOpportunities.map(opp => (
            <div key={opp._id} className={`card hover:shadow-lg transition-shadow ${opp.isPinned ? 'border-2 border-primary-300' : ''}`}>
              <div className="flex items-start gap-4">
                <div className="text-3xl">{getIcon(opp.type)}</div>

                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      {opp.isPinned && (
                        <span className="inline-block px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded mb-2">
                          📌 Pinned
                        </span>
                      )}
                      <h3 className="text-xl font-bold text-gray-900">{opp.title}</h3>
                      
                      <div className="flex items-center gap-3 mt-2">
                        <span className="px-3 py-1 text-sm rounded-full bg-gray-100 text-gray-700 capitalize">
                          {opp.type.replace('_', ' ')}
                        </span>
                        {opp.exam && (
                          <span className="text-primary-600 font-medium">
                            {opp.exam.name}
                          </span>
                        )}
                      </div>
                    </div>

                    {opp.deadline && (
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Deadline</p>
                        <p className="font-bold text-red-600">
                          {format(new Date(opp.deadline), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    )}
                  </div>

                  {opp.description && (
                    <p className="text-gray-700 mt-3">{opp.description}</p>
                  )}

                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-500">
                      Posted on {format(new Date(opp.createdAt), 'MMM dd, yyyy')}
                    </p>
                    
                    {opp.link && (
                      <a
                        href={opp.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary text-sm flex items-center gap-2"
                      >
                        View Details <FaExternalLinkAlt />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredOpportunities.length === 0 && (
            <div className="card text-center py-12">
              <FaBell className="text-6xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No opportunities found</p>
              <p className="text-gray-400 text-sm mt-2">
                Try adjusting your filters or check back later
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}