'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { groupAPI, examAPI } from '@/utils/api';
import { toast } from 'react-toastify';
import { FaUsers, FaPlus, FaSearch } from 'react-icons/fa';

export default function GroupsPage() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [exams, setExams] = useState([]);
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    groupType: 'exam',
    examType: '',
    privacy: 'public'
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    fetchGroups();
    fetchExams();
  }, [isAuthenticated]);

  const fetchGroups = async () => {
    try {
      const response = await groupAPI.getAllGroups();
      setGroups(response.data.groups);
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast.error('Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  const fetchExams = async () => {
    try {
      const response = await examAPI.getAllExams();
      setExams(response.data.exams);
    } catch (error) {
      console.error('Error fetching exams:', error);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    
    try {
      const response = await groupAPI.createGroup(newGroup);
      
      if (response.data.success) {
        toast.success('Group created successfully!');
        setShowCreateModal(false);
        setNewGroup({
          name: '',
          description: '',
          groupType: 'exam',
          examType: '',
          privacy: 'public'
        });
        fetchGroups();
      }
    } catch (error) {
      console.error('Error creating group:', error);
      toast.error('Failed to create group');
    }
  };

  const handleJoinGroup = async (groupId) => {
    try {
      await groupAPI.joinGroup(groupId);
      toast.success('Joined group successfully!');
      fetchGroups();
    } catch (error) {
      console.error('Error joining group:', error);
      toast.error(error.response?.data?.message || 'Failed to join group');
    }
  };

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
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Study Circles & Groups</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <FaPlus /> Create Group
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-xl">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search groups..."
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Groups Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map(group => (
            <div key={group._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center">
                  <FaUsers className="text-2xl text-primary-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{group.name}</h3>
                  <p className="text-gray-600 text-sm capitalize">{group.groupType}</p>
                </div>
              </div>

              <p className="text-gray-700 mt-3 line-clamp-2">{group.description}</p>

              {group.examType && (
                <p className="text-sm text-primary-600 mt-2">
                  📚 {group.examType.name}
                </p>
              )}

              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600">
                  {group.members?.length || 0} members
                </p>
                <button
                  onClick={() => handleJoinGroup(group._id)}
                  className="btn-primary text-sm"
                >
                  Join
                </button>
              </div>
            </div>
          ))}
        </div>

        {groups.length === 0 && (
          <div className="card text-center py-12">
            <FaUsers className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No groups yet. Create the first one!</p>
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Create New Group</h2>

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Group Name *</label>
                <input
                  type="text"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={newGroup.description}
                  onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                  className="input-field resize-none"
                  rows="3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Group Type *</label>
                <select
                  value={newGroup.groupType}
                  onChange={(e) => setNewGroup({ ...newGroup, groupType: e.target.value })}
                  className="input-field"
                >
                  <option value="exam">Exam-based</option>
                  <option value="district">District-based</option>
                  <option value="batch">Batch/Coaching</option>
                  <option value="general">General</option>
                </select>
              </div>

              {newGroup.groupType === 'exam' && (
                <div>
                  <label className="block text-sm font-medium mb-2">Select Exam</label>
                  <select
                    value={newGroup.examType}
                    onChange={(e) => setNewGroup({ ...newGroup, examType: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select exam...</option>
                    {exams.map(exam => (
                      <option key={exam._id} value={exam._id}>
                        {exam.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-primary flex-1">
                  Create Group
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}