// 'use client';

// import { createContext, useContext, useState, useEffect } from 'react';
// import axios from 'axios';
// import { useRouter } from 'next/navigation';
// import { toast } from 'react-toastify';

// const AuthContext = createContext();

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within AuthProvider');
//   }
//   return context;
// };

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [token, setToken] = useState(null);
//   const router = useRouter();

//   const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

//   // Configure axios interceptor to add token to all requests
//   useEffect(() => {
//     const requestInterceptor = axios.interceptors.request.use(
//       (config) => {
//         const storedToken = localStorage.getItem('token');
//         if (storedToken) {
//           config.headers.Authorization = `Bearer ${storedToken}`;
//         }
//         return config;
//       },
//       (error) => {
//         return Promise.reject(error);
//       }
//     );

//     const responseInterceptor = axios.interceptors.response.use(
//       (response) => response,
//       (error) => {
//         // If unauthorized, logout user
//         if (error.response?.status === 401) {
//           localStorage.removeItem('token');
//           localStorage.removeItem('user');
//           setToken(null);
//           setUser(null);
//           router.push('/login');
//           toast.error('Session expired. Please login again.');
//         }
//         return Promise.reject(error);
//       }
//     );

//     // Cleanup interceptors
//     return () => {
//       axios.interceptors.request.eject(requestInterceptor);
//       axios.interceptors.response.eject(responseInterceptor);
//     };
//   }, [router]);

//   // Load user from localStorage on mount
//   useEffect(() => {
//     const storedToken = localStorage.getItem('token');
//     const storedUser = localStorage.getItem('user');

//     if (storedToken && storedUser) {
//       setToken(storedToken);
//       setUser(JSON.parse(storedUser));
//     }
//     setLoading(false);
//   }, []);

//   // Register user
//   const register = async (userData) => {
//     try {
//       const response = await axios.post(`${API_URL}/auth/register`, userData);
      
//       if (response.data.success) {
//         const { token, user } = response.data;
        
//         localStorage.setItem('token', token);
//         localStorage.setItem('user', JSON.stringify(user));
        
//         setToken(token);
//         setUser(user);
        
//         toast.success('Registration successful!');
//         router.push('/feed');
//         return { success: true };
//       }
//     } catch (error) {
//       const message = error.response?.data?.message || 'Registration failed';
//       toast.error(message);
//       return { success: false, message };
//     }
//   };

//   // Login user
//   const login = async (credentials) => {
//     try {
//       const response = await axios.post(`${API_URL}/auth/login`, credentials);
      
//       if (response.data.success) {
//         const { token, user } = response.data;
        
//         // Store token and user
//         localStorage.setItem('token', token);
//         localStorage.setItem('user', JSON.stringify(user));
        
//         setToken(token);
//         setUser(user);
        
//         toast.success('Login successful!');
//         router.push('/feed');
//         return { success: true };
//       }
//     } catch (error) {
//       const message = error.response?.data?.message || 'Login failed';
//       toast.error(message);
//       return { success: false, message };
//     }
//   };

//   // Logout user
//   const logout = () => {
//     localStorage.removeItem('token');
//     localStorage.removeItem('user');
//     setToken(null);
//     setUser(null);
//     toast.info('Logged out successfully');
//     router.push('/login');
//   };

//   // Update user data
//   const updateUser = (updatedUser) => {
//     setUser(updatedUser);
//     localStorage.setItem('user', JSON.stringify(updatedUser));
//   };

//   const value = {
//     user,
//     token,
//     loading,
//     register,
//     login,
//     logout,
//     updateUser,
//     isAuthenticated: !!user,
//   };

//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// };
'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const router = useRouter();

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Error loading user:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // Register user
  const register = async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, userData);
      
      if (response.data.success) {
        const { token, user } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        setToken(token);
        setUser(user);
        
        toast.success('Registration successful!');
        router.push('/feed');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Login user - FIXED VERSION
  const login = async (credentials) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, credentials);
      
      if (response.data.success) {
        const { token, user } = response.data;
        
        // Clear any existing data first
        localStorage.clear();
        
        // Set new data
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        setToken(token);
        setUser(user);
        
        toast.success('Login successful!');
        
        // Small delay to ensure state is set
        setTimeout(() => {
          router.push('/feed');
          // Force reload to ensure all components get new auth state
          window.location.href = '/feed';
        }, 100);
        
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Logout user
  const logout = () => {
    localStorage.clear();
    setToken(null);
    setUser(null);
    toast.info('Logged out successfully');
    router.push('/login');
    // Force reload to clear all state
    setTimeout(() => {
      window.location.href = '/login';
    }, 100);
  };

  // Update user data
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  // Refresh user data from server
  const refreshUser = async () => {
    try {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) return;

      const response = await axios.get(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${storedToken}`
        }
      });

      if (response.data.success) {
        const updatedUser = response.data.user;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
      if (error.response?.status === 401) {
        logout();
      }
    }
  };

  const value = {
    user,
    token,
    loading,
    register,
    login,
    logout,
    updateUser,
    refreshUser,
    isAuthenticated: !!user && !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};