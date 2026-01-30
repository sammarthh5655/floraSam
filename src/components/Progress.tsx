import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { TrendingUp, Award } from 'lucide-react';

interface WeekData {
  week: string;
  studyTime: number;
  tasksCompleted: number;
}

export default function Progress() {
  const [weeklyData, setWeeklyData] = useState<WeekData[]>([]);
  const [totalStudyTime, setTotalStudyTime] = useState(0);
  const [totalTasks, setTotalTasks] = useState(0);
  const [totalAchievements, setTotalAchievements] = useState(0);

  useEffect(() => {
    loadProgressData();
  }, []);

  const loadProgressData = async () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

    const { data: studies } = await supabase
      .from('study_entries')
      .select('*')
      .gte('date', thirtyDaysAgoStr)
      .order('date', { ascending: true });

    const { data: todos } = await supabase
      .from('todos')
      .select('*')
      .gte('date', thirtyDaysAgoStr)
      .eq('completed', true);

    const { data: achievements } = await supabase
      .from('positive_actions')
      .select('*')
      .gte('date', thirtyDaysAgoStr);

    if (studies) {
      const total = studies.reduce((sum, entry) => sum + entry.duration, 0);
      setTotalStudyTime(total);

      const weeklyMap: { [key: string]: { studyTime: number; tasksCompleted: number } } = {};

      studies.forEach((study) => {
        const date = new Date(study.date);
        const weekStart = getWeekStart(date);
        const weekKey = weekStart.toISOString().split('T')[0];

        if (!weeklyMap[weekKey]) {
          weeklyMap[weekKey] = { studyTime: 0, tasksCompleted: 0 };
        }
        weeklyMap[weekKey].studyTime += study.duration;
      });

      if (todos) {
        todos.forEach((todo) => {
          const date = new Date(todo.date);
          const weekStart = getWeekStart(date);
          const weekKey = weekStart.toISOString().split('T')[0];

          if (!weeklyMap[weekKey]) {
            weeklyMap[weekKey] = { studyTime: 0, tasksCompleted: 0 };
          }
          weeklyMap[weekKey].tasksCompleted += 1;
        });
      }

      const weeklyArray = Object.entries(weeklyMap)
        .map(([week, data]) => ({
          week,
          studyTime: data.studyTime,
          tasksCompleted: data.tasksCompleted,
        }))
        .sort((a, b) => a.week.localeCompare(b.week))
        .slice(-4);

      setWeeklyData(weeklyArray);
    }

    if (todos) {
      setTotalTasks(todos.length);
    }

    if (achievements) {
      setTotalAchievements(achievements.length);
    }
  };

  const getWeekStart = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  };

  const maxStudyTime = Math.max(...weeklyData.map((w) => w.studyTime), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Progress & Analytics</h1>
        <p className="text-gray-600 mt-1">Track your productivity over time</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Total Study Time</h3>
            <TrendingUp className="w-5 h-5 opacity-75" />
          </div>
          <p className="text-3xl font-bold">
            {Math.floor(totalStudyTime / 60)}h {totalStudyTime % 60}m
          </p>
          <p className="text-xs opacity-75 mt-1">Last 30 days</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Tasks Completed</h3>
            <TrendingUp className="w-5 h-5 opacity-75" />
          </div>
          <p className="text-3xl font-bold">{totalTasks}</p>
          <p className="text-xs opacity-75 mt-1">Last 30 days</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium opacity-90">Achievements</h3>
            <Award className="w-5 h-5 opacity-75" />
          </div>
          <p className="text-3xl font-bold">{totalAchievements}</p>
          <p className="text-xs opacity-75 mt-1">Last 30 days</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Weekly Study Time</h3>
        <div className="space-y-4">
          {weeklyData.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No data available yet</p>
          ) : (
            weeklyData.map((week) => (
              <div key={week.week}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Week of {new Date(week.week).toLocaleDateString()}
                  </span>
                  <span className="text-sm text-gray-600">
                    {Math.floor(week.studyTime / 60)}h {week.studyTime % 60}m
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all"
                    style={{ width: `${(week.studyTime / maxStudyTime) * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Weekly Tasks Completed</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {weeklyData.map((week) => (
            <div
              key={week.week}
              className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200"
            >
              <p className="text-2xl font-bold text-green-700">{week.tasksCompleted}</p>
              <p className="text-xs text-green-600 mt-1">
                {new Date(week.week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
