'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import { userAPI, postAPI } from '@/utils/api';
import { toast } from 'react-toastify';
import { FaUserPlus, FaUserMinus, FaEdit, FaMapMarkerAlt, FaBriefcase, FaTrophy } from 'react-icons/fa';

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user: currentUser, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  const userId = params.userId;
  const isOwnProfile = currentUser?._id === userId;

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    fetchProfile();
    fetchUserPosts();
  }, [userId, isAuthenticated]);

  const fetchProfile = async () => {
    try {
      const response = await userAPI.getProfile(userId);
      setProfile(response.data.user);
      setStats(response.data.stats);
      
      // Check if following
      if (currentUser && response.data.user.followers) {
        setIsFollowing(response.data.user.followers.includes(currentUser._id));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await postAPI.getUserPosts(userId);
      setPosts(response.data.posts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await userAPI.unfollowUser(userId);
        setIsFollowing(false);
        toast.success('Unfollowed');
      } else {
        await userAPI.followUser(userId);
        setIsFollowing(true);
        toast.success('Following');
      }
      fetchProfile(); // Refresh stats
    } catch (error) {
      console.error('Error following user:', error);
      toast.error('Action failed');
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

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Profile Header */}
        <div className="card mb-6">
          {/* Cover Photo */}
          <div className="h-48 bg-gradient-to-r from-primary-500 to-indigo-500 rounded-t-lg -m-6 mb-0"></div>

          <div className="relative px-6 pb-6">
            {/* Profile Photo */}
            <div className="flex items-end gap-6 -mt-20">
              {profile?.profilePhoto ? (
                <img
                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${profile.profilePhoto}`}
                  alt={profile.name}
                  className="w-32 h-32 rounded-full border-4 border-white object-cover"
                />
              ) : (
                <div className="w-32 h-32 rounded-full border-4 border-white bg-primary-100 flex items-center justify-center">
                  <span className="text-4xl text-primary-600 font-bold">
                    {profile?.name?.charAt(0)}
                  </span>
                </div>
              )}

              <div className="flex-1 mt-24">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-3xl font-bold">{profile?.name}</h1>
                      {profile?.isVerified && (
                        <span className="text-blue-500 text-xl">✓</span>
                      )}
                    </div>
                    <p className="text-gray-600 capitalize">{profile?.role}</p>
                  </div>

                  <div className="flex gap-2">
                    {isOwnProfile ? (
                      <button
                        onClick={() => router.push('/settings')}
                        className="btn-secondary flex items-center gap-2"
                      >
                        <FaEdit /> Edit Profile
                      </button>
                    ) : (
                      <button
                        onClick={handleFollow}
                        className={`${
                          isFollowing ? 'btn-secondary' : 'btn-primary'
                        } flex items-center gap-2`}
                      >
                        {isFollowing ? (
                          <>
                            <FaUserMinus /> Unfollow
                          </>
                        ) : (
                          <>
                            <FaUserPlus /> Follow
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bio */}
            {profile?.bio && (
              <p className="text-gray-700 mt-4">{profile.bio}</p>
            )}

            {/* Location & Details */}
            <div className="flex flex-wrap gap-4 mt-4 text-gray-600">
              {profile?.location?.district && (
                <div className="flex items-center gap-2">
                  <FaMapMarkerAlt />
                  <span>{profile.location.district}, {profile.location.state}</span>
                </div>
              )}
              {profile?.role === 'mentor' && profile?.experience && (
                <div className="flex items-center gap-2">
                  <FaBriefcase />
                  <span>{profile.experience} years experience</span>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex gap-8 mt-6 pt-6 border-t">
              <div>
                <p className="font-bold text-2xl">{stats?.posts || 0}</p>
                <p className="text-gray-600 text-sm">Posts</p>
              </div>
              <div>
                <p className="font-bold text-2xl">{stats?.followers || 0}</p>
                <p className="text-gray-600 text-sm">Followers</p>
              </div>
              <div>
                <p className="font-bold text-2xl">{stats?.following || 0}</p>
                <p className="text-gray-600 text-sm">Following</p>
              </div>
              <div>
                <p className="font-bold text-2xl">{profile?.streak?.current || 0} 🔥</p>
                <p className="text-gray-600 text-sm">Day Streak</p>
              </div>
            </div>
          </div>
        </div>

        {/* Exam Goals & Achievements */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Exam Goals */}
          {profile?.examGoals && profile.examGoals.length > 0 && (
            <div className="card">
              <h3 className="font-bold text-lg mb-4">Exam Goals</h3>
              <div className="space-y-2">
                {profile.examGoals.map(exam => (
                  <div key={exam._id} className="bg-primary-50 px-4 py-2 rounded-lg">
                    <p className="font-semibold text-primary-700">{exam.name}</p>
                    <p className="text-sm text-gray-600">{exam.shortCode}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Achievements */}
          {profile?.achievements && profile.achievements.length > 0 && (
            <div className="card">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <FaTrophy className="text-yellow-500" /> Achievements
              </h3>
              <ul className="space-y-2">
                {profile.achievements.map((achievement, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-primary-600">•</span>
                    <span>{achievement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Posts */}
        <div className="space-y-4">
          <h3 className="font-bold text-xl">Posts</h3>
          {posts.map(post => (
            <div key={post._id} className="card">
              <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
              <p className="text-gray-500 text-sm mt-2">
                {new Date(post.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
          {posts.length === 0 && (
            <div className="card text-center py-12">
              <p className="text-gray-500">No posts yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}