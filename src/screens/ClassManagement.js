import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getUsers } from '../services/api';

// Import all UI components from PremiumComponents
import { 
  Button, 
  Badge, 
  Tooltip, 
  Input, 
  Modal 
} from "../components/ui/PremiumComponents";

const PlusIcon = () => <span>+</span>;
const UserIcon = () => <span>👤</span>;
const BookIcon = () => <span>📘</span>;

const subjects = ["Mathematics", "Physics", "Chemistry", "Biology", "English"];

const ClassManagement = () => {
  const [classes, setClasses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [teachers, setTeachers] = useState([]);
  const [newClass, setNewClass] = useState({
    name: "",
    capacity: "30",
    classTeacher: "",
    subjectTeachers: subjects.reduce((acc, sub) => {
      acc[sub] = null;
      return acc;
    }, {}),
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch users first
        const users = await getUsers();
        
        // Filter only teachers - handle both 'teacher' and 'Teacher' cases
        const teacherUsers = users.filter((u) => {
          const role = u.role?.toLowerCase();
          return ["teacher", "tutor", "instructor"].includes(role);
        });

        console.log('Filtered Teachers:', teacherUsers);

        // Normalize teachers (always have id as string)
        const formattedTeachers = teacherUsers.map((t) => ({
          id: t._id,
          name: t.username || t.name || `Teacher ${t._id?.substring(0, 4) || ''}`,
          email: t.email || `${t.username || 'teacher'}@example.com`,
          role: t.role || 'teacher',
          _raw: t // Keep original data for debugging
        }));

        console.log('Formatted Teachers:', formattedTeachers);
        setTeachers(formattedTeachers);

        // Set default class teacher if available
        if (formattedTeachers.length > 0) {
          setNewClass(prev => ({
            ...prev,
            classTeacher: formattedTeachers[0].id
          }));
        }

        // Fetch classes from API
        const response = await fetch('http://localhost:5001/api/classes');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const classData = await response.json();
        console.log('Fetched classes:', classData);

        // Format classes data for the UI
        const formattedClasses = classData.map(cls => ({
          id: cls._id,
          name: cls.className,
          capacity: cls.capacity || 30,
          classTeacher: cls.classTeacher?._id || cls.classTeacher,
          subjectTeachers: cls.subjectTeachers || {}
        }));
        
        console.log('Formatted classes:', formattedClasses);
        setClasses(formattedClasses);
      } catch (err) {
        console.error("Error loading data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // handle text input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewClass((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // handle subject teacher selection
  const handleSubjectTeacherChange = (subject, teacherId) => {
    console.log('Setting teacher for', subject, 'to', teacherId);
    setNewClass(prev => {
      const updatedSubjectTeachers = {
        ...prev.subjectTeachers,
        [subject]: teacherId || null
      };
      console.log('Updated subjectTeachers:', updatedSubjectTeachers);
      return {
        ...prev,
        subjectTeachers: updatedSubjectTeachers
      };
    });
  };

  // submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Reset any previous validation
    const form = e.target;
    form.classList.add('was-validated');
    
    // Check if form is valid
    if (!form.checkValidity()) {
      console.log('Form is invalid');
      return;
    }
    
    // Additional validation
    if (!newClass.classTeacher) {
      console.error('No class teacher selected');
      alert('Please select a class teacher');
      return;
    }
    
    // Log the data being submitted
    const classData = {
      name: newClass.name.trim(),
      capacity: parseInt(newClass.capacity, 10) || 30,
      classTeacher: newClass.classTeacher,
      subjectTeachers: { ...newClass.subjectTeachers }
    };
    
    console.log('Submitting class with data:', classData);
    
    try {
      await handleCreateClass();
    } catch (error) {
      console.error('Error creating class:', error);
      alert(`Failed to create class: ${error.message || 'Unknown error'}`);
    }
  };

  // create class
  const handleCreateClass = async () => {
    if (!newClass.classTeacher) {
      throw new Error("Class teacher is required");
    }
    
    try {
      // Prepare class data for the API - simplified to match the form
      const classData = {
        className: newClass.name.trim(),
        classTeacher: newClass.classTeacher,
        subjectTeachers: newClass.subjectTeachers,
        status: 'active',
        capacity: parseInt(newClass.capacity, 10) || 30
      };
      
      console.log('Creating class with data:', classData);

      console.log('Sending to API:', classData);
      const response = await fetch('http://localhost:5001/api/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(classData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create class');
      }

      const createdClass = await response.json();
      console.log('API Response:', createdClass);

      // Refresh the classes list
      const refreshResponse = await fetch('http://localhost:5001/api/classes');
      if (!refreshResponse.ok) {
        throw new Error(`HTTP error! status: ${refreshResponse.status}`);
      }
      const updatedClasses = await refreshResponse.json();
      
      // Format the classes for the UI
      const formattedClasses = updatedClasses.map(cls => ({
        id: cls._id,
        name: cls.className,
        capacity: cls.capacity || 30,
        classTeacher: cls.classTeacher?._id || cls.classTeacher,
        subjectTeachers: cls.subjectTeachers || {}
      }));
      
      setClasses(formattedClasses);

      // Reset the form
      setNewClass({
        name: "",
        capacity: "30",
        classTeacher: "",
        subjectTeachers: subjects.reduce((acc, sub) => {
          acc[sub] = null;
          return acc;
        }, {}),
      });

      setShowModal(false);

      // reset form
      setNewClass(prev => ({
        name: "",
        capacity: "30",
        classTeacher: teachers[0]?.id || "",
        subjectTeachers: subjects.reduce((acc, sub) => {
          acc[sub] = null;
          return acc;
        }, {}),
      }));
    } catch (err) {
      console.error("Error creating class:", err);
      alert("Failed to create class. Please try again.");
    }
  };

  // Prevent form submission on enter key
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Class Management</h1>
        <Button
          type="button"
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 flex items-center gap-1"
        >
          <PlusIcon /> Add Class
        </Button>
      </div>

      {/* Classes list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map((cls) => {
          const classTeacher = teachers.find((t) => t.id === cls.classTeacher);
          return (
            <div
              key={cls._id || cls.id}
              className="p-4 border rounded shadow-md bg-white"
            >
              <h3 className="text-xl font-semibold mb-2">{cls.name}</h3>
              <p className="text-gray-600 flex items-center gap-2">
                <UserIcon /> Class Teacher:{" "}
                {classTeacher ? classTeacher.name : "Not Assigned"}
              </p>
              <p className="text-gray-600 flex items-center gap-2">
                <BookIcon /> Capacity: {cls.capacity} Students
              </p>
              <div className="mt-3">
                <h4 className="font-medium mb-2">Subjects & Teachers</h4>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((subject) => {
                    const teacherId = cls.subjectTeachers?.[subject];
                    const subjectTeacher = teachers.find((t) => t.id === teacherId);
                    return (
                      <Tooltip
                        key={subject}
                        content={subjectTeacher ? subjectTeacher.name : "Unassigned"}
                      >
                        <Badge variant={subjectTeacher ? "success" : "secondary"}>
                          {subject}
                        </Badge>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <Modal isOpen={showModal} onClose={() => setShowModal(false)} className="z-50" >
            <form 
              onSubmit={handleSubmit} 
              onKeyDown={handleKeyDown}
              className="p-6 needs-validation relative z-50"
              noValidate
            >
              <h2 className="text-xl font-bold mb-4">Create New Class</h2>
              <div className="space-y-4">
                <Input
                  name="name"
                  placeholder="Class Name (e.g. 5A)"
                  value={newClass.name}
                  onChange={handleInputChange}
                />
                <Input
                  type="number"
                  name="capacity"
                  placeholder="Capacity"
                  value={newClass.capacity}
                  onChange={handleInputChange}
                />

                {/* Class Teacher - Required Field */}
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Class Teacher <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="classTeacher"
                    value={newClass.classTeacher}
                    onChange={handleInputChange}
                    className={`w-full p-2 border rounded ${
                      !newClass.classTeacher ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    } hover:border-blue-300 focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-colors`}
                    required
                    onInvalid={(e) => {
                      e.target.setCustomValidity('Please select a class teacher');
                    }}
                    onInput={(e) => e.target.setCustomValidity('')}
                  >
                    <option value="">-- Select a Class Teacher --</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name} ({teacher.email})
                      </option>
                    ))}
                  </select>
                  {!newClass.classTeacher && (
                    <p className="mt-1 text-sm text-red-600">Please select a class teacher</p>
                  )}
                </div>

                {/* Subject Teachers */}
                <div>
                  <h4 className="font-medium mb-2">Assign Subject Teachers</h4>
                  {subjects.map((subject) => {
                    const currentTeacherId = newClass.subjectTeachers[subject] || '';
                    console.log(`Subject ${subject} current teacher:`, currentTeacherId);
                    
                    return (
                      <div
                        key={subject}
                        className="flex items-center gap-2 mb-2"
                      >
                        <span className="w-24 font-medium">{subject}</span>
                        <select
                          value={currentTeacherId}
                          onChange={(e) => {
                            console.log(`Changing ${subject} teacher to:`, e.target.value);
                            handleSubjectTeacherChange(subject, e.target.value || null);
                          }}
                          className="flex-1 p-2 border rounded hover:border-blue-300 focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-colors"
                        >
                          <option value="">-- Select Teacher --</option>
                          {teachers.map((teacher) => (
                            <option 
                              key={`${subject}-${teacher.id}`} 
                              value={teacher.id}
                            >
                              {teacher.name} ({teacher.email})
                            </option>
                          ))}
                        </select>
                        {currentTeacherId && (
                          <span className="text-sm text-gray-500">
                            Selected: {teachers.find(t => t.id === currentTeacherId)?.name}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <Button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-gray-500 hover:bg-gray-600 text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Create Class
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ClassManagement;
