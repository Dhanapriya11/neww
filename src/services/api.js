const API_BASE_URL = 'http://localhost:5001/api';

// Generate mock class data
const generateMockClasses = (teachers) => {
  console.log('Generating mock class data with teachers:', teachers);
  
  // Ensure we have at least one teacher
  const teacherList = teachers && teachers.length > 0 
    ? teachers 
    : [{
        id: 'default-teacher-1',
        name: 'Default Teacher',
        email: 'teacher@example.com',
        role: 'teacher'
      }];
  
  const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'];
  const classNames = ['10-A', '9-B', '8-C', '7-D', '6-E'];
  
  return classNames.map((name, index) => {
    const teacherIndex = index % teachers.length;
    return {
      id: `class-${index + 1}`,
      name: name,
      capacity: 30,
      classTeacher: teachers[teacherIndex],
      subjectTeachers: subjects.reduce((acc, subject, subIndex) => {
        const subjectTeacherIndex = (teacherIndex + subIndex) % teachers.length;
        return {
          ...acc,
          [subject]: teachers[subjectTeacherIndex]?.id || null
        };
      }, {})
    };
  });
};

// Class API functions
export const getClasses = async (teachers = []) => {
  // If we're in development mode, use mock data immediately
  if (process.env.NODE_ENV === 'development') {
    console.log('Development mode: Using mock class data');
    return generateMockClasses(teachers);
  }

  // In production, try to fetch from the API first
  try {
    const response = await fetch(`${API_BASE_URL}/classes`, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Successfully fetched classes from API');
    return data;
  } catch (error) {
    console.warn('Using mock class data due to API error:', error.message);
    return generateMockClasses(teachers);
  }
};

export const createClass = async (classData) => {
  // In development or if API is not available, use mock data
  if (process.env.NODE_ENV === 'development' || !navigator.onLine) {
    console.log('Development/Offline mode: Using mock class creation');
    return new Promise((resolve) => {
      // Simulate API delay
      setTimeout(() => {
        const mockClass = {
          ...classData,
          _id: `class-${Date.now()}`,
          className: classData.className || 'New Class',
          capacity: classData.capacity || 30,
          classTeacher: classData.classTeacher || '',
          subjectTeachers: classData.subjectTeachers || {},
          status: 'active',
          createdAt: new Date().toISOString(),
          __v: 0
        };
        console.log('Created mock class:', mockClass);
        resolve(mockClass);
      }, 500); // Simulate network delay
    });
  }

  // In production, try to call the real API
  try {
    const response = await fetch(`${API_BASE_URL}/classes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(classData),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.warn('Using mock response for createClass due to error:', error.message);
    return {
      ...classData,
      id: `class-${Date.now()}`,
      students: []
    };
  }
};


// User API functions
export const getUsers = async () => {
  console.log('Fetching users from API');
  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Get users API response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Get users API error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    const data = await response.json();
    console.log('Get users API response data:', data);
    return data;
  } catch (error) {
    console.error('Error fetching users:', error);
    // Return mock data if the API is not available
    console.warn('Using mock user data due to API error');
    return [
      { id: 1, username: 'admin', role: 'Admin', email: 'admin@example.com' },
      { id: 2, username: 'teacher1', role: 'Teacher', email: 'teacher1@example.com' },
      { id: 3, username: 'student1', role: 'Student', email: 'student1@example.com' },
    ];
  }
};

export const createUser = async (userData) => {
  console.log('Create user API call with data:', userData);
  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    console.log('Create user API response status:', response.status);
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Create user API error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    const data = await response.json();
    console.log('Create user API response data:', data);
    return data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

export const updateUser = async (userId, userData) => {
  console.log('Update user API call with data:', { userId, userData });
  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    console.log('Update user API response status:', response.status);
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Update user API error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    const data = await response.json();
    console.log('Update user API response data:', data);
    return data;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

export const deleteUser = async (userId) => {
  console.log('Delete user API call for user ID:', userId);
  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'DELETE',
    });
    
    console.log('Delete user API response status:', response.status);
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Delete user API error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    const data = await response.json();
    console.log('Delete user API response data:', data);
    return data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

// Login API function
export const loginUser = async (credentials) => {
  console.log('Login API call with credentials:', credentials);
  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    
    console.log('Login API response status:', response.status);
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Login API error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    const data = await response.json();
    console.log('Login API response data:', data);
    return data;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};
// Course API functions
export const getCourses = async () => {
  const url = `${API_BASE_URL}/courses`;
  console.log('Fetching courses from:', url);
  
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Courses API response status:', response.status);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Courses API response data:', data);
    return data;
  } catch (error) {
    console.error('Error fetching courses:', error);
    // Return mock data if the API is not available
    console.warn('Using mock course data due to API error');
    return [
      { id: 1, name: 'Mathematics 101', description: 'Introduction to Mathematics', teacher: 'John Doe' },
      { id: 2, name: 'Physics 201', description: 'Advanced Physics', teacher: 'Jane Smith' },
      { id: 3, name: 'Chemistry 101', description: 'Basic Chemistry', teacher: 'Robert Johnson' },
    ];
  }
};

export const createCourse = async (formData, onUploadProgress) => {
  try {
    const response = await fetch(`${API_BASE_URL}/courses`, {
      method: 'POST',
      body: formData, // Don't set Content-Type header, let the browser set it with the correct boundary
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error creating course:', error);
    throw error;
  }
};

// User Profile API functions
export const getCurrentUser = async () => {
  try {
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
      throw new Error('No user data found');
    }
    
    // Parse the user data from localStorage
    const user = JSON.parse(userData);
    
    // If you need to fetch fresh data, use the ID to get user details
    // For now, we'll return the stored user data
    return user;
  } catch (error) {
    console.error('Error fetching current user:', error);
    throw error;
  }
};

export const updateCurrentUser = async (userData) => {
  try {
    // In a real app, you would send this to your backend
    // For now, we'll update the user data in localStorage
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const updatedUser = { ...currentUser, ...userData };
    
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    
    return updatedUser;
  } catch (error) {
    console.error('Error updating current user:', error);
    throw error;
  }
};

// Content API functions
export const getContent = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/content`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch content');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching content:', error);
    throw error;
  }
};

export const createContent = async (contentData) => {
  try {
    const formData = new FormData();
    
    // Append all content data to formData
    Object.keys(contentData).forEach(key => {
      if (key === 'file' && contentData[key]) {
        formData.append('file', contentData[key]);
      } else if (contentData[key] !== undefined && contentData[key] !== null) {
        formData.append(key, contentData[key]);
      }
    });

    const response = await fetch(`${API_BASE_URL}/content`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create content');
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating content:', error);
    throw error;
  }
};

export const updateContent = async (id, contentData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/content/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(contentData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update content');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating content:', error);
    throw error;
  }
};

export const deleteContent = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/content/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete content');
    }

    return true;
  } catch (error) {
    console.error('Error deleting content:', error);
    throw error;
  }
};
// Teacher Assignment API functions
export const getTeacherAssignments = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/teacher-assignments`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching teacher assignments:', error);
    throw error;
  }
};

export const assignTeacherToSubject = async (teacherId, subjectId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/teacher-assignments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ teacherId, subjectId }),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error assigning teacher:', error);
    throw error;
  }
};

export const deleteTeacherAssignment = async (assignmentId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/teacher-assignments/${assignmentId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error deleting teacher assignment:', error);
    throw error;
  }
};
