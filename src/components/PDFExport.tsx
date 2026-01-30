import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Download, FileText } from 'lucide-react';

export default function PDFExport() {
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const exportToPDF = async () => {
    if (!startDate) {
      alert('Please select a start date');
      return;
    }

    setLoading(true);

    try {
      const [studies, todos, activities, actions, reflections, goals] = await Promise.all([
        supabase.from('study_entries').select('*').gte('date', startDate).lte('date', endDate),
        supabase.from('todos').select('*').gte('date', startDate).lte('date', endDate),
        supabase.from('daily_activities').select('*').gte('date', startDate).lte('date', endDate),
        supabase.from('positive_actions').select('*').gte('date', startDate).lte('date', endDate),
        supabase.from('reflections').select('*').gte('date', startDate).lte('date', endDate),
        supabase.from('goals').select('*'),
      ]);

      const html = generateHTMLReport(
        startDate,
        endDate,
        studies.data || [],
        todos.data || [],
        activities.data || [],
        actions.data || [],
        reflections.data || [],
        goals.data || []
      );

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 250);
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export report');
    } finally {
      setLoading(false);
    }
  };

  const generateHTMLReport = (
    start: string,
    end: string,
    studies: any[],
    todos: any[],
    activities: any[],
    actions: any[],
    reflections: any[],
    goals: any[]
  ) => {
    const totalStudyTime = studies.reduce((sum, s) => sum + s.duration, 0);
    const completedTasks = todos.filter((t) => t.completed).length;

    const subjectBreakdown: { [key: string]: number } = {};
    studies.forEach((s) => {
      subjectBreakdown[s.subject] = (subjectBreakdown[s.subject] || 0) + s.duration;
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Productivity Report</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
            color: #1f2937;
            line-height: 1.6;
          }
          h1 {
            color: #1e40af;
            border-bottom: 3px solid #1e40af;
            padding-bottom: 10px;
            margin-bottom: 30px;
          }
          h2 {
            color: #059669;
            margin-top: 30px;
            margin-bottom: 15px;
          }
          .summary {
            background: #f3f4f6;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .stat {
            display: inline-block;
            margin-right: 30px;
            margin-bottom: 10px;
          }
          .stat-label {
            font-size: 12px;
            color: #6b7280;
            text-transform: uppercase;
          }
          .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #1f2937;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
          }
          th, td {
            text-align: left;
            padding: 12px;
            border-bottom: 1px solid #e5e7eb;
          }
          th {
            background: #f9fafb;
            font-weight: 600;
            color: #374151;
          }
          .entry {
            margin-bottom: 15px;
            padding: 15px;
            background: #f9fafb;
            border-left: 4px solid #3b82f6;
            border-radius: 4px;
          }
          .entry-date {
            font-size: 12px;
            color: #6b7280;
            margin-bottom: 5px;
          }
          .entry-content {
            color: #1f2937;
          }
          @media print {
            body { padding: 20px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <h1>Productivity Report</h1>
        <p><strong>Period:</strong> ${new Date(start).toLocaleDateString()} - ${new Date(end).toLocaleDateString()}</p>

        <div class="summary">
          <div class="stat">
            <div class="stat-label">Total Study Time</div>
            <div class="stat-value">${Math.floor(totalStudyTime / 60)}h ${totalStudyTime % 60}m</div>
          </div>
          <div class="stat">
            <div class="stat-label">Tasks Completed</div>
            <div class="stat-value">${completedTasks}/${todos.length}</div>
          </div>
          <div class="stat">
            <div class="stat-label">Positive Actions</div>
            <div class="stat-value">${actions.length}</div>
          </div>
          <div class="stat">
            <div class="stat-label">Reflections</div>
            <div class="stat-value">${reflections.length}</div>
          </div>
        </div>

        ${
          Object.keys(subjectBreakdown).length > 0
            ? `
          <h2>Study Breakdown by Subject</h2>
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Time Spent</th>
              </tr>
            </thead>
            <tbody>
              ${Object.entries(subjectBreakdown)
                .map(
                  ([subject, time]) => `
                <tr>
                  <td>${subject}</td>
                  <td>${Math.floor(time / 60)}h ${time % 60}m</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        `
            : ''
        }

        ${
          studies.length > 0
            ? `
          <h2>Study Sessions</h2>
          ${studies
            .map(
              (s) => `
            <div class="entry">
              <div class="entry-date">${new Date(s.date).toLocaleDateString()}</div>
              <div class="entry-content">
                <strong>${s.subject}</strong> - ${s.topic} (${Math.floor(s.duration / 60)}h ${s.duration % 60}m)
              </div>
            </div>
          `
            )
            .join('')}
        `
            : ''
        }

        ${
          actions.length > 0
            ? `
          <h2>Positive Actions & Achievements</h2>
          ${actions
            .map(
              (a) => `
            <div class="entry">
              <div class="entry-date">${new Date(a.date).toLocaleDateString()}</div>
              <div class="entry-content">${a.action}</div>
            </div>
          `
            )
            .join('')}
        `
            : ''
        }

        ${
          reflections.length > 0
            ? `
          <h2>Daily Reflections</h2>
          ${reflections
            .map(
              (r) => `
            <div class="entry">
              <div class="entry-date">${new Date(r.date).toLocaleDateString()} - Mood: ${r.mood}, Energy: ${r.energy_level}</div>
              ${r.went_well ? `<div class="entry-content"><strong>What went well:</strong> ${r.went_well}</div>` : ''}
              ${r.can_improve ? `<div class="entry-content"><strong>Can improve:</strong> ${r.can_improve}</div>` : ''}
            </div>
          `
            )
            .join('')}
        `
            : ''
        }

        ${
          goals.length > 0
            ? `
          <h2>Goals</h2>
          <table>
            <thead>
              <tr>
                <th>Goal</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${goals
                .map(
                  (g) => `
                <tr>
                  <td>${g.title}</td>
                  <td>${g.type}</td>
                  <td>${g.completed ? '✓ Completed' : 'In Progress'}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        `
            : ''
        }

        <div style="margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 12px;">
          Generated on ${new Date().toLocaleString()}
        </div>
      </body>
      </html>
    `;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Export to PDF</h1>
        <p className="text-gray-600 mt-1">Download your productivity reports</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <button
            onClick={exportToPDF}
            disabled={loading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg transition-colors w-full md:w-auto"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Export to PDF
              </>
            )}
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-200 p-6">
        <div className="flex items-start gap-3">
          <FileText className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">What's Included in Your Report</h3>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>Study time summary and breakdown by subject</li>
              <li>Task completion statistics</li>
              <li>All study sessions with details</li>
              <li>Positive actions and achievements</li>
              <li>Daily reflections</li>
              <li>Current goals and their status</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-4">
        <p className="text-sm text-yellow-800">
          <strong>Tip:</strong> After clicking Export, a print dialog will open. You can save it as PDF
          or print directly from there.
        </p>
      </div>
    </div>
  );
}
