import React, { useState, useEffect } from 'react';
import { getUsers, createUser, updateUser, deleteUser, getClasses } from '../../services/api';
import { Button } from '../ui/PremiumComponents';
import { motion } from 'framer-motion';

const ParentManagement = () => {
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentParent, setCurrentParent] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    occupation: '',
    children: []
  });
  const [isEditing, setIsEditing] = useState(false);
  const [availableChildren, setAvailableChildren] = useState([]);
  const [selectedChildren, setSelectedChildren] = useState([]);

  useEffect(() => {
    fetchParents();
    fetchStudents();
  }, []);

  const fetchParents = async () => {
    try {
      const users = await getUsers();
      const parentUsers = users.filter(user => user.role === 'Parent');
      setParents(parentUsers);
    } catch (error) {
      console.error('Error fetching parents:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const users = await getUsers();
      const studentUsers = users.filter(user => user.role === 'Student');
      setStudents(studentUsers);
      setAvailableChildren(studentUsers);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentParent(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleChildSelection = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setSelectedChildren(selectedOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const parentData = {
        ...currentParent,
        role: 'Parent',
        username: currentParent.email.split('@')[0],
        password: 'password123', // In a real app, generate a secure password
        children: selectedChildren
      };

      if (isEditing) {
        await updateUser(currentParent.id, parentData);
      } else {
        await createUser(parentData);
      }
      
      setIsModalOpen(false);
      fetchParents();
      resetForm();
    } catch (error) {
      console.error('Error saving parent:', error);
    }
  };

  const handleEdit = (parent) => {
    setCurrentParent(parent);
    setSelectedChildren(parent.children || []);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this parent?')) {
      try {
        await deleteUser(id);
        fetchParents();
      } catch (error) {
        console.error('Error deleting parent:', error);
      }
    }
  };

  const resetForm = () => {
    setCurrentParent({
      name: '',
      email: '',
      phone: '',
      address: '',
      occupation: '',
      children: []
    });
    setSelectedChildren([]);
    setIsEditing(false);
  };

  const getChildNames = (childIds) => {
    if (!childIds || !Array.isArray(childIds)) return 'None';
    return childIds
      .map(id => {
        const student = students.find(s => s.id === id);
        return student ? student.name : null;
      })
      .filter(Boolean)
      .join(', ') || 'None';
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Parent Management</h2>
        <Button 
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
        >
          Add Parent
        </Button>
      </div>

      {/* Parents Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Occupation</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Children</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {parents.map((parent) => (
              <motion.tr 
                key={parent.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <td className="px-6 py-4 whitespace-nowrap">{parent.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{parent.email}</td>
                <td className="px-6 py-4 whitespace-nowrap">{parent.phone || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap">{parent.occupation || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap" title={getChildNames(parent.children)}>
                  <div className="max-w-xs truncate">
                    {getChildNames(parent.children)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleEdit(parent)}
                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(parent.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Parent Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div 
            className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <h3 className="text-lg font-medium mb-4">
              {isEditing ? 'Edit Parent' : 'Add New Parent'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={currentParent.name}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={currentParent.email}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={currentParent.phone}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea
                  name="address"
                  value={currentParent.address || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  rows="3"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
                <input
                  type="text"
                  name="occupation"
                  value={currentParent.occupation || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Children</label>
                <select
                  multiple
                  value={selectedChildren}
                  onChange={handleChildSelection}
                  className="w-full p-2 border border-gray-300 rounded-md h-32"
                >
                  {availableChildren.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} ({student.rollNumber ? `Roll: ${student.rollNumber}` : 'No Roll'})
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Hold Ctrl/Cmd to select multiple children
                </p>
              </div>
              <div className="flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {isEditing ? 'Update' : 'Add'} Parent
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ParentManagement;
