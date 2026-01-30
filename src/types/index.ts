export interface StudyEntry {
  id: string;
  date: string;
  subject: string;
  topic: string;
  duration: number;
  created_at: string;
  user_id?: string;
}

export interface DailyActivity {
  id: string;
  date: string;
  activity: string;
  completed: boolean;
  created_at: string;
}

export interface PositiveAction {
  id: string;
  date: string;
  action: string;
  category: string;
  created_at: string;
}

export interface Reflection {
  id: string;
  date: string;
  went_well: string;
  can_improve: string;
  mood: string;
  energy_level: string;
  created_at: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  type: 'short-term' | 'long-term';
  completed: boolean;
  target_date: string | null;
  created_at: string;
}

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  date: string;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
}
