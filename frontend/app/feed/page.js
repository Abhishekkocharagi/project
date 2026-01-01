'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { postAPI, examAPI } from '@/utils/api';
import { FaImage, FaFilePdf, FaHeart, FaComment, FaShare, FaBookmark } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

export default function FeedPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [exams, setExams] = useState([]);
  const [selectedExams, setSelectedExams] = useState([]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchFeed();
      fetchExams();
    }
  }, [isAuthenticated]);

  const fetchFeed = async () => {
    try {
      const response = await postAPI.getFeed({ page: 1, limit: 20 });
      setPosts(response.data.posts);
    } catch (error) {
      console.error('Error fetching feed:', error);
      toast.error('Failed to load feed');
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

  const handleCreatePost = async (e) => {
    e.preventDefault();
    
    if (!newPost.trim()) {
      toast.error('Please write something');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('content', newPost);
      
      if (selectedFile) {
        formData.append('postMedia', selectedFile);
      }
      
      if (selectedExams.length > 0) {
        selectedExams.forEach(examId => {
          formData.append('examTags', examId);
        });
      }

      const response = await postAPI.createPost(formData);
      
      if (response.data.success) {
        setPosts([response.data.post, ...posts]);
        setNewPost('');
        setSelectedFile(null);
        setSelectedExams([]);
        toast.success('Post created successfully!');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error('Failed to create post');
    }
  };

  const handleLikePost = async (postId) => {
    try {
      const response = await postAPI.likePost(postId);
      
      setPosts(posts.map(post => {
        if (post._id === postId) {
          const isLiked = response.data.isLiked;
          return {
            ...post,
            likes: isLiked 
              ? [...post.likes, user._id]
              : post.likes.filter(id => id !== user._id)
          };
        }
        return post;
      }));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Sidebar - User Info */}
          <div className="lg:col-span-1">
            <div className="card sticky top-20">
              <div className="text-center">
                {user?.profilePhoto ? (
                  <img
                    src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${user.profilePhoto}`}
                    alt={user.name}
                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl text-primary-600 font-bold">
                      {user?.name?.charAt(0)}
                    </span>
                  </div>
                )}
                <h3 className="font-bold text-xl">{user?.name}</h3>
                <p className="text-gray-600 text-sm capitalize">{user?.role}</p>
                
                <div className="flex justify-around mt-4 pt-4 border-t">
                  <div>
                    <p className="font-bold text-lg">{user?.followers?.length || 0}</p>
                    <p className="text-gray-600 text-sm">Followers</p>
                  </div>
                  <div>
                    <p className="font-bold text-lg">{user?.following?.length || 0}</p>
                    <p className="text-gray-600 text-sm">Following</p>
                  </div>
                  <div>
                    <p className="font-bold text-lg">{user?.streak?.current || 0}</p>
                    <p className="text-gray-600 text-sm">Streak 🔥</p>
                  </div>
                </div>

                <button
                  onClick={() => router.push(`/profile/${user?._id}`)}
                  className="btn-primary w-full mt-4"
                >
                  View Profile
                </button>
              </div>
            </div>
          </div>

          {/* Main Feed */}
          <div className="lg:col-span-2 space-y-4">
            {/* Create Post */}
            <div className="card">
              <form onSubmit={handleCreatePost}>
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder="Share your thoughts, study updates, or strategies..."
                  className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  rows="4"
                />

                {/* Exam Tags */}
                {exams.length > 0 && (
                  <div className="mt-3">
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Tag Exams (optional)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {exams.slice(0, 5).map(exam => (
                        <button
                          key={exam._id}
                          type="button"
                          onClick={() => {
                            if (selectedExams.includes(exam._id)) {
                              setSelectedExams(selectedExams.filter(id => id !== exam._id));
                            } else {
                              setSelectedExams([...selectedExams, exam._id]);
                            }
                          }}
                          className={`px-3 py-1 rounded-full text-sm ${
                            selectedExams.includes(exam._id)
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          {exam.shortCode}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between mt-4">
                  <div className="flex gap-4">
                    <label className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-primary-600">
                      <FaImage />
                      <span className="text-sm">Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setSelectedFile(e.target.files[0])}
                        className="hidden"
                      />
                    </label>
                    <label className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-primary-600">
                      <FaFilePdf />
                      <span className="text-sm">PDF</span>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => setSelectedFile(e.target.files[0])}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <button type="submit" className="btn-primary">
                    Post
                  </button>
                </div>
                {selectedFile && (
                  <p className="text-sm text-gray-600 mt-2">
                    Selected: {selectedFile.name}
                  </p>
                )}
              </form>
            </div>

            {/* Posts Feed */}
            {posts.map(post => (
              <PostCard
                key={post._id}
                post={post}
                currentUserId={user?._id}
                onLike={handleLikePost}
              />
            ))}

            {posts.length === 0 && (
              <div className="card text-center py-12">
                <p className="text-gray-500 text-lg">No posts yet. Be the first to share!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PostCard({ post, currentUserId, onLike }) {
  const isLiked = post.likes?.includes(currentUserId);
  const router = useRouter();

  return (
    <div className="card">
      {/* Post Header */}
      <div className="flex items-start gap-3">
        <div 
          className="cursor-pointer"
          onClick={() => router.push(`/profile/${post.author._id}`)}
        >
          {post.author.profilePhoto ? (
            <img
              src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${post.author.profilePhoto}`}
              alt={post.author.name}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
              <span className="text-lg text-primary-600 font-bold">
                {post.author.name.charAt(0)}
              </span>
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 
              className="font-semibold hover:underline cursor-pointer"
              onClick={() => router.push(`/profile/${post.author._id}`)}
            >
              {post.author.name}
            </h4>
            {post.author.isVerified && (
              <span className="text-blue-500">✓</span>
            )}
            <span className="text-gray-500 text-sm capitalize">• {post.author.role}</span>
          </div>
          <p className="text-gray-500 text-sm">
            {format(new Date(post.createdAt), 'MMM d, yyyy • h:mm a')}
          </p>
        </div>
      </div>

      {/* Post Content */}
      <div className="mt-4">
        <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>

        {/* Exam Tags */}
        {post.examTags && post.examTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {post.examTags.map(exam => (
              <span key={exam._id} className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm">
                #{exam.shortCode}
              </span>
            ))}
          </div>
        )}

        {/* Media */}
        {post.mediaUrl && (
          <div className="mt-4">
            {post.mediaType === 'image' ? (
              <img
                src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${post.mediaUrl}`}
                alt="Post media"
                className="rounded-lg max-h-96 object-cover w-full"
              />
            ) : (
              <a
                href={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${post.mediaUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary-600 hover:underline"
              >
                <FaFilePdf /> View PDF
              </a>
            )}
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="flex items-center gap-6 mt-4 pt-4 border-t">
        <button
          onClick={() => onLike(post._id)}
          className={`flex items-center gap-2 ${
            isLiked ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
          }`}
        >
          <FaHeart className={isLiked ? 'fill-current' : ''} />
          <span>{post.likes?.length || 0}</span>
        </button>
        <button className="flex items-center gap-2 text-gray-600 hover:text-primary-600">
          <FaComment />
          <span>{post.comments?.length || 0}</span>
        </button>
        <button className="flex items-center gap-2 text-gray-600 hover:text-primary-600">
          <FaShare />
        </button>
        <button className="flex items-center gap-2 text-gray-600 hover:text-primary-600 ml-auto">
          <FaBookmark />
        </button>
      </div>
    </div>
  );
}