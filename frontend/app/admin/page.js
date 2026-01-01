'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { adminAPI, examAPI, opportunityAPI } from '@/utils/api';
import { toast } from 'react-toastify';
import {
  FaUsers,
  FaFileAlt,
  FaLayerGroup,
  FaClipboardList,
  FaCheckCircle,
  FaBan,
  FaTrash,
  FaPlus
} from 'react-icons/fa';

export default function AdminPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [exams, setExams] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (user?.role !== 'admin') {
      toast.error('Admin access required');
      router.push('/feed');
      return;
    }

    fetchAdminData();
  }, [isAuthenticated, user]);

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, postsRes, examsRes, oppsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAllUsers(),
        adminAPI.getAllPosts(),
        examAPI.getAllExams(),
        opportunityAPI.getAllOpportunities()
      ]);

      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users);
      setPosts(postsRes.data.posts);
      setExams(examsRes.data.exams);
      setOpportunities(oppsRes.data.opportunities);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyUser = async (userId) => {
    try {
      await adminAPI.verifyUser(userId);
      toast.success('User verified successfully');
      fetchAdminData();
    } catch (error) {
      toast.error('Failed to verify user');
    }
  };

  const handleBlockUser = async (userId, isBlocked) => {
    try {
      await adminAPI.blockUser(userId, isBlocked);
      toast.success(isBlocked ? 'User blocked' : 'User unblocked');
      fetchAdminData();
    } catch (error) {
      toast.error('Action failed');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      await adminAPI.deleteUser(userId);
      toast.success('User deleted');
      fetchAdminData();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await adminAPI.deletePost(postId);
      toast.success('Post deleted');
      fetchAdminData();
    } catch (error) {
      toast.error('Failed to delete post');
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
        {/* Admin Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">Manage users, content, and platform settings</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="flex border-b overflow-x-auto">
            <TabButton
              active={activeTab === 'dashboard'}
              onClick={() => setActiveTab('dashboard')}
              icon={<FaClipboardList />}
              label="Dashboard"
            />
            <TabButton
              active={activeTab === 'users'}
              onClick={() => setActiveTab('users')}
              icon={<FaUsers />}
              label="Users"
            />
            <TabButton
              active={activeTab === 'posts'}
              onClick={() => setActiveTab('posts')}
              icon={<FaFileAlt />}
              label="Posts"
            />
            <TabButton
              active={activeTab === 'exams'}
              onClick={() => setActiveTab('exams')}
              icon={<FaLayerGroup />}
              label="Exams"
            />
            <TabButton
              active={activeTab === 'opportunities'}
              onClick={() => setActiveTab('opportunities')}
              icon={<FaPlus />}
              label="Opportunities"
            />
          </div>

          <div className="p-6">
            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold mb-4">Platform Statistics</h2>
                
                <div className="grid md:grid-cols-4 gap-6">
                  <StatCard
                    icon={<FaUsers className="text-3xl text-blue-500" />}
                    label="Total Users"
                    value={stats?.totalUsers || 0}
                  />
                  <StatCard
                    icon={<FaFileAlt className="text-3xl text-green-500" />}
                    label="Total Posts"
                    value={stats?.totalPosts || 0}
                  />
                  <StatCard
                    icon={<FaLayerGroup className="text-3xl text-purple-500" />}
                    label="Study Groups"
                    value={stats?.totalGroups || 0}
                  />
                  <StatCard
                    icon={<FaClipboardList className="text-3xl text-orange-500" />}
                    label="Exams Listed"
                    value={stats?.totalExams || 0}
                  />
                </div>

                {/* Users by Role */}
                <div className="card">
                  <h3 className="font-bold text-lg mb-4">Users by Role</h3>
                  <div className="space-y-3">
                    {stats?.usersByRole?.map(role => (
                      <div key={role._id} className="flex items-center justify-between">
                        <span className="capitalize font-medium">{role._id}</span>
                        <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full">
                          {role.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold">Manage Users</h2>
                  <p className="text-gray-600">{users.length} total users</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          User
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map(user => (
                        <tr key={user._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              {user.profilePhoto ? (
                                <img
                                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${user.profilePhoto}`}
                                  alt={user.name}
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                                  <span className="text-primary-600 font-bold">
                                    {user.name.charAt(0)}
                                  </span>
                                </div>
                              )}
                              <div>
                                <p className="font-medium">{user.name}</p>
                                {user.isVerified && (
                                  <span className="text-xs text-blue-500">Verified ✓</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {user.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-3 py-1 text-xs rounded-full bg-gray-100 capitalize">
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-3 py-1 text-xs rounded-full ${
                                user.isBlocked
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-green-100 text-green-700'
                              }`}
                            >
                              {user.isBlocked ? 'Blocked' : 'Active'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex gap-2">
                              {!user.isVerified && user.role !== 'student' && (
                                <button
                                  onClick={() => handleVerifyUser(user._id)}
                                  className="text-blue-600 hover:text-blue-800"
                                  title="Verify User"
                                >
                                  <FaCheckCircle />
                                </button>
                              )}
                              <button
                                onClick={() => handleBlockUser(user._id, !user.isBlocked)}
                                className={user.isBlocked ? 'text-green-600 hover:text-green-800' : 'text-red-600 hover:text-red-800'}
                                title={user.isBlocked ? 'Unblock' : 'Block'}
                              >
                                <FaBan />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user._id)}
                                className="text-red-600 hover:text-red-800"
                                title="Delete User"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Posts Tab */}
            {activeTab === 'posts' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold">Manage Posts</h2>
                  <p className="text-gray-600">{posts.length} total posts</p>
                </div>

                <div className="space-y-4">
                  {posts.map(post => (
                    <div key={post._id} className="card">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <p className="font-semibold">{post.author.name}</p>
                            <span className="text-gray-500 text-sm">•</span>
                            <span className="text-gray-500 text-sm">{post.author.email}</span>
                          </div>
                          <p className="text-gray-800 line-clamp-3">{post.content}</p>
                          <p className="text-gray-500 text-sm mt-2">
                            {new Date(post.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeletePost(post._id)}
                          className="text-red-600 hover:text-red-800 ml-4"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Exams Tab */}
            {activeTab === 'exams' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold">Manage Exams</h2>
                  <button className="btn-primary flex items-center gap-2">
                    <FaPlus /> Add Exam
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {exams.map(exam => (
                    <div key={exam._id} className="card">
                      <h3 className="font-bold text-lg">{exam.name}</h3>
                      <p className="text-primary-600 font-semibold">{exam.shortCode}</p>
                      <p className="text-gray-600 text-sm mt-2 capitalize">{exam.category}</p>
                      <p className="text-gray-500 text-sm mt-1">{exam.conductingBody}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Opportunities Tab */}
            {activeTab === 'opportunities' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold">Manage Opportunities</h2>
                  <button className="btn-primary flex items-center gap-2">
                    <FaPlus /> Add Opportunity
                  </button>
                </div>

                <div className="space-y-4">
                  {opportunities.map(opp => (
                    <div key={opp._id} className="card">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-lg">{opp.title}</h3>
                          <span className="inline-block mt-2 px-3 py-1 text-sm rounded-full bg-primary-100 text-primary-700 capitalize">
                            {opp.type.replace('_', ' ')}
                          </span>
                          {opp.exam && (
                            <p className="text-gray-600 mt-2">Exam: {opp.exam.name}</p>
                          )}
                          {opp.deadline && (
                            <p className="text-red-600 text-sm mt-1">
                              Deadline: {new Date(opp.deadline).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <button className="text-red-600 hover:text-red-800">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
        active
          ? 'text-primary-600 border-b-2 border-primary-600'
          : 'text-gray-600 hover:text-gray-900'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="card">
      <div className="flex items-center gap-4">
        <div>{icon}</div>
        <div>
          <p className="text-3xl font-bold">{value}</p>
          <p className="text-gray-600 text-sm">{label}</p>
        </div>
      </div>
    </div>
  );
}