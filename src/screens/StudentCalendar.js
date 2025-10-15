import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, BookOpen, Users, Plus, ChevronLeft, ChevronRight,
  Filter, Search, Bell, MapPin, X, Trash2, Edit, MoreVertical, 
  Check, ChevronDown, ChevronUp, ExternalLink, Download, Upload, Share2
} from 'lucide-react';
import { Card, Button, Badge, Modal, Toast, Tooltip } from '../components/ui/PremiumComponents';
import { useTheme } from '../contexts/PremiumContexts';
import StudentPageWrapper from '../components/StudentPageWrapper';
import { format, isToday, isSameDay, addMonths, subMonths, parseISO, isSameMonth, isSameYear } from 'date-fns';

const StudentCalendar = () => {
  const { theme } = useTheme();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [events, setEvents] = useState([]);
  const [showEventDetails, setShowEventDetails] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    type: 'class',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '09:00',
    duration: 60,
    location: '',
    description: '',
    color: 'blue',
    recurring: false,
    recurringPattern: 'none',
    attachments: []
  });

  // Mock data - in a real app, this would come from an API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setIsLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 800));
        const mockEvents = [
          {
            id: 1,
            title: 'Math Class',
            type: 'class',
            time: '09:00',
            duration: 60,
            location: 'Room 101',
            instructor: 'Dr. Jane Smith',
            color: 'blue',
            date: new Date(2024, 1, 15),
            description: 'Advanced Calculus - Limits and Continuity',
            recurring: false
          },
          {
            id: 2,
            title: 'Science Lab',
            type: 'lab',
            time: '11:00',
            duration: 120,
            location: 'Lab 205',
            instructor: 'Prof. Brown',
            color: 'green',
            date: new Date(2024, 1, 15),
            description: 'Chemistry Lab - Organic Compounds',
            recurring: true,
            recurringPattern: 'weekly'
          },
          {
            id: 3,
            title: 'Assignment Due',
            type: 'assignment',
            time: '23:59',
            duration: 0,
            location: 'Online',
            instructor: 'Dr. Jane Smith',
            color: 'red',
            date: new Date(2024, 1, 15),
            description: 'Submit Math Problem Set #3',
            attachments: ['problem_set_3.pdf']
          },
          {
            id: 4,
            title: 'Study Group',
            type: 'study',
            time: '14:00',
            duration: 90,
            location: 'Library',
            instructor: 'Self',
            color: 'purple',
            date: new Date(2024, 1, 16),
            description: 'Group study for upcoming exams'
          },
          {
            id: 5,
            title: 'Creative Writing Workshop',
            type: 'workshop',
            time: '10:00',
            duration: 90,
            location: 'Room 203',
            instructor: 'Ms. Davis',
            color: 'orange',
            date: new Date(2024, 1, 17),
            description: 'Fiction writing techniques'
          },
          {
            id: 6,
            title: 'Programming Project Review',
            type: 'review',
            time: '15:00',
            duration: 60,
            location: 'Computer Lab',
            instructor: 'Mr. Wilson',
            color: 'indigo',
            date: new Date(2024, 1, 18),
            description: 'Final project code review session'
          }
        ];
        setEvents(mockEvents);
      } catch (err) {
        console.error('Error fetching events:', err);
        setError('Failed to load calendar events. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Color and icon utilities
  const getEventColor = (color, type = 'gradient') => {
    const colors = {
      blue: {
        gradient: 'from-blue-500 to-blue-600',
        bg: 'bg-blue-100 dark:bg-blue-900/30',
        text: 'text-blue-800 dark:text-blue-200',
        border: 'border-blue-200 dark:border-blue-800',
        icon: 'text-blue-500'
      },
      green: {
        gradient: 'from-green-500 to-green-600',
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-800 dark:text-green-200',
        border: 'border-green-200 dark:border-green-800',
        icon: 'text-green-500'
      },
      red: {
        gradient: 'from-red-500 to-red-600',
        bg: 'bg-red-100 dark:bg-red-900/30',
        text: 'text-red-800 dark:text-red-200',
        border: 'border-red-200 dark:border-red-800',
        icon: 'text-red-500'
      },
      purple: {
        gradient: 'from-purple-500 to-purple-600',
        bg: 'bg-purple-100 dark:bg-purple-900/30',
        text: 'text-purple-800 dark:text-purple-200',
        border: 'border-purple-200 dark:border-purple-800',
        icon: 'text-purple-500'
      },
      orange: {
        gradient: 'from-orange-500 to-orange-600',
        bg: 'bg-orange-100 dark:bg-orange-900/30',
        text: 'text-orange-800 dark:text-orange-200',
        border: 'border-orange-200 dark:border-orange-800',
        icon: 'text-orange-500'
      },
      indigo: {
        gradient: 'from-indigo-500 to-indigo-600',
        bg: 'bg-indigo-100 dark:bg-indigo-900/30',
        text: 'text-indigo-800 dark:text-indigo-200',
        border: 'border-indigo-200 dark:border-indigo-800',
        icon: 'text-indigo-500'
      },
      gray: {
        gradient: 'from-gray-500 to-gray-600',
        bg: 'bg-gray-100 dark:bg-gray-800',
        text: 'text-gray-800 dark:text-gray-200',
        border: 'border-gray-200 dark:border-gray-700',
        icon: 'text-gray-500'
      }
    };
    
    const selectedColor = colors[color] || colors.gray;
    return type === 'all' ? selectedColor : selectedColor[type];
  };

  const getEventIcon = (type, size = 'w-4 h-4') => {
    const icons = {
      class: <BookOpen className={`${size} text-current`} />,
      lab: <Users className={`${size} text-current`} />,
      assignment: <Clock className={`${size} text-current`} />,
      study: <BookOpen className={`${size} text-current`} />,
      workshop: <Users className={`${size} text-current`} />,
      review: <Edit className={`${size} text-current`} />,
      default: <Calendar className={`${size} text-current`} />
    };
    return icons[type] || icons.default;
  };

  // Event management functions
  const getEventsForDate = (date) => {
    if (!date) return [];
    return events.filter(event => {
      if (!event || !event.date) return false;
      const eventDate = new Date(event.date);
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const handleDateClick = (date) => {
    if (!date) return;
    setSelectedDate(date);
    const eventsForDate = getEventsForDate(date);
    if (eventsForDate.length === 1) {
      setSelectedEvent(eventsForDate[0]);
      setShowEventDetails(eventsForDate[0].id);
    } else {
      setShowEventDetails(null);
    }
  };

  const handleEventClick = (event, e) => {
    e.stopPropagation();
    setSelectedEvent(event);
    setShowEventDetails(showEventDetails === event.id ? null : event.id);
  };

  const openEventModal = (date = null) => {
    if (date) {
      setFormData({
        ...formData,
        date: format(date, 'yyyy-MM-dd'),
        time: format(new Date(), 'HH:mm')
      });
    }
    setShowEventModal(true);
  };

  const closeEventModal = () => {
    setShowEventModal(false);
    setSelectedEvent(null);
    setFormData({
      title: '',
      type: 'class',
      date: format(new Date(), 'yyyy-MM-dd'),
      time: '09:00',
      duration: 60,
      location: '',
      description: '',
      color: 'blue',
      recurring: false,
      recurringPattern: 'none',
      attachments: []
    });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newEvent = {
      id: selectedEvent ? selectedEvent.id : Date.now(),
      ...formData,
      date: new Date(`${formData.date}T${formData.time}`),
      time: formData.time,
      instructor: formData.instructor || 'Self'
    };

    if (selectedEvent) {
      setEvents(events.map(evt => evt.id === selectedEvent.id ? newEvent : evt));
      Toast.success('Event updated successfully!');
    } else {
      setEvents([...events, newEvent]);
      Toast.success('Event added successfully!');
    }
    closeEventModal();
  };

  const deleteEvent = (id) => {
    setEvents(events.filter(event => event.id !== id));
    if (selectedEvent?.id === id) {
      setSelectedEvent(null);
      setShowEventDetails(null);
    }
    Toast.success('Event deleted successfully!');
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || event.type === filterType;
    return matchesSearch && matchesType;
  });

  const upcomingEvents = [...filteredEvents]
    .filter(event => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const getDaysInMonth = (date) => {
    if (!date) return [];
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  // Date utilities
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const eventTypes = [
    { id: 'all', name: 'All Events', icon: <Calendar className="w-4 h-4" /> },
    { id: 'class', name: 'Classes', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'lab', name: 'Labs', icon: <Users className="w-4 h-4" /> },
    { id: 'assignment', name: 'Assignments', icon: <Clock className="w-4 h-4" /> },
    { id: 'study', name: 'Study', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'workshop', name: 'Workshops', icon: <Users className="w-4 h-4" /> },
    { id: 'review', name: 'Reviews', icon: <Edit className="w-4 h-4" /> }
  ];

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getEventTypeName = (type) => {
    return eventTypes.find(t => t.id === type)?.name || type;
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        when: "beforeChildren"
      }
    },
    exit: { opacity: 0 }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 24
      }
    },
    exit: { opacity: 0, y: -10 }
  };

  const fadeIn = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { duration: 0.3 }
    },
    exit: { 
      opacity: 0,
      transition: { duration: 0.2 }
    }
  };

  const slideIn = {
    hidden: { x: '100%' },
    visible: { 
      x: 0,
      transition: { 
        type: 'spring',
        stiffness: 300,
        damping: 30
      }
    },
    exit: { 
      x: '100%',
      transition: { 
        type: 'spring',
        stiffness: 300,
        damping: 30
      }
    }
  };

  // Event Modal Component
  const EventModal = () => {
    return (
      <Modal
        isOpen={showEventModal}
        onClose={() => setShowEventModal(false)}
        title={selectedEvent ? 'Edit Event' : 'Add New Event'}
        className="sm:max-w-[425px]"
      >
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Event Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter event title"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Date *
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Time *
              </label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Duration (minutes)
              </label>
              <input
                type="number"
                name="duration"
                min="0"
                value={formData.duration}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Event Type
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                {eventTypes.filter(t => t.id !== 'all').map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="e.g., Room 101"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              name="description"
              rows="3"
              value={formData.description}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Add event details..."
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="recurring"
                name="recurring"
                checked={formData.recurring}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
              />
              <label htmlFor="recurring" className="text-sm text-gray-700 dark:text-gray-300">
                Recurring Event
              </label>
            </div>
            
            {formData.recurring && (
              <select
                name="recurringPattern"
                value={formData.recurringPattern}
                onChange={handleInputChange}
                className="px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowEventModal(false)}
              className="px-4 py-2 text-sm"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="px-4 py-2 text-sm"
            >
              {selectedEvent ? 'Update Event' : 'Create Event'}
            </Button>
            </div>
          </form>
        </div>
      </Modal>
    );
  };

  return (
    <StudentPageWrapper>
      <AnimatePresence>
        {showEventModal && <EventModal />}
      </AnimatePresence>
      
      <motion.div
        className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.header className="mb-8" variants={itemVariants}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">
                My Calendar <span className="text-blue-600 dark:text-blue-400">📅</span>
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg">
                {format(selectedDate, 'EEEE, MMMM d, yyyy')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Button 
                variant="outline" 
                onClick={goToToday}
                className="text-sm sm:text-base"
              >
                Today
              </Button>
              <div className="flex items-center border rounded-md overflow-hidden">
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => navigateMonth(-1)}
                  className="h-9 w-9 rounded-none border-r"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="px-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </span>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => navigateMonth(1)}
                  className="h-9 w-9 rounded-none border-l"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <Button 
                variant="primary" 
                className="flex items-center gap-2 text-sm sm:text-base"
                onClick={() => openEventModal()}
              >
                <Plus className="w-4 h-4" />
                Add Event
              </Button>
            </div>
          </div>
          
          {/* Search and Filters */}
          <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              {eventTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setFilterType(type.id)}
                  className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    filterType === type.id
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-100'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  <span className="mr-1.5">{type.icon}</span>
                  {type.name}
                </button>
              ))}
            </div>
          </div>
        </motion.header>

        <div className="min-h-[60vh]">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : error ? (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-center">
              <p className="text-red-600 dark:text-red-400">{error}</p>
              <Button 
                variant="outline" 
                onClick={() => window.location.reload()} 
                className="mt-2"
              >
                Retry
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Calendar */}
              <motion.section className="lg:col-span-2 space-y-6" variants={itemVariants}>
              <Card className="overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                  <div className="grid grid-cols-7 text-center text-sm font-medium text-gray-500 dark:text-gray-400">
                    {dayNames.map(day => (
                      <div key={day} className="py-2">
                        {day}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="p-2">
                  <div className="grid grid-cols-7 gap-1">

                    {getDaysInMonth(currentDate).map((day, index) => {
                      if (!day) {
                        return <div key={index} className="h-20"></div>;
                      }
                      
                      const dayEvents = getEventsForDate(day);
                      const isToday = isToday(day);
                      const isSelected = isSameDay(day, selectedDate);
                      const hasEvents = dayEvents.length > 0;
                      
                      return (
                        <motion.div
                          key={day.toISOString()}
                          className={`
                            min-h-24 p-1.5 border rounded-lg transition-all duration-200 flex flex-col
                            ${isToday ? 'border-blue-300 dark:border-blue-700' : 'border-gray-200 dark:border-gray-700'}
                            ${isSelected 
                              ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                              : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                            }
                            ${!hasEvents ? 'opacity-70' : ''}
                          `}
                          onClick={() => handleDateClick(day)}
                          whileHover={{ scale: 1.02 }}
                          variants={fadeIn}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className={`
                              inline-flex items-center justify-center w-6 h-6 rounded-full text-sm font-medium
                              ${isToday ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-300'}
                              ${isSelected && !isToday ? 'text-blue-700 dark:text-blue-300' : ''}
                            `}>
                              {day.getDate()}
                            </span>
                            {hasEvents && (
                              <span className="text-xs px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200">
                                {dayEvents.length}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex-1 space-y-1 overflow-hidden">
                            {dayEvents.slice(0, 2).map(event => {
                              const colorClass = getEventColor(event.color, 'all');
                              return (
                                <motion.div
                                  key={event.id}
                                  className={`
                                    text-xs px-2 py-1 rounded truncate cursor-pointer
                                    ${colorClass.bg} ${colorClass.text} ${colorClass.border} border
                                    hover:shadow-md transition-shadow duration-200
                                  `}
                                  onClick={(e) => handleEventClick(event, e)}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                >
                                  <div className="font-medium truncate">{event.title}</div>
                                  <div className="text-xs opacity-80 truncate">
                                    {formatTime(event.time)}
                                    {event.location ? ` • ${event.location}` : ''}
                                  </div>
                                </motion.div>
                              );
                            })}
                            {dayEvents.length > 2 && (
                              <div className="text-xs text-center text-gray-500 dark:text-gray-400 pt-1">
                                +{dayEvents.length - 2} more
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </Card>
              
              {/* Upcoming Deadlines */}
              <Card>
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Upcoming Deadlines
                  </h3>
                </div>
                <div className="p-4 space-y-4">
                  {upcomingEvents.filter(e => e.type === 'assignment').length > 0 ? (
                    upcomingEvents
                      .filter(e => e.type === 'assignment')
                      .map(event => (
                        <motion.div
                          key={event.id}
                          className={`p-3 rounded-lg border ${getEventColor(event.color, 'border')} ${getEventColor(event.color, 'bg')} cursor-pointer`}
                          onClick={() => {
                            setSelectedEvent(event);
                            setShowEventDetails(event.id);
                          }}
                          whileHover={{ x: 4 }}
                          variants={itemVariants}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {event.title}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                                Due: {format(event.date, 'MMM d, yyyy')} at {formatTime(event.time)}
                              </p>
                            </div>
                            <div className={`p-2 rounded-full ${getEventColor(event.color, 'bg')} bg-opacity-20`}>
                              {getEventIcon(event.type, 'w-4 h-4')}
                            </div>
                          </div>
                          {event.description && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">
                              {event.description}
                            </p>
                          )}
                        </motion.div>
                      ))
                  ) : (
                    <div className="text-center py-6">
                      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30">
                        <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
                      </div>
                      <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No upcoming deadlines</h3>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">You're all caught up for now!</p>
                    </div>
                  )}
                </div>
              </Card>
            </motion.section>

            {/* Sidebar */}
            <motion.section className="space-y-6" variants={itemVariants}>
              {/* Selected Date Events */}
              <Card>
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {format(selectedDate, 'EEEE, MMMM d')}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {getEventsForDate(selectedDate).length} events
                  </p>
                </div>
                <div className="p-4 space-y-3">
                  {getEventsForDate(selectedDate).length > 0 ? (
                    getEventsForDate(selectedDate).map(event => (
                      <motion.div
                        key={event.id}
                        className={`p-3 rounded-lg border ${getEventColor(event.color, 'border')} ${getEventColor(event.color, 'bg')} cursor-pointer`}
                        onClick={() => {
                          setSelectedEvent(event);
                          setShowEventDetails(showEventDetails === event.id ? null : event.id);
                        }}
                        whileHover={{ x: 4 }}
                        variants={itemVariants}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {event.title}
                            </h4>
                            <div className="flex items-center mt-1 text-sm text-gray-600 dark:text-gray-300">
                              <Clock className="w-3.5 h-3.5 mr-1" />
                              {formatTime(event.time)}
                              {event.duration > 0 && ` • ${event.duration} min`}
                            </div>
                            {event.location && (
                              <div className="flex items-center mt-1 text-sm text-gray-500 dark:text-gray-400">
                                <MapPin className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
                                <span className="truncate">{event.location}</span>
                              </div>
                            )}
                          </div>
                          <div className={`p-2 rounded-full ${getEventColor(event.color, 'bg')} bg-opacity-20`}>
                            {getEventIcon(event.type, 'w-4 h-4')}
                          </div>
                        </div>
                        
                        <AnimatePresence>
                          {showEventDetails === event.id && (
                            <motion.div
                              className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700"
                              initial="collapsed"
                              animate="open"
                              exit="collapsed"
                              variants={{
                                open: { opacity: 1, height: 'auto' },
                                collapsed: { opacity: 0, height: 0 }
                              }}
                              transition={{ duration: 0.2 }}
                            >
                              {event.description && (
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                                  {event.description}
                                </p>
                              )}
                              <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {event.recurring ? 'Recurring' : 'One-time'} event
                                </span>
                                <div className="flex space-x-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setFormData({
                                        ...event,
                                        date: format(event.date, 'yyyy-MM-dd'),
                                        time: event.time
                                      });
                                      setSelectedEvent(event);
                                      setShowEventModal(true);
                                    }}
                                    className="h-8 w-8 p-0"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                    <span className="sr-only">Edit</span>
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (window.confirm('Are you sure you want to delete this event?')) {
                                        deleteEvent(event.id);
                                      }
                                    }}
                                    className="h-8 w-8 p-0 text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span className="sr-only">Delete</span>
                                  </Button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-6">
                      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30">
                        <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No events scheduled</h3>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        <button
                          type="button"
                          onClick={() => openEventModal(selectedDate)}
                          className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          Add an event
                        </button> to get started.
                      </p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Quick Actions */}
              <Card>
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Quick Actions
                  </h3>
                </div>
                <div className="p-2">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start px-4 py-2.5 text-sm"
                    onClick={() => openEventModal(selectedDate)}
                  >
                    <Plus className="w-4 h-4 mr-2 text-blue-600 dark:text-blue-400" />
                    Add Event
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start px-4 py-2.5 text-sm"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        type: 'assignment',
                        date: format(selectedDate, 'yyyy-MM-dd')
                      });
                      setShowEventModal(true);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2 text-green-600 dark:text-green-400" />
                    Add Assignment
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start px-4 py-2.5 text-sm"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        type: 'study',
                        date: format(selectedDate, 'yyyy-MM-dd')
                      });
                      setShowEventModal(true);
                    }}
                  >
                    <BookOpen className="w-4 h-4 mr-2 text-purple-600 dark:text-purple-400" />
                    Schedule Study Time
                  </Button>
                </div>
              </Card>

              {/* Event Types Legend */}
              <Card>
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Event Types
                  </h3>
                </div>
                <div className="p-4 space-y-2">
                  {eventTypes.filter(t => t.id !== 'all').map(type => (
                    <div key={type.id} className="flex items-center py-1.5">
                      <div className={`w-3 h-3 rounded-full mr-2 ${getEventColor(type.id, 'bg')} ${getEventColor(type.id, 'border')} border`}></div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{type.name}</span>
                    </div>
                  ))}
                </div>
              </Card>
              </motion.section>
            </div>
          )}
        </div>
      </motion.div>
    </StudentPageWrapper>
  );
};

export default StudentCalendar;