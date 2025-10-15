import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import { getContent, createContent, updateContent, deleteContent } from '../services/api';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AcademicContentControl.css';

// Mock data for development
const MOCK_CONTENT = [
  {
    id: '1',
    title: 'Introduction to React',
    description: 'Learn the basics of React',
    type: 'video',
    url: 'https://example.com/video1',
    courseId: 'react-101',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Advanced JavaScript',
    description: 'Deep dive into advanced JavaScript concepts',
    type: 'document',
    url: 'https://example.com/doc1',
    courseId: 'js-advanced',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const AcademicContentControl = () => {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddContentForm, setShowAddContentForm] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'video',
    url: '',
    courseId: '',
    file: null
  });
  
  // Available content types
  const contentTypes = [
    { value: 'video', label: 'Video' },
    { value: 'document', label: 'Document' },
    { value: 'presentation', label: 'Presentation' },
    { value: 'quiz', label: 'Quiz' },
    { value: 'assignment', label: 'Assignment' }
  ];
  
  // Available courses (in a real app, this would come from an API)
  const courses = [
    { id: 'react-101', name: 'React 101' },
    { id: 'js-advanced', name: 'Advanced JavaScript' },
    { id: 'node-fundamentals', name: 'Node.js Fundamentals' }
  ];

  // Fetch content from the backend
  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        // In development, use mock data if API is not available
        if (process.env.NODE_ENV === 'development') {
          try {
            const contentData = await getContent();
            setContent(contentData);
          } catch (apiError) {
            console.warn('Using mock content data');
            setContent(MOCK_CONTENT);
          }
        } else {
          const contentData = await getContent();
          setContent(contentData);
        }
      } catch (err) {
        console.error('Error fetching content:', err);
        setError('Failed to fetch content. Please try again later.');
        toast.error('Failed to load content');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  // Handle input changes in the form
  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'file') {
      setFormData(prev => ({
        ...prev,
        file: files[0],
        url: files[0] ? URL.createObjectURL(files[0]) : ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };
  
  // Reset form to initial state
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'video',
      url: '',
      courseId: '',
      file: null
    });
    setEditingContent(null);
  };
  
  // Handle edit content
  const handleEdit = (contentItem) => {
    setEditingContent(contentItem);
    setFormData({
      title: contentItem.title,
      description: contentItem.description || '',
      type: contentItem.type,
      url: contentItem.url,
      courseId: contentItem.courseId,
      file: null
    });
    setShowAddContentForm(true);
  };
  
  // Handle delete content
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this content?')) {
      try {
        await deleteContent(id);
        setContent(prev => prev.filter(item => item.id !== id));
        toast.success('Content deleted successfully');
      } catch (error) {
        console.error('Error deleting content:', error);
        toast.error('Failed to delete content');
      }
    }
  };

  // Handle form submission for adding/updating content
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const contentData = { ...formData };
      
      // Don't include the file in the data if it's an update without a new file
      if (editingContent && !contentData.file) {
        delete contentData.file;
      }
      
      if (editingContent) {
        // Update existing content
        const updatedContent = await updateContent(editingContent.id, contentData);
        setContent(prev => 
          prev.map(item => 
            item.id === editingContent.id ? updatedContent : item
          )
        );
        toast.success('Content updated successfully');
      } else {
        // Create new content
        const createdContent = await createContent(contentData);
        setContent(prev => [...prev, createdContent]);
        toast.success('Content created successfully');
      }
      
      resetForm();
      setShowAddContentForm(false);
    } catch (error) {
      console.error('Error saving content:', error);
      toast.error(error.message || 'Failed to save content');
    }
  };
  
  // Toggle content status (active/inactive)
  const toggleContentStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      const updatedContent = await updateContent(id, { status: newStatus });
      
      setContent(prev => 
        prev.map(item => 
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
      
      toast.success(`Content marked as ${newStatus}`);
    } catch (error) {
      console.error('Error updating content status:', error);
      toast.error('Failed to update content status');
    }
  };

  if (loading && content.length === 0) {
    return (
      <div className="academic-content-control">
        <div className="loading-spinner">Loading content...</div>
      </div>
    );
  }

  if (error && content.length === 0) {
    return (
      <div className="academic-content-control error-message">
        <p>Error: {error}</p>
        <button 
          className="retry-button"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="academic-content-control">
        <div className="content-header">
          <div className="header-text">
            <h1>Content Management</h1>
            <p>Manage and  organize your educational content in one place</p>
          </div>
          <div className="header-actions">
            <button 
              className={`primary-button ${showAddContentForm ? 'cancel' : 'add'}`}
              onClick={() => {
                if (showAddContentForm) {
                  resetForm();
                }
                setShowAddContentForm(!showAddContentForm);
              }}
              type="button"
            >
              <FaPlus className="icon" />
              {showAddContentForm ? 'Cancel' : 'Add New Content'}
            </button>
          </div>
        </div>
        
        {/* Add Content Form */}
        {showAddContentForm && (
          <div className="add-content-form">
            <h2>{editingContent ? 'Edit Content' : 'Add New Content'}</h2>
            <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="courseId">Course ID</label>
              <select
                id="courseId"
                name="courseId"
                value={formData.courseId}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a course</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="contentType">Content Type</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                required
              >
                {contentTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="contentUrl">Content URL</label>
              <input
                type="url"
                id="url"
                name="url"
                value={formData.url}
                onChange={handleInputChange}
                required
              />
            </div>
            <button type="submit" className="primary-button">Add Content</button>
          </form>
        </div>
      )}
      
      <div className="content-sections">
        <div className="section">
          <h2>Syllabus Management</h2>
          <div className="section-content">
            <p>Add and update syllabus for each grade/subject</p>
            <button className="action-button">Manage Syllabus</button>
          </div>
        </div>
        
        <div className="section">
          <h2>Content Moderation</h2>
          <div className="section-content">
            <p>Review and flag uploaded content to maintain quality</p>
            <button className="action-button">Moderate Content</button>
          </div>
        </div>
      </div>
      
      <div className="content-table">
        <h2>Recent Content Uploads</h2>
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Course</th>
              <th>Type</th>
              <th>Uploaded By</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {content.map((item, index) => (
              <tr key={item._id || index}>
                <td>{item.title}</td>
                <td>{item.courseId}</td>
                <td>{item.contentType}</td>
                <td>System</td>
                <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                <td>Approved</td>
                <td>
                  <button className="action-button">View</button>
                  <button className="action-button">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AcademicContentControl;

// Helper functions
const getAcceptTypes = (type) => {
  switch (type) {
    case 'image':
      return 'image/*';
    case 'video':
      return 'video/*';
    case 'pdf':
      return '.pdf';
    case 'word':
      return '.doc,.docx';
    case 'presentation':
      return '.ppt,.pptx,.key';
    default:
      return '*';
  }
};

const getAcceptTypesText = (type) => {
  switch (type) {
    case 'image':
      return 'Supports: JPG, PNG, GIF';
    case 'video':
      return 'Supports: MP4, WebM, OGG';
    case 'pdf':
      return 'Supports: PDF';
    case 'word':
      return 'Supports: DOC, DOCX';
    case 'presentation':
      return 'Supports: PPT, PPTX, KEY';
    default:
      return 'All file types supported';
  }
};
