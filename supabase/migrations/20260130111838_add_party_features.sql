/*
  # Add Party/Group Features

  1. New Tables
    - `parties`
      - `id` (uuid, primary key)
      - `party_code` (text, unique) - unique 6-character code to join
      - `name` (text) - party name
      - `creator_id` (text) - user who created the party
      - `created_at` (timestamptz)
    
    - `party_members`
      - `id` (uuid, primary key)
      - `party_id` (uuid, foreign key) - reference to parties table
      - `user_id` (text) - unique identifier of the user
      - `username` (text) - display name of the user
      - `joined_at` (timestamptz)
  
  2. Security
    - Enable RLS on all tables
    - Add policies allowing public access
*/

CREATE TABLE IF NOT EXISTS parties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  party_code text UNIQUE NOT NULL,
  name text NOT NULL,
  creator_id text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS party_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id uuid NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  username text NOT NULL,
  joined_at timestamptz DEFAULT now(),
  UNIQUE(party_id, user_id)
);

ALTER TABLE parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE party_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to parties"
  ON parties FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to parties"
  ON parties FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to parties"
  ON parties FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to parties"
  ON parties FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to party_members"
  ON party_members FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to party_members"
  ON party_members FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to party_members"
  ON party_members FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to party_members"
  ON party_members FOR DELETE
  TO public
  USING (true);