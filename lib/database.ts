type Table<Row, Insert = Row> = { Row: Row; Insert: Insert; Update: Partial<Insert>; Relationships: [] };

export type Database = {
  public: {
    Tables: {
      day_progress: Table<{ day: string; done_at: string }, { day: string }>;
      goal_progress: Table<{ goal_id: string; done_at: string }, { goal_id: string }>;
      notes: Table<{ id: string; body: string; updated_at: string }>;
      private_content: Table<{ key: string; value: unknown }>;
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
  };
};
