import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { getUserId, getUsername, setUsername, generatePartyCode, setCurrentPartyId } from '../lib/userManager';
import { Users, Copy, Check, LogOut } from 'lucide-react';

interface Party {
  id: string;
  party_code: string;
  name: string;
  creator_id: string;
  created_at: string;
}

export default function Party() {
  const [party, setParty] = useState<Party | null>(null);
  const [partyCode, setPartyCode] = useState('');
  const [partyName, setPartyName] = useState('');
  const [username, setUsernameLocal] = useState(getUsername());
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const userId = getUserId();

  const createParty = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const code = generatePartyCode();
      const { data, error: createError } = await supabase
        .from('parties')
        .insert([
          {
            party_code: code,
            name: partyName || 'My Party',
            creator_id: userId,
          },
        ])
        .select();

      if (createError) throw createError;
      if (data && data[0]) {
        const newParty = data[0];
        setParty(newParty);
        setPartyCode(code);

        // Add creator as first member
        await supabase.from('party_members').insert([
          {
            party_id: newParty.id,
            user_id: userId,
            username: username,
          },
        ]);

        setCurrentPartyId(newParty.id);
        setPartyName('');
      }
    } catch (err) {
      setError('Failed to create party. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const joinParty = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const code = joinCode.toUpperCase();
      const { data: partyData, error: fetchError } = await supabase
        .from('parties')
        .select('*')
        .eq('party_code', code)
        .maybeSingle();

      if (fetchError) throw fetchError;
      if (!partyData) {
        setError('Party code not found. Please check and try again.');
        setLoading(false);
        return;
      }

      // Add member to party
      const { error: joinError } = await supabase.from('party_members').insert([
        {
          party_id: partyData.id,
          user_id: userId,
          username: username,
        },
      ]);

      if (joinError) {
        if (joinError.message.includes('duplicate')) {
          setError('You are already a member of this party.');
        } else {
          throw joinError;
        }
      } else {
        setParty(partyData);
        setPartyCode(partyData.party_code);
        setCurrentPartyId(partyData.id);
        setJoinCode('');
        loadMembers(partyData.id);
      }
    } catch (err) {
      setError('Failed to join party. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMembers = async (partyId: string) => {
    const { data } = await supabase
      .from('party_members')
      .select('*')
      .eq('party_id', partyId)
      .order('joined_at', { ascending: true });

    if (data) setMembers(data);
  };

  const copyCode = () => {
    if (partyCode) {
      navigator.clipboard.writeText(partyCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const leaveParty = async () => {
    try {
      const { error } = await supabase
        .from('party_members')
        .delete()
        .eq('party_id', party?.id)
        .eq('user_id', userId);

      if (error) throw error;
      setParty(null);
      setPartyCode('');
      setMembers([]);
      setCurrentPartyId(null);
    } catch (err) {
      setError('Failed to leave party.');
      console.error(err);
    }
  };

  const updateUsername = async () => {
    setUsername(username);
    setUsernameLocal(username);

    // Update in party members if in a party
    if (party) {
      try {
        await supabase
          .from('party_members')
          .update({ username })
          .eq('party_id', party.id)
          .eq('user_id', userId);

        loadMembers(party.id);
      } catch (err) {
        console.error('Failed to update username:', err);
      }
    }
  };

  if (party) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Party</h1>
          <p className="text-gray-600 mt-1">Share and view data with your party members</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Party Details</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Party Name</p>
                <p className="text-lg font-medium text-gray-900">{party.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Party Code</p>
                <div className="flex gap-2 items-center">
                  <code className="bg-white px-4 py-2 rounded-lg font-mono font-bold text-blue-600 flex-1 border border-blue-200">
                    {partyCode}
                  </code>
                  <button
                    onClick={copyCode}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Profile</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsernameLocal(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={updateUsername}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Update
                  </button>
                </div>
              </div>
              <button
                onClick={leaveParty}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors w-full justify-center"
              >
                <LogOut className="w-4 h-4" />
                Leave Party
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Party Members ({members.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.map((member) => (
              <div key={member.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {member.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{member.username}</p>
                    <p className="text-xs text-gray-500">
                      Joined {new Date(member.joined_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Party</h1>
        <p className="text-gray-600 mt-1">Create or join a party to share data with others</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Create a New Party</h2>
          <form onSubmit={createParty} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Party Name</label>
              <input
                type="text"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                placeholder="e.g., Study Group"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Your Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsernameLocal(e.target.value)}
                placeholder="What should others call you?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition-colors w-full justify-center"
            >
              <Users className="w-4 h-4" />
              Create Party
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Join Existing Party</h2>
          <form onSubmit={joinParty} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Party Code</label>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="e.g., ABC123"
                maxLength={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono font-bold text-lg text-center"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Your Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsernameLocal(e.target.value)}
                placeholder="What should others call you?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition-colors w-full justify-center"
            >
              <Users className="w-4 h-4" />
              Join Party
            </button>
          </form>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-blue-50 rounded-xl border border-blue-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-2">How Party Works</h3>
        <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
          <li>Create a new party or join an existing one using a 6-character code</li>
          <li>Share the party code with friends, classmates, or teammates</li>
          <li>View everyone's study sessions, activities, reflections, and goals</li>
          <li>Compare progress and motivate each other</li>
          <li>Leave anytime without affecting other members</li>
        </ul>
      </div>
    </div>
  );
}
