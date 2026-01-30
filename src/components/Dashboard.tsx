import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { StudyEntry, Todo, Goal } from '../types';
import { BookOpen, Target, CheckSquare, TrendingUp, Calendar, Flame } from 'lucide-react';

export default function Dashboard() {
  const [todayStudyTime, setTodayStudyTime] = useState(0);
  const [weekStudyTime, setWeekStudyTime] = useState(0);
  const [todayTasks, setTodayTasks] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(0);
  const [activeGoals, setActiveGoals] = useState(0);
  const [studyStreak, setStudyStreak] = useState(0);
  const [subjectBreakdown, setSubjectBreakdown] = useState<{ subject: string; time: number }[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const { data: todayStudies } = await supabase
      .from('study_entries')
      .select('*')
      .eq('date', today);

    const { data: weekStudies } = await supabase
      .from('study_entries')
      .select('*')
      .gte('date', weekAgo);

    const { data: todos } = await supabase
      .from('todos')
      .select('*')
      .eq('date', today);

    const { data: goals } = await supabase
      .from('goals')
      .select('*')
      .eq('completed', false);

    if (todayStudies) {
      const totalTime = todayStudies.reduce((sum, entry) => sum + entry.duration, 0);
      setTodayStudyTime(totalTime);

      const breakdown = todayStudies.reduce((acc: { [key: string]: number }, entry) => {
        acc[entry.subject] = (acc[entry.subject] || 0) + entry.duration;
        return acc;
      }, {});

      setSubjectBreakdown(
        Object.entries(breakdown).map(([subject, time]) => ({ subject, time }))
      );
    }

    if (weekStudies) {
      const totalTime = weekStudies.reduce((sum, entry) => sum + entry.duration, 0);
      setWeekStudyTime(totalTime);
    }

    if (todos) {
      setTodayTasks(todos.length);
      setCompletedTasks(todos.filter(t => t.completed).length);
    }

    if (goals) {
      setActiveGoals(goals.length);
    }

    await calculateStreak();
  };

  const calculateStreak = async () => {
    const { data: studies } = await supabase
      .from('study_entries')
      .select('date')
      .order('date', { ascending: false });

    if (!studies || studies.length === 0) {
      setStudyStreak(0);
      return;
    }

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    const uniqueDates = [...new Set(studies.map(s => s.date))].sort().reverse();

    for (const dateStr of uniqueDates) {
      const date = new Date(dateStr + 'T00:00:00');
      const diffTime = currentDate.getTime() - date.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === streak) {
        streak++;
      } else {
        break;
      }
    }

    setStudyStreak(streak);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Your productivity overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today's Study Time</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {Math.floor(todayStudyTime / 60)}h {todayStudyTime % 60}m
              </p>
            </div>
            <div className="bg-blue-100 rounded-lg p-3">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Week's Study Time</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {Math.floor(weekStudyTime / 60)}h {weekStudyTime % 60}m
              </p>
            </div>
            <div className="bg-green-100 rounded-lg p-3">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Study Streak</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{studyStreak} days</p>
            </div>
            <div className="bg-orange-100 rounded-lg p-3">
              <Flame className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today's Tasks</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">
                {completedTasks}/{todayTasks}
              </p>
            </div>
            <div className="bg-purple-100 rounded-lg p-3">
              <CheckSquare className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Goals</p>
              <p className="text-3xl font-bold text-teal-600 mt-2">{activeGoals}</p>
            </div>
            <div className="bg-teal-100 rounded-lg p-3">
              <Target className="w-6 h-6 text-teal-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Date</p>
              <p className="text-xl font-bold text-gray-800 mt-2">
                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <div className="bg-gray-100 rounded-lg p-3">
              <Calendar className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {subjectBreakdown.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Study Breakdown</h3>
          <div className="space-y-3">
            {subjectBreakdown.map(({ subject, time }) => (
              <div key={subject}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">{subject}</span>
                  <span className="text-sm text-gray-600">
                    {Math.floor(time / 60)}h {time % 60}m
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{ width: `${(time / todayStudyTime) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
