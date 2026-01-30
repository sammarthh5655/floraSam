import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Lightbulb, TrendingUp, AlertCircle, Target } from 'lucide-react';

interface Suggestion {
  type: 'improvement' | 'strength' | 'warning' | 'goal';
  title: string;
  message: string;
}

export default function Suggestions() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateSuggestions();
  }, []);

  const generateSuggestions = async () => {
    setLoading(true);
    const newSuggestions: Suggestion[] = [];

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];

    const [studies, todos, reflections, goals, activities] = await Promise.all([
      supabase.from('study_entries').select('*').gte('date', sevenDaysAgoStr),
      supabase.from('todos').select('*').gte('date', sevenDaysAgoStr),
      supabase.from('reflections').select('*').gte('date', sevenDaysAgoStr),
      supabase.from('goals').select('*').eq('completed', false),
      supabase.from('positive_actions').select('*').gte('date', sevenDaysAgoStr),
    ]);

    if (studies.data) {
      const totalTime = studies.data.reduce((sum, s) => sum + s.duration, 0);
      const avgPerDay = totalTime / 7;

      if (avgPerDay < 60) {
        newSuggestions.push({
          type: 'improvement',
          title: 'Increase Study Time',
          message: `You're averaging ${Math.round(avgPerDay)} minutes per day. Try to reach at least 1 hour daily for better progress.`,
        });
      } else if (avgPerDay > 180) {
        newSuggestions.push({
          type: 'strength',
          title: 'Excellent Study Habits',
          message: `You're studying ${Math.round(avgPerDay)} minutes daily on average. Keep up the amazing work!`,
        });
      }

      const subjectCounts: { [key: string]: number } = {};
      studies.data.forEach((s) => {
        subjectCounts[s.subject] = (subjectCounts[s.subject] || 0) + s.duration;
      });

      const subjects = Object.entries(subjectCounts).sort((a, b) => b[1] - a[1]);
      if (subjects.length > 1) {
        const mostStudied = subjects[0][0];
        const leastStudied = subjects[subjects.length - 1][0];
        const ratio = subjects[0][1] / subjects[subjects.length - 1][1];

        if (ratio > 3) {
          newSuggestions.push({
            type: 'improvement',
            title: 'Balance Your Studies',
            message: `You're focusing heavily on ${mostStudied}. Consider spending more time on ${leastStudied} for better balance.`,
          });
        }
      }
    }

    if (todos.data) {
      const completionRate =
        (todos.data.filter((t) => t.completed).length / todos.data.length) * 100;

      if (completionRate < 50) {
        newSuggestions.push({
          type: 'warning',
          title: 'Low Task Completion',
          message: `You're completing ${Math.round(completionRate)}% of tasks. Try breaking tasks into smaller, manageable pieces.`,
        });
      } else if (completionRate > 80) {
        newSuggestions.push({
          type: 'strength',
          title: 'Great Task Management',
          message: `${Math.round(completionRate)}% completion rate! You're excellent at following through on tasks.`,
        });
      }
    }

    if (reflections.data && reflections.data.length < 3) {
      newSuggestions.push({
        type: 'improvement',
        title: 'Reflect More Often',
        message: 'Daily reflection helps identify patterns and areas for improvement. Try to reflect at least once a day.',
      });
    }

    if (goals.data && goals.data.length === 0) {
      newSuggestions.push({
        type: 'goal',
        title: 'Set Some Goals',
        message: 'Having clear goals helps maintain focus and motivation. Consider setting both short-term and long-term goals.',
      });
    } else if (goals.data && goals.data.length > 10) {
      newSuggestions.push({
        type: 'warning',
        title: 'Too Many Active Goals',
        message: `You have ${goals.data.length} active goals. Consider focusing on fewer goals for better results.`,
      });
    }

    if (activities.data && activities.data.length > 15) {
      newSuggestions.push({
        type: 'strength',
        title: 'Celebrating Wins',
        message: `You've logged ${activities.data.length} positive actions this week! Acknowledging achievements boosts motivation.`,
      });
    }

    const moodData = reflections.data?.map((r) => r.mood) || [];
    const sadCount = moodData.filter((m) => m === 'sad').length;
    if (sadCount > 3) {
      newSuggestions.push({
        type: 'warning',
        title: 'Monitor Your Well-being',
        message: 'You\'ve reported feeling sad frequently. Consider taking breaks and practicing self-care.',
      });
    }

    if (newSuggestions.length === 0) {
      newSuggestions.push({
        type: 'strength',
        title: 'Keep Going!',
        message: 'You\'re doing great! Keep logging your activities to get personalized insights.',
      });
    }

    setSuggestions(newSuggestions);
    setLoading(false);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'improvement':
        return <TrendingUp className="w-6 h-6 text-blue-600" />;
      case 'strength':
        return <Target className="w-6 h-6 text-green-600" />;
      case 'warning':
        return <AlertCircle className="w-6 h-6 text-red-600" />;
      case 'goal':
        return <Target className="w-6 h-6 text-teal-600" />;
      default:
        return <Lightbulb className="w-6 h-6 text-yellow-600" />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'improvement':
        return 'bg-blue-50 border-blue-200';
      case 'strength':
        return 'bg-green-50 border-green-200';
      case 'warning':
        return 'bg-red-50 border-red-200';
      case 'goal':
        return 'bg-teal-50 border-teal-200';
      default:
        return 'bg-yellow-50 border-yellow-200';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Smart Suggestions</h1>
        <p className="text-gray-600 mt-1">Personalized insights based on your activities</p>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="text-gray-600 mt-4">Analyzing your data...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`rounded-xl shadow-sm border-2 p-6 ${getColor(suggestion.type)}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">{getIcon(suggestion.type)}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 text-lg mb-2">
                    {suggestion.title}
                  </h3>
                  <p className="text-gray-700">{suggestion.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-xl shadow-lg p-6 text-white">
        <h3 className="font-semibold text-lg mb-2">How Suggestions Work</h3>
        <p className="text-sm opacity-90">
          Our smart suggestion system analyzes your study patterns, task completion rates, mood
          trends, and goal progress over the past 7 days to provide personalized recommendations for
          improvement.
        </p>
      </div>
    </div>
  );
}
