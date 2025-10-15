import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, BookOpen, Clock, BarChart3, Bell, 
  Plus, MessageCircle, FileText, Star, Calendar, 
  TrendingUp, Award, Activity, Settings, LogOut, Mail,
  Bookmark, CheckCircle, AlertCircle, User, Home, ClipboardList,
  ChevronDown, Search, Filter, X, Upload, Download, Edit, Trash2, Check, X as XIcon
} from 'lucide-react';
import { Card, Button, Input, Textarea, Select, Modal, Toast } from '../components/ui/PremiumComponents';
import { 
  getUsers, 
  getCourses, 
  getClasses, 
  getCurrentUser, 
  updateCurrentUser,
  createContent,
  getContent,
  updateContent,
  deleteContent,
  createCourse,
  getTeacherAssignments,
  assignTeacherToSubject
} from '../services/api';
import { format } from 'date-fns';

const NewTeacherDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNewAssignmentModal, setShowNewAssignmentModal] = useState(false);
  const [showNewAnnouncementModal, setShowNewAnnouncementModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showContentModal, setShowContentModal] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  
  // Teacher data state
  const [teacherData, setTeacherData] = useState({
    id: '',
    username: '',
    name: '',
    email: '',
    role: 'teacher',
    subjects: [],
    classes: [],
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
  });
  
  // Dashboard data states
  const [stats, setStats] = useState({
    studentCount: 0,
    courseCount: 0,
    classCount: 0,
    pendingAssignments: 0,
    averageScores: { overall: 0 },
    attendanceRate: 0,
    upcomingEvents: [],
    recentActivity: []
  });
  
  // Data collections
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [attendance, setAttendance] = useState({});
  
  // Form states
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    classId: '',
    subject: '',
    totalMarks: 100,
    attachment: null
  });
  
  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    content: '',
    target: 'all', // 'all', 'class', 'course'
    targetId: ''
  });
  
  const [attendanceForm, setAttendanceForm] = useState({
    classId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    records: []
  });
  
  const [contentForm, setContentForm] = useState({
    title: '',
    description: '',
    type: 'document', // 'document', 'video', 'link', 'assignment'
    file: null,
    url: '',
    classId: '',
    subject: ''
  });
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    class: '',
    subject: '',
    status: '',
    dateRange: ''
  });
  
  // Pagination states
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0
  });
  
  // Fetch data on component mount
  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        setIsLoading(true);
        await Promise.all([
          fetchTeacherData(),
          fetchClasses(),
          fetchStudents(),
          fetchCourses(),
          fetchAssignments(),
          fetchAnnouncements(),
          fetchAttendance()
        ]);
        setError('');
      } catch (err) {
        console.error('Error initializing dashboard:', err);
        setError('Failed to load dashboard data. Please try refreshing the page.');
        showToast('Failed to load dashboard data', 'error');
      } finally {
        setIsLoading(false);
      }
    };
    
    initializeDashboard();
  }, []);
  
  // Update stats when data changes
  useEffect(() => {
    if (classes.length > 0 || students.length > 0 || courses.length > 0) {
      updateDashboardStats();
    }
  }, [classes, students, courses, assignments]);
  
  // Toast notification helper
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 5000);
  };

  // Data fetching functions
  const fetchTeacherData = async () => {
    try {
      const user = await getCurrentUser();
      setTeacherData(prev => ({
        ...prev,
        ...user,
        lastLogin: new Date().toISOString()
      }));
      return user;
    } catch (error) {
      console.error('Error fetching teacher data:', error);
      throw error;
    }
  };

  const fetchClasses = async () => {
    try {
      const classList = await getClasses();
      // Filter classes where teacher is class teacher or subject teacher
      const teacherClasses = classList.filter(cls => 
        cls.teacherId === teacherData.id || 
        (Array.isArray(cls.teachers) && cls.teachers.includes(teacherData.id))
      );
      setClasses(teacherClasses);
      return teacherClasses;
    } catch (error) {
      console.error('Error fetching classes:', error);
      throw error;
    }
  };

  const fetchStudents = async () => {
    try {
      const studentList = await getUsers({ role: 'student' });
      setStudents(studentList);
      return studentList;
    } catch (error) {
      console.error('Error fetching students:', error);
      throw error;
    }
  };

  const fetchCourses = async () => {
    try {
      const courseList = await getCourses();
      // Filter courses taught by this teacher
      const teacherCourses = courseList.filter(course => 
        course.teacherId === teacherData.id || 
        (Array.isArray(course.teachers) && course.teachers.includes(teacherData.id))
      );
      setCourses(teacherCourses);
      return teacherCourses;
    } catch (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }
  };

  const fetchAssignments = async () => {
    try {
      // This would be replaced with actual API call to get assignments
      // const assignments = await getTeacherAssignments(teacherData.id);
      const mockAssignments = []; // Replace with actual data
      setAssignments(mockAssignments);
      return mockAssignments;
    } catch (error) {
      console.error('Error fetching assignments:', error);
      throw error;
    }
  };

  const fetchAnnouncements = async () => {
    try {
      // This would be replaced with actual API call
      const mockAnnouncements = [];
      setAnnouncements(mockAnnouncements);
      return mockAnnouncements;
    } catch (error) {
      console.error('Error fetching announcements:', error);
      throw error;
    }
  };

  const fetchAttendance = async () => {
    try {
      // This would be replaced with actual API call
      const mockAttendance = {};
      setAttendance(mockAttendance);
      return mockAttendance;
    } catch (error) {
      console.error('Error fetching attendance:', error);
      throw error;
    }
  };

  const updateDashboardStats = () => {
    // Calculate statistics based on current data
    const studentCount = students.length;
    const courseCount = courses.length;
    const classCount = classes.length;
    
    // Count pending assignments (not yet graded)
    const pendingAssignments = assignments.filter(a => !a.graded).length;
    
    // Calculate average scores (placeholder logic)
    const averageScores = { overall: 0 };
    if (assignments.length > 0) {
      const totalScores = assignments.reduce((sum, a) => sum + (a.score || 0), 0);
      averageScores.overall = Math.round((totalScores / assignments.length) * 10) / 10;
    }
    
    // Calculate attendance rate (placeholder logic)
    let attendanceRate = 0;
    if (Object.keys(attendance).length > 0) {
      const records = Object.values(attendance).flat();
      if (records.length > 0) {
        const presentCount = records.filter(r => r.status === 'present').length;
        attendanceRate = Math.round((presentCount / records.length) * 100);
      }
    }
    
    // Get upcoming events (next 7 days)
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    
    const upcomingEvents = [
      // This would be replaced with actual events from your data
      {
        id: 1,
        title: 'Staff Meeting',
        date: new Date(today.getTime() + 86400000 * 2).toISOString(),
        type: 'meeting'
      },
      {
        id: 2,
        title: 'Science Fair',
        date: new Date(today.getTime() + 86400000 * 5).toISOString(),
        type: 'event'
      }
    ];
    
    // Get recent activity (placeholder)
    const recentActivity = [
      {
        id: 1,
        type: 'assignment_submitted',
        title: 'Math Homework #5',
        student: 'John Doe',
        date: new Date(today.getTime() - 3600000).toISOString()
      },
      {
        id: 2,
        type: 'announcement',
        title: 'School Closed Tomorrow',
        date: new Date(today.getTime() - 7200000).toISOString()
      }
    ];
    
    setStats({
      studentCount,
      courseCount,
      classCount,
      pendingAssignments,
      averageScores,
      attendanceRate,
      upcomingEvents,
      recentActivity
    });
  };

  // Form handlers
  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      // Here you would call your API to create the assignment
      // await createAssignment(assignmentForm);
      showToast('Assignment created successfully!');
      setShowNewAssignmentModal(false);
      // Refresh assignments
      await fetchAssignments();
    } catch (error) {
      console.error('Error creating assignment:', error);
      showToast('Failed to create assignment', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnnouncementSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      // Here you would call your API to create the announcement
      // await createAnnouncement(announcementForm);
      showToast('Announcement posted successfully!');
      setShowNewAnnouncementModal(false);
      // Refresh announcements
      await fetchAnnouncements();
    } catch (error) {
      console.error('Error creating announcement:', error);
      showToast('Failed to post announcement', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      // Here you would call your API to save attendance
      // await saveAttendance(attendanceForm);
      showToast('Attendance saved successfully!');
      setShowAttendanceModal(false);
      // Refresh attendance data
      await fetchAttendance();
    } catch (error) {
      console.error('Error saving attendance:', error);
      showToast('Failed to save attendance', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContentSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      // Here you would call your API to upload/save content
      // await createContent(contentForm);
      showToast('Content uploaded successfully!');
      setShowContentModal(false);
      // Refresh content list
      // await fetchContent();
    } catch (error) {
      console.error('Error uploading content:', error);
      showToast('Failed to upload content', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Utility functions
  const formatDate = (dateString) => {
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  const formatTime = (dateString) => {
    return format(new Date(dateString), 'h:mm a');
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/login');
  };

  // Navigation items
  const navigation = [
    { name: 'Dashboard', href: '#', icon: Home, current: activeTab === 'dashboard' },
    { name: 'Classes', href: '#classes', icon: BookOpen, current: activeTab === 'classes' },
    { name: 'Assignments', href: '#assignments', icon: ClipboardList, current: activeTab === 'assignments' },
    { name: 'Grades', href: '#grades', icon: Award, current: activeTab === 'grades' },
    { name: 'Attendance', href: '#attendance', icon: CheckCircle, current: activeTab === 'attendance' },
    { name: 'Messages', href: '#messages', icon: Mail, current: activeTab === 'messages' },
    { name: 'Content', href: '#content', icon: Bookmark, current: activeTab === 'content' },
  ];

  // Filter classes based on search and filters
  const filteredClasses = useMemo(() => {
    return classes.filter(cls => {
      const matchesSearch = cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cls.subject?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesClassFilter = !filters.class || cls.id === filters.class;
      const matchesSubjectFilter = !filters.subject || cls.subject === filters.subject;
      
      return matchesSearch && matchesClassFilter && matchesSubjectFilter;
    });
  }, [classes, searchTerm, filters]);

  // Initialize teacher data
  useEffect(() => {
    const loadUserData = () => {
      try {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        
        if (!currentUser || !currentUser.id) {
          throw new Error('No valid user session found');
        }

        setTeacherData({
          username: currentUser.username || 'Teacher',
          name: currentUser.name || 'Teacher',
          id: currentUser.id,
          email: currentUser.email || '',
          subjects: Array.isArray(currentUser.subjects) ? currentUser.subjects : [],
          classes: Array.isArray(currentUser.classes) ? currentUser.classes : []
        });

      } catch (err) {
        console.error('Error loading user data:', err);
        setError('Failed to load user data. Please log in again.');
        navigate('/login');
      }
    };

    loadUserData();
  }, [navigate]);

  // Load dashboard data
  useEffect(() => {
    if (!teacherData.id) return;

    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        // Fetch all data in parallel
        const [classesResponse, studentsResponse, coursesResponse] = await Promise.allSettled([
          getClasses(),
          getUsers({ role: 'Student' }),
          getCourses()
        ]);

        // Process responses
        const classes = classesResponse.status === 'fulfilled' ? classesResponse.value : [];
        const students = studentsResponse.status === 'fulfilled' ? studentsResponse.value : [];
        const courses = coursesResponse.status === 'fulfilled' ? coursesResponse.value : [];

        // Calculate statistics
        const teacherCourses = courses.filter(course => 
          course.teacherId === teacherData.id || 
          (Array.isArray(course.teachers) && course.teachers.includes(teacherData.id))
        );

        const teacherClasses = classes.filter(cls => 
          cls.teacherId === teacherData.id || 
          (Array.isArray(cls.teachers) && cls.teachers.includes(teacherData.id))
        );

        setStats({
          studentCount: students.length,
          courseCount: teacherCourses.length,
          myCourses: teacherCourses.slice(0, 3), // Show only first 3 courses
          pendingAssignments: 5, // Placeholder - replace with actual data
          averageScores: { overall: 85 }, // Placeholder
          attendanceRate: 92 // Placeholder
        });

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [teacherData.id]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-lg shadow-md">
          <div className="text-red-500 text-center mb-4">
            <AlertCircle className="w-12 h-12 mx-auto" />
          </div>
          <h2 className="text-xl font-bold text-center text-gray-800 mb-2">Something went wrong</h2>
          <p className="text-gray-600 text-center mb-6">{error}</p>
          <div className="flex flex-col space-y-3">
            <Button 
              onClick={() => window.location.reload()}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white"
            >
              Try Again
            </Button>
            <Button 
              onClick={handleLogout}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800"
            >
              Back to Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Main dashboard layout
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-gray-900">EduAI Teacher Portal</h1>
          </div>
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100">
              <Bell className="h-5 w-5" />
            </button>
            <div className="relative">
              <button className="flex items-center space-x-2 focus:outline-none">
                <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                  {teacherData.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden md:inline-block text-sm font-medium text-gray-700">
                  {teacherData.name}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Welcome back, {teacherData.name}!</h2>
          <p className="text-gray-600">Here's what's happening with your classes today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Students Card */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Students</p>
                <p className="text-3xl font-bold text-gray-900">{stats.studentCount}</p>
              </div>
              <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                <Users className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span>12% from last month</span>
            </div>
          </Card>

          {/* Courses Card */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">My Courses</p>
                <p className="text-3xl font-bold text-gray-900">{stats.courseCount}</p>
              </div>
              <div className="p-3 rounded-full bg-green-100 text-green-600">
                <BookOpen className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600">
              <CheckCircle className="h-4 w-4 mr-1" />
              <span>Active</span>
            </div>
          </Card>

          {/* Assignments Card */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Pending Grading</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pendingAssignments}</p>
              </div>
              <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
                <ClipboardList className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4">
              <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-500" 
                  style={{ width: `${Math.min(100, (stats.pendingAssignments / 10) * 100)}%` }}
                ></div>
              </div>
            </div>
          </Card>

          {/* Attendance Card */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Average Attendance</p>
                <p className="text-3xl font-bold text-gray-900">{stats.attendanceRate}%</p>
              </div>
              <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                <User className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="h-4 w-4 mr-1" />
                <span>This month</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* My Classes */}
            <Card>
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">My Classes</h3>
              </div>
              <div className="p-6">
                {teacherData.classes.length > 0 ? (
                  <div className="space-y-4">
                    {teacherData.classes.map((cls, index) => (
                      <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
                            <BookOpen className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{cls.name || `Class ${index + 1}`}</h4>
                            <p className="text-sm text-gray-500">{cls.students?.length || 0} students</p>
                          </div>
                        </div>
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          View Class
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No classes assigned</h3>
                    <p className="mt-1 text-sm text-gray-500">You don't have any classes assigned yet.</p>
                    <div className="mt-6">
                      <Button>
                        <Plus className="-ml-1 mr-2 h-5 w-5" />
                        New Class
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Recent Announcements */}
            <Card>
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">Recent Announcements</h3>
                <Button size="sm" variant="outline">
                  <Plus className="-ml-1 mr-2 h-4 w-4" />
                  New Announcement
                </Button>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {[1, 2].map((item) => (
                    <div key={item} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                            <span className="text-gray-500">A</span>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">
                            {item === 1 ? 'Upcoming Parent-Teacher Meeting' : 'New Assignment Posted'}
                          </p>
                          <p className="text-sm text-gray-500">
                            {item === 1 
                              ? 'The next parent-teacher meeting is scheduled for October 15th.' 
                              : 'A new assignment has been posted for Mathematics class.'}
                          </p>
                          <div className="mt-2 flex items-center text-xs text-gray-500">
                            <Clock className="h-3.5 w-3.5 mr-1" />
                            <span>{item === 1 ? '2 days ago' : '1 week ago'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="flex-col h-24">
                    <FileText className="h-6 w-6 mb-2 text-blue-600" />
                    <span>Create Assignment</span>
                  </Button>
                  <Button variant="outline" className="flex-col h-24">
                    <ClipboardList className="h-6 w-6 mb-2 text-green-600" />
                    <span>Take Attendance</span>
                  </Button>
                  <Button variant="outline" className="flex-col h-24">
                    <MessageCircle className="h-6 w-6 mb-2 text-purple-600" />
                    <span>Send Message</span>
                  </Button>
                  <Button variant="outline" className="flex-col h-24">
                    <Bookmark className="h-6 w-6 mb-2 text-yellow-600" />
                    <span>Add Resource</span>
                  </Button>
                </div>
              </div>
            </Card>

            {/* Upcoming Events */}
            <Card>
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Upcoming Events</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="flex items-start">
                      <div className="flex-shrink-0 mr-4">
                        <div className="flex flex-col items-center justify-center w-12 h-12 rounded-md bg-blue-50 text-blue-700">
                          <span className="text-xs font-medium">OCT</span>
                          <span className="text-lg font-bold">{item * 5}</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {item === 1 ? 'Staff Meeting' : item === 2 ? 'Exam Week' : 'Holiday'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {item === 1 ? '10:00 AM - 11:30 AM' : item === 2 ? 'All day' : 'All day'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Button variant="ghost" className="w-full text-blue-600 hover:bg-blue-50">
                    View All Events
                  </Button>
                </div>
              </div>
            </Card>

            {/* Quick Links */}
            <Card>
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Quick Links</h3>
              </div>
              <div className="p-4">
                <nav className="space-y-1">
                  {[
                    { name: 'Gradebook', icon: <BarChart3 className="h-5 w-5 text-gray-400" /> },
                    { name: 'Lesson Plans', icon: <BookOpen className="h-5 w-5 text-gray-400" /> },
                    { name: 'Messages', icon: <Mail className="h-5 w-5 text-gray-400" /> },
                    { name: 'Settings', icon: <Settings className="h-5 w-5 text-gray-400" /> },
                  ].map((item) => (
                    <a
                      key={item.name}
                      href="#"
                      className="group flex items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900"
                    >
                      <span className="mr-3">{item.icon}</span>
                      <span>{item.name}</span>
                    </a>
                  ))}
                </nav>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} EduAI Teacher Portal. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">Help</span>
                <span>Help Center</span>
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">Privacy</span>
                <span>Privacy Policy</span>
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500">
                <span className="sr-only">Terms</span>
                <span>Terms of Service</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default NewTeacherDashboard;
