import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

interface DayData {
  date: string;
  studyTime: number;
  tasksCompleted: number;
  totalTasks: number;
  hasReflection: boolean;
}

export default function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<{ [key: string]: DayData }>({});
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);

  useEffect(() => {
    loadMonthData();
  }, [currentDate]);

  const loadMonthData = async () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).toISOString().split('T')[0];
    const lastDay = new Date(year, month + 1, 0).toISOString().split('T')[0];

    const [studies, todos, reflections] = await Promise.all([
      supabase.from('study_entries').select('*').gte('date', firstDay).lte('date', lastDay),
      supabase.from('todos').select('*').gte('date', firstDay).lte('date', lastDay),
      supabase.from('reflections').select('*').gte('date', firstDay).lte('date', lastDay),
    ]);

    const dataMap: { [key: string]: DayData } = {};

    studies.data?.forEach((study) => {
      if (!dataMap[study.date]) {
        dataMap[study.date] = {
          date: study.date,
          studyTime: 0,
          tasksCompleted: 0,
          totalTasks: 0,
          hasReflection: false,
        };
      }
      dataMap[study.date].studyTime += study.duration;
    });

    todos.data?.forEach((todo) => {
      if (!dataMap[todo.date]) {
        dataMap[todo.date] = {
          date: todo.date,
          studyTime: 0,
          tasksCompleted: 0,
          totalTasks: 0,
          hasReflection: false,
        };
      }
      dataMap[todo.date].totalTasks += 1;
      if (todo.completed) {
        dataMap[todo.date].tasksCompleted += 1;
      }
    });

    reflections.data?.forEach((reflection) => {
      if (!dataMap[reflection.date]) {
        dataMap[reflection.date] = {
          date: reflection.date,
          studyTime: 0,
          tasksCompleted: 0,
          totalTasks: 0,
          hasReflection: false,
        };
      }
      dataMap[reflection.date].hasReflection = true;
    });

    setCalendarData(dataMap);
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const getDateString = (day: number) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    return new Date(year, month, day).toISOString().split('T')[0];
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const getDayColor = (dateStr: string) => {
    const data = calendarData[dateStr];
    if (!data) return 'bg-white';

    if (data.studyTime > 120) return 'bg-blue-100 border-blue-300';
    if (data.studyTime > 60) return 'bg-blue-50 border-blue-200';
    if (data.studyTime > 0) return 'bg-blue-25 border-blue-100';
    return 'bg-white';
  };

  const days = getDaysInMonth();
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Calendar View</h1>
        <p className="text-gray-600 mt-1">See your productivity at a glance</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">{monthName}</h2>
          <div className="flex gap-2">
            <button
              onClick={previousMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
              {day}
            </div>
          ))}
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="aspect-square" />;
            }

            const dateStr = getDateString(day);
            const data = calendarData[dateStr];
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            return (
              <button
                key={day}
                onClick={() => setSelectedDay(data || null)}
                className={`aspect-square border-2 rounded-lg p-2 transition-all hover:shadow-md ${
                  getDayColor(dateStr)
                } ${isToday ? 'ring-2 ring-blue-500' : ''}`}
              >
                <div className="text-sm font-medium text-gray-900">{day}</div>
                {data && (
                  <div className="mt-1 space-y-0.5">
                    {data.studyTime > 0 && (
                      <div className="w-full h-1 bg-blue-500 rounded" />
                    )}
                    {data.totalTasks > 0 && (
                      <div className="w-full h-1 bg-green-500 rounded" />
                    )}
                    {data.hasReflection && (
                      <div className="w-full h-1 bg-yellow-500 rounded" />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-blue-500 rounded" />
            <span className="text-gray-600">Study</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-green-500 rounded" />
            <span className="text-gray-600">Tasks</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-yellow-500 rounded" />
            <span className="text-gray-600">Reflection</span>
          </div>
        </div>
      </div>

      {selectedDay && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {new Date(selectedDay.date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-sm text-blue-700 font-medium">Study Time</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">
                {Math.floor(selectedDay.studyTime / 60)}h {selectedDay.studyTime % 60}m
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <p className="text-sm text-green-700 font-medium">Tasks</p>
              <p className="text-2xl font-bold text-green-900 mt-1">
                {selectedDay.tasksCompleted}/{selectedDay.totalTasks}
              </p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <p className="text-sm text-yellow-700 font-medium">Reflection</p>
              <p className="text-2xl font-bold text-yellow-900 mt-1">
                {selectedDay.hasReflection ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
