export interface Coach {
  id: string;
  name: string;
  is_head_coach: boolean;
  created_at: string;
}

export interface Player {
  id: string;
  name: string;
  jersey_number: number | null;
  is_active: boolean;
  created_at: string;
}

export interface Round {
  id: string;
  round_number: number;
  date: string | null;
  opponent: string | null;
  created_at: string;
}

export interface Feedback {
  id: string;
  coach_id: string;
  player_id: string;
  round_id: string;
  feedback_text: string;
  created_at: string;
  updated_at: string;
}

export interface PlayerSummary {
  id: string;
  round_id: string;
  player_id: string;
  summary_text: string;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      coaches: {
        Row: Coach;
        Insert: Omit<Coach, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<Coach, 'id'>>;
      };
      players: {
        Row: Player;
        Insert: Omit<Player, 'id' | 'created_at' | 'is_active'> & { id?: string; created_at?: string; is_active?: boolean };
        Update: Partial<Omit<Player, 'id'>>;
      };
      rounds: {
        Row: Round;
        Insert: Omit<Round, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<Round, 'id'>>;
      };
      feedback: {
        Row: Feedback;
        Insert: Omit<Feedback, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Feedback, 'id'>>;
      };
      player_summaries: {
        Row: PlayerSummary;
        Insert: Omit<PlayerSummary, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<PlayerSummary, 'id'>>;
      };
    };
  };
}
