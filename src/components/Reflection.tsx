import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Reflection as ReflectionType } from '../types';
import { Lightbulb, Save, Smile, Meh, Frown, Zap, Battery, BatteryMedium } from 'lucide-react';

export default function Reflection() {
  const [reflection, setReflection] = useState<ReflectionType | null>(null);
  const [wentWell, setWentWell] = useState('');
  const [canImprove, setCanImprove] = useState('');
  const [mood, setMood] = useState('neutral');
  const [energyLevel, setEnergyLevel] = useState('medium');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadReflection();
  }, [selectedDate]);

  const loadReflection = async () => {
    const { data } = await supabase
      .from('reflections')
      .select('*')
      .eq('date', selectedDate)
      .maybeSingle();

    if (data) {
      setReflection(data);
      setWentWell(data.went_well);
      setCanImprove(data.can_improve);
      setMood(data.mood);
      setEnergyLevel(data.energy_level);
    } else {
      setReflection(null);
      setWentWell('');
      setCanImprove('');
      setMood('neutral');
      setEnergyLevel('medium');
    }
  };

  const saveReflection = async (e: React.FormEvent) => {
    e.preventDefault();

    if (reflection) {
      const { error } = await supabase
        .from('reflections')
        .update({
          went_well: wentWell,
          can_improve: canImprove,
          mood,
          energy_level: energyLevel,
        })
        .eq('id', reflection.id);

      if (!error) loadReflection();
    } else {
      const { error } = await supabase.from('reflections').insert([
        {
          date: selectedDate,
          went_well: wentWell,
          can_improve: canImprove,
          mood,
          energy_level: energyLevel,
        },
      ]);

      if (!error) loadReflection();
    }
  };

  const getMoodIcon = (moodType: string) => {
    switch (moodType) {
      case 'happy':
        return <Smile className="w-6 h-6 text-green-600" />;
      case 'sad':
        return <Frown className="w-6 h-6 text-red-600" />;
      default:
        return <Meh className="w-6 h-6 text-yellow-600" />;
    }
  };

  const getEnergyIcon = (energy: string) => {
    switch (energy) {
      case 'high':
        return <Zap className="w-6 h-6 text-green-600" />;
      case 'low':
        return <Battery className="w-6 h-6 text-red-600" />;
      default:
        return <BatteryMedium className="w-6 h-6 text-yellow-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Daily Reflection</h1>
        <p className="text-gray-600 mt-1">Reflect on your day and plan for improvement</p>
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

        <form onSubmit={saveReflection} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                How do you feel?
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['happy', 'neutral', 'sad'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      mood === m
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      {getMoodIcon(m)}
                      <span className="text-sm font-medium capitalize">{m}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Energy Level
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['high', 'medium', 'low'].map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setEnergyLevel(e)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      energyLevel === e
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      {getEnergyIcon(e)}
                      <span className="text-sm font-medium capitalize">{e}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What went well today?
            </label>
            <textarea
              value={wentWell}
              onChange={(e) => setWentWell(e.target.value)}
              placeholder="Reflect on the positive aspects of your day..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What can you improve tomorrow?
            </label>
            <textarea
              value={canImprove}
              onChange={(e) => setCanImprove(e.target.value)}
              placeholder="Think about areas for improvement..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={4}
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors w-full md:w-auto"
          >
            <Save className="w-4 h-4" />
            Save Reflection
          </button>
        </form>
      </div>

      {reflection && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
          <div className="flex items-start gap-3">
            <Lightbulb className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Reflection saved!</h3>
              <p className="text-sm text-gray-700">
                Keep reflecting daily to track your growth and identify patterns in your
                productivity and well-being.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
