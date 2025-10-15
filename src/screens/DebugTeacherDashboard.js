import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const DebugTeacherDashboard = () => {
  console.log('=== DebugTeacherDashboard Mounted ===');
  console.log('Current URL:', window.location.href);
  console.log('LocalStorage currentUser:', localStorage.getItem('currentUser'));
  console.log('LocalStorage keys:', Object.keys(localStorage));
  const navigate = useNavigate();
  const [debugInfo, setDebugInfo] = useState({
    isMounted: false,
    currentUser: null,
    error: null,
    loading: true
  });

  useEffect(() => {
    console.log('DebugTeacherDashboard mounted');
    
    try {
      // Try to get current user from localStorage
      const userData = localStorage.getItem('currentUser');
      console.log('Raw user data from localStorage:', userData);
      
      if (!userData) {
        throw new Error('No user data found in localStorage');
      }
      
      const currentUser = JSON.parse(userData);
      console.log('Parsed user data:', currentUser);
      
      // Check if user data is valid
      if (!currentUser) {
        throw new Error('No user data available. Please log in again.');
      }
      
      // Check if user has teacher role or if role is missing
      if (!currentUser.role || currentUser.role !== 'Teacher') {
        console.warn('User role is not set to Teacher:', currentUser);
        // Instead of throwing error, we'll show a warning and continue
        // This is a temporary measure to allow debugging
        // In production, you should redirect to login or show appropriate message
      }
      
      setDebugInfo({
        isMounted: true,
        currentUser,
        error: null,
        loading: false
      });
      
    } catch (error) {
      console.error('Error in DebugTeacherDashboard:', error);
      setDebugInfo(prev => ({
        ...prev,
        error: error.message,
        loading: false
      }));
      
      // Redirect to login if there's an error
      navigate('/login');
    }
    
    return () => {
      console.log('DebugTeacherDashboard unmounted');
    };
  }, [navigate]);

  if (debugInfo.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-700">Loading teacher dashboard...</p>
        </div>
      </div>
    );
  }

  if (debugInfo.error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md w-full">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Dashboard</h2>
          <p className="text-gray-700 mb-4">{debugInfo.error}</p>
          <div className="bg-gray-100 p-4 rounded mb-4">
            <h3 className="font-semibold mb-2">Debug Information:</h3>
            <pre className="text-xs text-gray-600 overflow-auto">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={() => navigate('/login')}
            className="w-full mt-2 bg-gray-200 text-gray-800 py-2 px-4 rounded hover:bg-gray-300 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Teacher Dashboard</h1>
          
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-2">Welcome, {debugInfo.currentUser?.username || 'Teacher'}</h2>
            <p className="text-gray-600">You have successfully accessed the teacher dashboard.</p>
          </div>
          
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
            <h3 className="font-semibold text-blue-800">Debug Information</h3>
            <pre className="text-xs text-gray-700 mt-2 overflow-auto">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </div>
          
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <button className="bg-white border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                View Classes
              </button>
              <button className="bg-white border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                Create Assignment
              </button>
              <button className="bg-white border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                Check Attendance
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugTeacherDashboard;
