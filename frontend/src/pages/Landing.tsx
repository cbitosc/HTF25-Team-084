import { Link } from 'react-router-dom';
import { BookOpen, Calendar, FileText, MessageSquare, Brain, Sparkles } from 'lucide-react';

export const Landing = () => {
  const features = [
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: 'Assignment Manager',
      description: 'Track and organize all your assignments with smart deadline reminders',
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: 'Smart Timetable',
      description: 'Keep your schedule organized with an intelligent weekly planner',
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: 'Study Notes',
      description: 'Upload PDFs and get AI-powered summaries and insights',
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: 'AI Chat Assistant',
      description: 'Ask questions and get instant answers with voice or text',
    },
    {
      icon: <Brain className="w-8 h-8" />,
      title: 'Smart Learning',
      description: 'AI-powered study recommendations based on your schedule',
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'Productivity Boost',
      description: 'Stay focused and achieve more with intelligent task prioritization',
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20 dark:from-blue-900/30 dark:via-purple-900/30 dark:to-pink-900/30 animate-pulse" />
      <div className="absolute inset-0 backdrop-blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-20">
          <h1 className="text-6xl md:text-7xl font-bold mb-6 gradient-text animate-fade-in">
            StudyAI Assistant
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
            Your intelligent companion for academic success. Organize, learn, and excel with AI-powered tools.
          </p>
          <Link
            to="/login"
            className="inline-block px-8 py-4 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full text-white font-semibold text-lg hover:scale-105 hover:shadow-2xl transition-all duration-300"
          >
            Login to Continue
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass-card p-6 hover:scale-105 transition-all duration-200 hover:shadow-2xl group"
            >
              <div className="text-blue-500 group-hover:text-pink-500 transition-colors duration-300 mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-500 hover:text-pink-500 font-semibold transition-colors duration-300">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
