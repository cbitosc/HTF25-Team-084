import { useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, FileText, Clock, AlertCircle, MessageSquare } from 'lucide-react';

export const Dashboard = () => {
  const navigate = useNavigate();

  const dashboardCards = [
    {
      icon: <BookOpen className="w-12 h-12" />,
      title: 'Assignments',
      description: 'Manage your assignments and deadlines',
      path: '/assignments',
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      icon: <Calendar className="w-12 h-12" />,
      title: 'Timetable',
      description: 'View your weekly schedule',
      path: '/timetable',
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      icon: <FileText className="w-12 h-12" />,
      title: 'Study Notes',
      description: 'Upload and summarize PDFs',
      path: '/notes',
      gradient: 'from-green-500 to-teal-500',
    },
    {
      icon: <MessageSquare className="w-12 h-12" />,
      title: 'AI Chat',
      description: 'Ask questions with text or voice',
      path: '/chat',
      gradient: 'from-pink-500 to-orange-500',
    },
  ];

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold gradient-text mb-4">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Welcome back! Choose a section to get started.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {dashboardCards.map((card, index) => (
            <div
              key={index}
              onClick={() => navigate(card.path)}
              className="glass-card p-8 hover:scale-105 transition-all duration-200 cursor-pointer hover:shadow-2xl group"
            >
              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r ${card.gradient} mb-6 group-hover:scale-110 transition-all duration-300`}>
                <div className="text-white">{card.icon}</div>
              </div>
              <h3 className="text-2xl font-bold mb-2">{card.title}</h3>
              <p className="text-gray-600 dark:text-gray-400">{card.description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-6 h-6 text-blue-500" />
              <h3 className="text-xl font-semibold">Next Class</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Check your timetable for upcoming classes
            </p>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-pink-500" />
              <h3 className="text-xl font-semibold">Next Deadline</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              View your assignments for upcoming deadlines
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
