import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Goal } from '../types';
import { Target, Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'short-term' | 'long-term'>('short-term');
  const [targetDate, setTargetDate] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');

  useEffect(() => {
    loadGoals();
  }, [filter]);

  const loadGoals = async () => {
    let query = supabase.from('goals').select('*').order('created_at', { ascending: false });

    if (filter === 'active') {
      query = query.eq('completed', false);
    } else if (filter === 'completed') {
      query = query.eq('completed', true);
    }

    const { data } = await query;
    if (data) setGoals(data);
  };

  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const { error } = await supabase.from('goals').insert([
      {
        title,
        description,
        type,
        target_date: targetDate || null,
        completed: false,
      },
    ]);

    if (!error) {
      setTitle('');
      setDescription('');
      setType('short-term');
      setTargetDate('');
      loadGoals();
    }
  };

  const toggleGoal = async (id: string, completed: boolean) => {
    const { error } = await supabase
      .from('goals')
      .update({ completed: !completed })
      .eq('id', id);

    if (!error) loadGoals();
  };

  const deleteGoal = async (id: string) => {
    const { error } = await supabase.from('goals').delete().eq('id', id);
    if (!error) loadGoals();
  };

  const shortTermGoals = goals.filter((g) => g.type === 'short-term');
  const longTermGoals = goals.filter((g) => g.type === 'long-term');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Goals</h1>
        <p className="text-gray-600 mt-1">Set and track your short-term and long-term goals</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Goal</h2>
        <form onSubmit={addGoal} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Goal Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Learn React"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more details about your goal..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'short-term' | 'long-term')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="short-term">Short-term</option>
                <option value="long-term">Long-term</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Date (optional)
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Goal
          </button>
        </form>
      </div>

      <div className="flex gap-2">
        {(['active', 'completed', 'all'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Short-term Goals ({shortTermGoals.length})
          </h3>
          <div className="space-y-3">
            {shortTermGoals.length === 0 ? (
              <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 p-8 text-center">
                <Target className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 text-sm">No short-term goals</p>
              </div>
            ) : (
              shortTermGoals.map((goal) => (
                <div
                  key={goal.id}
                  className={`bg-white rounded-lg shadow-sm border p-4 ${
                    goal.completed ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleGoal(goal.id, goal.completed)}
                      className="flex-shrink-0 text-teal-600 hover:text-teal-700 mt-1"
                    >
                      {goal.completed ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <h4
                        className={`font-semibold ${
                          goal.completed ? 'line-through text-gray-500' : 'text-gray-900'
                        }`}
                      >
                        {goal.title}
                      </h4>
                      {goal.description && (
                        <p className="text-sm text-gray-600 mt-1">{goal.description}</p>
                      )}
                      {goal.target_date && (
                        <p className="text-xs text-gray-500 mt-2">
                          Target: {new Date(goal.target_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteGoal(goal.id)}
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

        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Long-term Goals ({longTermGoals.length})
          </h3>
          <div className="space-y-3">
            {longTermGoals.length === 0 ? (
              <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 p-8 text-center">
                <Target className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 text-sm">No long-term goals</p>
              </div>
            ) : (
              longTermGoals.map((goal) => (
                <div
                  key={goal.id}
                  className={`bg-white rounded-lg shadow-sm border p-4 ${
                    goal.completed ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleGoal(goal.id, goal.completed)}
                      className="flex-shrink-0 text-teal-600 hover:text-teal-700 mt-1"
                    >
                      {goal.completed ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <h4
                        className={`font-semibold ${
                          goal.completed ? 'line-through text-gray-500' : 'text-gray-900'
                        }`}
                      >
                        {goal.title}
                      </h4>
                      {goal.description && (
                        <p className="text-sm text-gray-600 mt-1">{goal.description}</p>
                      )}
                      {goal.target_date && (
                        <p className="text-xs text-gray-500 mt-2">
                          Target: {new Date(goal.target_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteGoal(goal.id)}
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
      </div>
    </div>
  );
}
