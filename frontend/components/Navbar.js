'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import {
  FaGraduationCap,
  FaHome,
  FaUsers,
  FaEnvelope,
  FaBell,
  FaUserCircle,
  FaSignOutAlt,
  FaSearch,
  FaCog
} from 'react-icons/fa';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/feed" className="flex items-center gap-2">
            <FaGraduationCap className="text-2xl text-primary-600" />
            <span className="text-xl font-bold text-gray-900">EdLink</span>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search users, posts, groups..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500"
                onClick={() => router.push('/search')}
              />
            </div>
          </div>

          {/* Navigation Icons */}
          <div className="flex items-center gap-6">
            <NavLink href="/feed" icon={<FaHome />} label="Feed" />
            <NavLink href="/groups" icon={<FaUsers />} label="Groups" />
            <NavLink href="/messages" icon={<FaEnvelope />} label="Messages" />
            <NavLink href="/opportunities" icon={<FaBell />} label="Opportunities" />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors"
              >
                {user?.profilePhoto ? (
                  <img
                    src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${user.profilePhoto}`}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <FaUserCircle className="text-2xl text-gray-600" />
                )}
                <span className="hidden lg:block text-sm font-medium text-gray-700">
                  {user?.name}
                </span>
              </button>

              {/* Dropdown Menu */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <p className="font-semibold text-gray-900">{user?.name}</p>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                    <p className="text-xs text-primary-600 mt-1 capitalize">{user?.role}</p>
                  </div>
                  
                  <Link
                    href={`/profile/${user?._id}`}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors"
                  >
                    <FaUserCircle className="text-gray-600" />
                    <span>My Profile</span>
                  </Link>

                  <Link
                    href="/settings"
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors"
                  >
                    <FaCog className="text-gray-600" />
                    <span>Settings</span>
                  </Link>

                  {user?.role === 'admin' && (
                    <Link
                      href="/admin"
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors text-primary-600"
                    >
                      <FaCog className="text-primary-600" />
                      <span className="font-medium">Admin Panel</span>
                    </Link>
                  )}

                  <hr className="my-2" />

                  <button
                    onClick={logout}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors text-red-600 w-full"
                  >
                    <FaSignOutAlt />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, icon, label }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-1 hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors group"
    >
      <span className="text-xl text-gray-600 group-hover:text-primary-600">
        {icon}
      </span>
      <span className="hidden sm:block text-xs text-gray-600 group-hover:text-primary-600">
        {label}
      </span>
    </Link>
  );
}
