import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar } from 'lucide-react';

export const Timetable = () => {
  const [timetable, setTimetable] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/timetable`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // If backend returns valid data
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        setTimetable(response.data);
        return;
      }

    } catch (err) {
      console.warn('⚠️ Using fake timetable data (API failed or unavailable)');
    }

    // ✅ FAKE TIMETABLE DATA
    const fakeData = [
      { Day: "Monday", "9:00-10:00": "DSA", "10:00-11:00": "OS", "11:00-12:00": "Break", "12:00-1:00": "Maths" },
      { Day: "Tuesday", "9:00-10:00": "DBMS", "10:00-11:00": "DBMS Lab", "11:00-12:00": "DBMS Lab", "12:00-1:00": "Break" },
      { Day: "Wednesday", "9:00-10:00": "CN", "10:00-11:00": "CN", "11:00-12:00": "Break", "12:00-1:00": "Maths" },
      { Day: "Thursday", "9:00-10:00": "AI", "10:00-11:00": "AI Lab", "11:00-12:00": "AI Lab", "12:00-1:00": "Break" },
      { Day: "Friday", "9:00-10:00": "DSA", "10:00-11:00": "OS", "11:00-12:00": "Sports", "12:00-1:00": "Break" },
      { Day: "Saturday", "9:00-10:00": "Seminar", "10:00-11:00": "-", "11:00-12:00": "-", "12:00-1:00": "-" },
    ];

    setTimetable(fakeData);
    setLoading(false);
  };

  const renderTable = () => {
    if (!timetable || !Array.isArray(timetable) || timetable.length === 0) {
      return (
        <div className="glass-card p-12 text-center">
          <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            No timetable data available
          </p>
        </div>
      );
    }

    const headers = Object.keys(timetable[0]);

    return (
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                {headers.map((header, index) => (
                  <th
                    key={index}
                    className="px-6 py-4 text-left text-sm font-semibold bg-gradient-to-r from-blue-500/10 to-purple-500/10"
                  >
                    {header.charAt(0).toUpperCase() + header.slice(1)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timetable.map((row: any, rowIndex: number) => (
                <tr
                  key={rowIndex}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors duration-200"
                >
                  {headers.map((header, colIndex) => (
                    <td key={colIndex} className="px-6 py-4 text-sm">
                      {row[header] || '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Calendar className="w-10 h-10 text-purple-500" />
          <h1 className="text-4xl font-bold gradient-text">Weekly Timetable</h1>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          renderTable()
        )}
      </div>
    </div>
  );
};
