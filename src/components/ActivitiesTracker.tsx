import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { DailyActivity } from '../types';
import { Activity, Plus, Trash2, Circle, CheckCircle2 } from 'lucide-react';

export default function ActivitiesTracker() {
  const [activities, setActivities] = useState<DailyActivity[]>([]);
  const [activity, setActivity] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadActivities();
  }, [selectedDate]);

  const loadActivities = async () => {
    const { data } = await supabase
      .from('daily_activities')
      .select('*')
      .eq('date', selectedDate)
      .order('created_at', { ascending: false });

    if (data) setActivities(data);
  };

  const addActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity) return;

    const { error } = await supabase.from('daily_activities').insert([
      {
        date: selectedDate,
        activity,
        completed: false,
      },
    ]);

    if (!error) {
      setActivity('');
      loadActivities();
    }
  };

  const toggleActivity = async (id: string, completed: boolean) => {
    const { error } = await supabase
      .from('daily_activities')
      .update({ completed: !completed })
      .eq('id', id);

    if (!error) loadActivities();
  };

  const deleteActivity = async (id: string) => {
    const { error } = await supabase.from('daily_activities').delete().eq('id', id);
    if (!error) loadActivities();
  };

  const completedCount = activities.filter((a) => a.completed).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Daily Activities</h1>
        <p className="text-gray-600 mt-1">Track what you accomplished today</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-4 mb-6">
          <label className="text-sm font-medium text-gray-700">Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {activities.length > 0 && (
            <div className="ml-auto bg-green-50 px-4 py-2 rounded-lg">
              <span className="text-sm text-green-700 font-medium">
                {completedCount}/{activities.length} completed
              </span>
            </div>
          )}
        </div>

        <form onSubmit={addActivity} className="space-y-4">
          <div className="flex gap-4">
            <input
              type="text"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              placeholder="What did you do today? (e.g., Morning workout, Team meeting)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <button
              type="submit"
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Activity
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-3">
        {activities.length === 0 ? (
          <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 p-12 text-center">
            <Activity className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No activities recorded for this date</p>
            <p className="text-sm text-gray-500 mt-1">Add your first activity above</p>
          </div>
        ) : (
          activities.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow ${
                item.completed ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-center gap-4">
                <button
                  onClick={() => toggleActivity(item.id, item.completed)}
                  className="flex-shrink-0 text-green-600 hover:text-green-700"
                >
                  {item.completed ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <Circle className="w-6 h-6" />
                  )}
                </button>
                <div className="flex-1">
                  <p
                    className={`font-medium ${
                      item.completed ? 'line-through text-gray-500' : 'text-gray-900'
                    }`}
                  >
                    {item.activity}
                  </p>
                </div>
                <button
                  onClick={() => deleteActivity(item.id)}
                  className="text-red-600 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
