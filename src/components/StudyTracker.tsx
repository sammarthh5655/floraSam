import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { StudyEntry } from '../types';
import { BookOpen, Plus, Trash2 } from 'lucide-react';

export default function StudyTracker() {
  const [entries, setEntries] = useState<StudyEntry[]>([]);
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadEntries();
  }, [selectedDate]);

  const loadEntries = async () => {
    const { data } = await supabase
      .from('study_entries')
      .select('*')
      .eq('date', selectedDate)
      .order('created_at', { ascending: false });

    if (data) setEntries(data);
  };

  const addEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !topic || !duration) return;

    const { error } = await supabase.from('study_entries').insert([
      {
        date: selectedDate,
        subject,
        topic,
        duration: parseInt(duration),
      },
    ]);

    if (!error) {
      setSubject('');
      setTopic('');
      setDuration('');
      loadEntries();
    }
  };

  const deleteEntry = async (id: string) => {
    const { error } = await supabase.from('study_entries').delete().eq('id', id);
    if (!error) loadEntries();
  };

  const totalTime = entries.reduce((sum, entry) => sum + entry.duration, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Study Tracker</h1>
        <p className="text-gray-600 mt-1">Log your study sessions</p>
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
          {totalTime > 0 && (
            <div className="ml-auto bg-blue-50 px-4 py-2 rounded-lg">
              <span className="text-sm text-blue-700 font-medium">
                Total: {Math.floor(totalTime / 60)}h {totalTime % 60}m
              </span>
            </div>
          )}
        </div>

        <form onSubmit={addEntry} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Mathematics"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Calculus - Derivatives"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="60"
                min="1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Study Session
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {entries.length === 0 ? (
          <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No study sessions recorded for this date</p>
            <p className="text-sm text-gray-500 mt-1">Add your first entry above</p>
          </div>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 rounded-lg p-2">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{entry.subject}</h3>
                      <p className="text-sm text-gray-600">{entry.topic}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-blue-600">
                    {Math.floor(entry.duration / 60)}h {entry.duration % 60}m
                  </span>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-red-600 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
