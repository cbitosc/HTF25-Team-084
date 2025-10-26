import { useState, useEffect, FormEvent } from 'react';
import axios from 'axios';
import { BookOpen, Plus, Calendar, AlertCircle } from 'lucide-react';

interface Assignment {
  id?: number;
  course: string;
  task_name: string;
  due_date: string;
  priority: number; // Changed to number to match backend AssignmentCreate
}

export const Assignments = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    course: '',
    task_name: '',
    due_date: '',
    priority: 3, // Default to medium (3), as 1-5 scale
  });

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/assignments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAssignments(response.data); // Assuming response is List[AssignmentResponse]
    } catch (err) {
      console.error('Failed to fetch assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      // Convert priority string to number (low: 1, medium: 3, high: 5)
      const priorityMap = { low: 1, medium: 3, high: 5 };
      const dataToSend = {
        ...formData,
        priority: priorityMap[formData.priority as keyof typeof priorityMap] || 3, // Default to 3 if invalid
      };
      await axios.post(`${import.meta.env.VITE_API_URL}/assignments`, dataToSend, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFormData({ course: '', task_name: '', due_date: '', priority: 3 });
      setShowForm(false);
      fetchAssignments();
    } catch (err) {
      console.error('Failed to create assignment:', err);
    }
  };

  const getPriorityColor = (priority: number) => {
    switch (true) {
      case priority >= 4:
        return 'text-red-500 bg-red-500/20';
      case priority === 3:
        return 'text-yellow-500 bg-yellow-500/20';
      case priority <= 2:
        return 'text-green-500 bg-green-500/20';
      default:
        return 'text-gray-500 bg-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <BookOpen className="w-10 h-10 text-blue-500" />
            <h1 className="text-4xl font-bold gradient-text">Assignments</h1>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg text-white font-semibold hover:scale-105 transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            Add Assignment
          </button>
        </div>

        {showForm && (
          <div className="glass-card p-6 mb-8 animate-fade-in">
            <h2 className="text-2xl font-semibold mb-4">New Assignment</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Course</label>
                  <input
                    type="text"
                    value={formData.course}
                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg glass-card focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Computer Science 101"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Task Name</label>
                  <input
                    type="text"
                    value={formData.task_name}
                    onChange={(e) => setFormData({ ...formData, task_name: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg glass-card focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Final Project"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Due Date</label>
                  <input
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg glass-card focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Priority</label>
                  <select
                    value={formData.priority === 3 ? 'medium' : formData.priority === 1 ? 'low' : 'high'} // Map number to string for display
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as 'low' | 'medium' | 'high' })}
                    className="w-full px-4 py-2 rounded-lg glass-card focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg text-white font-semibold hover:scale-105 transition-all duration-200"
                >
                  Create Assignment
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2 glass-card rounded-lg hover:scale-105 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : assignments.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No assignments yet. Click "Add Assignment" to create your first one!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.map((assignment, index) => (
              <div
                key={index}
                className="glass-card p-6 hover:scale-[1.02] transition-all duration-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{assignment.task_name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(assignment.priority)}`}>
                        {['low', 'medium', 'high'][(assignment.priority - 1) / 2] || 'medium'}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-3">{assignment.course}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <AlertCircle className={`w-6 h-6 ${assignment.priority >= 4 ? 'text-red-500' : 'text-gray-400'}`} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};