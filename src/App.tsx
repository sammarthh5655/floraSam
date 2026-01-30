import { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  CheckSquare,
  Activity,
  Star,
  Lightbulb,
  Target,
  Calendar,
  TrendingUp,
  Download,
  Menu,
  X,
  Users,
  Share2,
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import StudyTracker from './components/StudyTracker';
import TodoList from './components/TodoList';
import ActivitiesTracker from './components/ActivitiesTracker';
import PositiveActions from './components/PositiveActions';
import Reflection from './components/Reflection';
import Goals from './components/Goals';
import CalendarView from './components/CalendarView';
import Progress from './components/Progress';
import Suggestions from './components/Suggestions';
import PDFExport from './components/PDFExport';
import Party from './components/Party';
import PartyDashboard from './components/PartyDashboard';

type View =
  | 'dashboard'
  | 'study'
  | 'todos'
  | 'activities'
  | 'actions'
  | 'reflection'
  | 'goals'
  | 'calendar'
  | 'progress'
  | 'suggestions'
  | 'export'
  | 'party'
  | 'party-dashboard';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'text-blue-600' },
    { id: 'study', label: 'Study Tracker', icon: BookOpen, color: 'text-blue-600' },
    { id: 'todos', label: 'To-Do List', icon: CheckSquare, color: 'text-purple-600' },
    { id: 'activities', label: 'Activities', icon: Activity, color: 'text-green-600' },
    { id: 'actions', label: 'Positive Actions', icon: Star, color: 'text-yellow-600' },
    { id: 'reflection', label: 'Reflection', icon: Lightbulb, color: 'text-orange-600' },
    { id: 'goals', label: 'Goals', icon: Target, color: 'text-teal-600' },
    { id: 'calendar', label: 'Calendar', icon: Calendar, color: 'text-indigo-600' },
    { id: 'progress', label: 'Progress', icon: TrendingUp, color: 'text-green-600' },
    { id: 'suggestions', label: 'Suggestions', icon: Lightbulb, color: 'text-yellow-600' },
    { id: 'export', label: 'Export PDF', icon: Download, color: 'text-gray-600' },
    { id: 'party', label: 'Party', icon: Users, color: 'text-pink-600' },
    { id: 'party-dashboard', label: 'Party Dashboard', icon: Share2, color: 'text-rose-600' },
  ];

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'study':
        return <StudyTracker />;
      case 'todos':
        return <TodoList />;
      case 'activities':
        return <ActivitiesTracker />;
      case 'actions':
        return <PositiveActions />;
      case 'reflection':
        return <Reflection />;
      case 'goals':
        return <Goals />;
      case 'calendar':
        return <CalendarView />;
      case 'progress':
        return <Progress />;
      case 'suggestions':
        return <Suggestions />;
      case 'export':
        return <PDFExport />;
      case 'party':
        return <Party />;
      case 'party-dashboard':
        return <PartyDashboard />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40 px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Productivity Hub</h1>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden transition-opacity ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-40 transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
            Productivity Hub
          </h1>
          <p className="text-sm text-gray-600 mt-1">Track, Reflect, Improve</p>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-100px)]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id as View);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? item.color : 'text-gray-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">{renderView()}</div>
      </main>
    </div>
  );
}

export default App;
