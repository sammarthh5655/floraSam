import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { getCurrentPartyId, getUserId } from '../lib/userManager';
import { BookOpen, Activity, Star, Lightbulb, Users } from 'lucide-react';

interface PartyMember {
  id: string;
  user_id: string;
  username: string;
  joined_at: string;
}

interface StudySession {
  id: string;
  user_id: string;
  username: string;
  subject: string;
  duration: number;
  date: string;
}

interface ActivityItem {
  id: string;
  user_id: string;
  username: string;
  activity: string;
  completed: boolean;
  date: string;
}

interface AchievementItem {
  id: string;
  user_id: string;
  username: string;
  action: string;
  date: string;
}

export default function PartyDashboard() {
  const [members, setMembers] = useState<PartyMember[]>([]);
  const [studies, setStudies] = useState<StudySession[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const partyId = getCurrentPartyId();
  const currentUserId = getUserId();

  useEffect(() => {
    if (!partyId) return;
    loadPartyData();
    const interval = setInterval(loadPartyData, 5000);
    return () => clearInterval(interval);
  }, [partyId]);

  const loadPartyData = async () => {
    if (!partyId) return;

    try {
      // Get party members
      const { data: membersData } = await supabase
        .from('party_members')
        .select('*')
        .eq('party_id', partyId)
        .order('joined_at', { ascending: true });

      if (membersData) {
        setMembers(membersData);
      }

      // Get user IDs from party members
      const userIds = membersData?.map((m) => m.user_id) || [];

      if (userIds.length === 0) {
        setLoading(false);
        return;
      }

      // Get studies from all party members
      const { data: studiesData } = await supabase
        .from('study_entries')
        .select('*')
        .in('id', userIds.length > 0 ? ['1'] : []);

      // We need to fetch all studies and filter by user_id, since Supabase doesn't support IN with text fields directly
      const { data: allStudies } = await supabase.from('study_entries').select('*');

      const partyStudies = allStudies
        ?.filter((s) => userIds.includes(s.user_id || ''))
        .map((s) => ({
          ...s,
          username: membersData?.find((m) => m.user_id === s.user_id)?.username || 'Unknown',
        })) as StudySession[];

      setStudies(partyStudies || []);

      // Get activities from all party members
      const { data: allActivities } = await supabase.from('daily_activities').select('*');
      const partyActivities = allActivities
        ?.filter((a) => userIds.includes(a.user_id || ''))
        .map((a) => ({
          ...a,
          username: membersData?.find((m) => m.user_id === a.user_id)?.username || 'Unknown',
        })) as ActivityItem[];

      setActivities(partyActivities || []);

      // Get positive actions from all party members
      const { data: allActions } = await supabase.from('positive_actions').select('*');
      const partyAchievements = allActions
        ?.filter((a) => userIds.includes(a.user_id || ''))
        .map((a) => ({
          ...a,
          username: membersData?.find((m) => m.user_id === a.user_id)?.username || 'Unknown',
        })) as AchievementItem[];

      setAchievements(partyAchievements || []);
    } catch (error) {
      console.error('Error loading party data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!partyId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Party Dashboard</h1>
          <p className="text-gray-600 mt-1">View all party members' productivity data</p>
        </div>

        <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-6 text-center">
          <p className="text-yellow-800">
            You are not currently in a party. Go to the Party section to create or join one!
          </p>
        </div>
      </div>
    );
  }

  const filteredStudies = selectedMember ? studies.filter((s) => s.user_id === selectedMember) : studies;
  const filteredActivities = selectedMember
    ? activities.filter((a) => a.user_id === selectedMember)
    : activities;
  const filteredAchievements = selectedMember
    ? achievements.filter((a) => a.user_id === selectedMember)
    : achievements;

  const totalStudyTime = filteredStudies.reduce((sum, s) => sum + (s.duration || 0), 0);
  const completedActivities = filteredActivities.filter((a) => a.completed).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Party Dashboard</h1>
        <p className="text-gray-600 mt-1">View and compare productivity with party members</p>
      </div>

      {loading && <div className="text-center text-gray-600">Loading party data...</div>}

      {!loading && (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-4 mb-4">
              <Users className="w-6 h-6 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-900">Party Members ({members.length})</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              <button
                onClick={() => setSelectedMember(null)}
                className={`p-4 rounded-lg border-2 transition-all text-center ${
                  selectedMember === null
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-sm font-medium text-gray-900">All Members</div>
              </button>
              {members.map((member) => (
                <button
                  key={member.id}
                  onClick={() => setSelectedMember(member.user_id)}
                  className={`p-4 rounded-lg border-2 transition-all text-center ${
                    selectedMember === member.user_id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-white font-bold text-xs">
                      {member.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-gray-900">{member.username}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 p-6">
              <div className="flex items-center gap-3 mb-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">Study Time</span>
              </div>
              <p className="text-3xl font-bold text-blue-900">
                {Math.floor(totalStudyTime / 60)}h {totalStudyTime % 60}m
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 p-6">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-700">Activities</span>
              </div>
              <p className="text-3xl font-bold text-green-900">
                {completedActivities}/{filteredActivities.length}
              </p>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl border border-yellow-200 p-6">
              <div className="flex items-center gap-3 mb-2">
                <Star className="w-5 h-5 text-yellow-600" />
                <span className="text-sm font-medium text-yellow-700">Achievements</span>
              </div>
              <p className="text-3xl font-bold text-yellow-900">{filteredAchievements.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Study Sessions</h3>
              <div className="space-y-3">
                {filteredStudies.slice(0, 8).length === 0 ? (
                  <p className="text-gray-500 text-sm">No study sessions recorded</p>
                ) : (
                  filteredStudies.slice(0, 8).map((study) => (
                    <div key={study.id} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex gap-2 items-center mb-1">
                            {study.user_id !== currentUserId && (
                              <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                {study.username}
                              </span>
                            )}
                            <p className="font-medium text-gray-900">{study.subject}</p>
                          </div>
                          <p className="text-sm text-gray-600">{study.topic}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(study.date).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="text-sm font-medium text-blue-600">
                          {Math.floor(study.duration / 60)}h {study.duration % 60}m
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
              <div className="space-y-3">
                {filteredAchievements.slice(0, 8).length === 0 ? (
                  <p className="text-gray-500 text-sm">No achievements recorded</p>
                ) : (
                  filteredAchievements.slice(0, 8).map((achievement) => (
                    <div key={achievement.id} className="border-l-4 border-yellow-500 pl-4 py-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex gap-2 items-center mb-1">
                            {achievement.user_id !== currentUserId && (
                              <span className="text-xs font-medium bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                                {achievement.username}
                              </span>
                            )}
                            <p className="font-medium text-gray-900">{achievement.action}</p>
                          </div>
                          <p className="text-xs text-gray-500">
                            {new Date(achievement.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
