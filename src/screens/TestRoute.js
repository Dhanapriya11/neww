import React from 'react';

const TestRoute = () => {
  console.log('=== TestRoute Component Rendered ===');
  console.log('Current URL:', window.location.href);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl w-full">
        <h1 className="text-2xl font-bold text-center mb-6">Test Route - Teacher Dashboard</h1>
        <div className="space-y-4">
          <div className="p-4 bg-green-100 border-l-4 border-green-500">
            <p className="font-semibold">This is a test component to verify routing</p>
            <p>If you can see this, the routing to the teacher dashboard is working.</p>
          </div>
          
          <div className="p-4 bg-blue-50 border-l-4 border-blue-500">
            <h2 className="font-semibold mb-2">Debug Information:</h2>
            <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">
              {JSON.stringify({
                path: window.location.pathname,
                localStorageUser: localStorage.getItem('currentUser'),
                timestamp: new Date().toISOString()
              }, null, 2)}
            </pre>
          </div>
          
          <button 
            onClick={() => window.location.reload()}
            className="w-full mt-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    </div>
  );
};

export default TestRoute;
