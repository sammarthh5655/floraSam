/*
  # Personal Productivity Database Schema

  1. New Tables
    - `study_entries`
      - `id` (uuid, primary key)
      - `date` (date) - when the study session occurred
      - `subject` (text) - subject studied
      - `topic` (text) - specific topic covered
      - `duration` (integer) - duration in minutes
      - `created_at` (timestamptz)
    
    - `daily_activities`
      - `id` (uuid, primary key)
      - `date` (date) - activity date
      - `activity` (text) - description of activity/task
      - `completed` (boolean) - completion status
      - `created_at` (timestamptz)
    
    - `positive_actions`
      - `id` (uuid, primary key)
      - `date` (date) - when the positive action occurred
      - `action` (text) - description of achievement/good habit
      - `category` (text) - type of positive action
      - `created_at` (timestamptz)
    
    - `reflections`
      - `id` (uuid, primary key)
      - `date` (date) - reflection date
      - `went_well` (text) - what went well today
      - `can_improve` (text) - what can be improved
      - `mood` (text) - mood level
      - `energy_level` (text) - energy level
      - `created_at` (timestamptz)
    
    - `goals`
      - `id` (uuid, primary key)
      - `title` (text) - goal title
      - `description` (text) - goal description
      - `type` (text) - short-term or long-term
      - `completed` (boolean) - completion status
      - `target_date` (date) - target completion date
      - `created_at` (timestamptz)
    
    - `todos`
      - `id` (uuid, primary key)
      - `title` (text) - todo title
      - `completed` (boolean) - completion status
      - `date` (date) - scheduled date
      - `priority` (text) - priority level
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on all tables
    - Add policies allowing public access (no auth required)
*/

CREATE TABLE IF NOT EXISTS study_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  subject text NOT NULL,
  topic text NOT NULL,
  duration integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daily_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  activity text NOT NULL,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS positive_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  action text NOT NULL,
  category text DEFAULT 'general',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL UNIQUE DEFAULT CURRENT_DATE,
  went_well text DEFAULT '',
  can_improve text DEFAULT '',
  mood text DEFAULT 'neutral',
  energy_level text DEFAULT 'medium',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  type text NOT NULL,
  completed boolean DEFAULT false,
  target_date date,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS todos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  completed boolean DEFAULT false,
  date date NOT NULL DEFAULT CURRENT_DATE,
  priority text DEFAULT 'medium',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE study_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE positive_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reflections ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to study_entries"
  ON study_entries FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to study_entries"
  ON study_entries FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to study_entries"
  ON study_entries FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to study_entries"
  ON study_entries FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to daily_activities"
  ON daily_activities FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to daily_activities"
  ON daily_activities FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to daily_activities"
  ON daily_activities FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to daily_activities"
  ON daily_activities FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to positive_actions"
  ON positive_actions FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to positive_actions"
  ON positive_actions FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to positive_actions"
  ON positive_actions FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to positive_actions"
  ON positive_actions FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to reflections"
  ON reflections FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to reflections"
  ON reflections FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to reflections"
  ON reflections FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to reflections"
  ON reflections FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to goals"
  ON goals FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to goals"
  ON goals FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to goals"
  ON goals FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to goals"
  ON goals FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to todos"
  ON todos FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to todos"
  ON todos FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to todos"
  ON todos FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to todos"
  ON todos FOR DELETE
  TO public
  USING (true);