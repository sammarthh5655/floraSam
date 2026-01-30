import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { PositiveAction } from '../types';
import { Star, Plus, Trash2 } from 'lucide-react';

export default function PositiveActions() {
  const [actions, setActions] = useState<PositiveAction[]>([]);
  const [action, setAction] = useState('');
  const [category, setCategory] = useState('achievement');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadActions();
  }, [selectedDate]);

  const loadActions = async () => {
    const { data } = await supabase
      .from('positive_actions')
      .select('*')
      .eq('date', selectedDate)
      .order('created_at', { ascending: false });

    if (data) setActions(data);
  };

  const addAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!action) return;

    const { error } = await supabase.from('positive_actions').insert([
      {
        date: selectedDate,
        action,
        category,
      },
    ]);

    if (!error) {
      setAction('');
      setCategory('achievement');
      loadActions();
    }
  };

  const deleteAction = async (id: string) => {
    const { error } = await supabase.from('positive_actions').delete().eq('id', id);
    if (!error) loadActions();
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'achievement':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'habit':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'improvement':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Positive Actions</h1>
        <p className="text-gray-600 mt-1">Celebrate your wins and good habits</p>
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
        </div>

        <form onSubmit={addAction} className="space-y-4">
          <div className="flex gap-4">
            <input
              type="text"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              placeholder="What positive thing did you do? (e.g., Helped a colleague)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="achievement">Achievement</option>
              <option value="habit">Good Habit</option>
              <option value="improvement">Improvement</option>
            </select>
            <button
              type="submit"
              className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-3">
        {actions.length === 0 ? (
          <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 p-12 text-center">
            <Star className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No positive actions recorded for this date</p>
            <p className="text-sm text-gray-500 mt-1">Celebrate your wins above</p>
          </div>
        ) : (
          actions.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="bg-yellow-100 rounded-lg p-2">
                    <Star className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.action}</p>
                    <span
                      className={`inline-block mt-2 px-3 py-1 text-xs font-medium rounded-full border ${getCategoryColor(
                        item.category
                      )}`}
                    >
                      {item.category}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deleteAction(item.id)}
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
