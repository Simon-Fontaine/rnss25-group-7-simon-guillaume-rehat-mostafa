export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      book_box_activity: {
        Row: {
          activity_type: Database["public"]["Enums"]["box_activity_type"];
          book_box_id: string | null;
          book_id: string | null;
          book_title: string | null;
          created_at: string | null;
          id: string;
          metadata: Json | null;
          user_id: string | null;
        };
        Insert: {
          activity_type: Database["public"]["Enums"]["box_activity_type"];
          book_box_id?: string | null;
          book_id?: string | null;
          book_title?: string | null;
          created_at?: string | null;
          id?: string;
          metadata?: Json | null;
          user_id?: string | null;
        };
        Update: {
          activity_type?: Database["public"]["Enums"]["box_activity_type"];
          book_box_id?: string | null;
          book_id?: string | null;
          book_title?: string | null;
          created_at?: string | null;
          id?: string;
          metadata?: Json | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "book_box_activity_book_box_id_fkey";
            columns: ["book_box_id"];
            isOneToOne: false;
            referencedRelation: "book_boxes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "book_box_activity_book_id_fkey";
            columns: ["book_id"];
            isOneToOne: false;
            referencedRelation: "books";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "book_box_activity_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      book_box_books: {
        Row: {
          book_box_id: string | null;
          book_id: string | null;
          condition: Database["public"]["Enums"]["book_condition"] | null;
          created_at: string | null;
          date_added: string | null;
          date_taken: string | null;
          donor_id: string | null;
          id: string;
          is_available: boolean | null;
          notes: string | null;
          taken_by_user_id: string | null;
        };
        Insert: {
          book_box_id?: string | null;
          book_id?: string | null;
          condition?: Database["public"]["Enums"]["book_condition"] | null;
          created_at?: string | null;
          date_added?: string | null;
          date_taken?: string | null;
          donor_id?: string | null;
          id?: string;
          is_available?: boolean | null;
          notes?: string | null;
          taken_by_user_id?: string | null;
        };
        Update: {
          book_box_id?: string | null;
          book_id?: string | null;
          condition?: Database["public"]["Enums"]["book_condition"] | null;
          created_at?: string | null;
          date_added?: string | null;
          date_taken?: string | null;
          donor_id?: string | null;
          id?: string;
          is_available?: boolean | null;
          notes?: string | null;
          taken_by_user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "book_box_books_book_box_id_fkey";
            columns: ["book_box_id"];
            isOneToOne: false;
            referencedRelation: "book_boxes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "book_box_books_book_id_fkey";
            columns: ["book_id"];
            isOneToOne: false;
            referencedRelation: "books";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "book_box_books_donor_id_fkey";
            columns: ["donor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "book_box_books_taken_by_user_id_fkey";
            columns: ["taken_by_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      book_boxes: {
        Row: {
          access_hours: string | null;
          address: string | null;
          capacity: number | null;
          contact_info: string | null;
          created_at: string | null;
          creator_id: string | null;
          description: string | null;
          id: string;
          images: string[] | null;
          is_active: boolean | null;
          is_verified: boolean | null;
          latitude: number;
          longitude: number;
          name: string;
          rules: string | null;
          updated_at: string | null;
        };
        Insert: {
          access_hours?: string | null;
          address?: string | null;
          capacity?: number | null;
          contact_info?: string | null;
          created_at?: string | null;
          creator_id?: string | null;
          description?: string | null;
          id?: string;
          images?: string[] | null;
          is_active?: boolean | null;
          is_verified?: boolean | null;
          latitude: number;
          longitude: number;
          name: string;
          rules?: string | null;
          updated_at?: string | null;
        };
        Update: {
          access_hours?: string | null;
          address?: string | null;
          capacity?: number | null;
          contact_info?: string | null;
          created_at?: string | null;
          creator_id?: string | null;
          description?: string | null;
          id?: string;
          images?: string[] | null;
          is_active?: boolean | null;
          is_verified?: boolean | null;
          latitude?: number;
          longitude?: number;
          name?: string;
          rules?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "book_boxes_creator_id_fkey";
            columns: ["creator_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      books: {
        Row: {
          authors: string[] | null;
          average_rating: number | null;
          categories: string[] | null;
          created_at: string | null;
          description: string | null;
          google_books_id: string | null;
          id: string;
          info_link: string | null;
          isbn_10: string | null;
          isbn_13: string | null;
          language: string | null;
          large_thumbnail_url: string | null;
          maturity_rating: string | null;
          page_count: number | null;
          popularity_score: number | null;
          preview_link: string | null;
          published_date: string | null;
          publisher: string | null;
          ratings_count: number | null;
          small_thumbnail_url: string | null;
          thumbnail_url: string | null;
          title: string;
          updated_at: string | null;
          user_average_rating: number | null;
          user_ratings_count: number | null;
        };
        Insert: {
          authors?: string[] | null;
          average_rating?: number | null;
          categories?: string[] | null;
          created_at?: string | null;
          description?: string | null;
          google_books_id?: string | null;
          id?: string;
          info_link?: string | null;
          isbn_10?: string | null;
          isbn_13?: string | null;
          language?: string | null;
          large_thumbnail_url?: string | null;
          maturity_rating?: string | null;
          page_count?: number | null;
          popularity_score?: number | null;
          preview_link?: string | null;
          published_date?: string | null;
          publisher?: string | null;
          ratings_count?: number | null;
          small_thumbnail_url?: string | null;
          thumbnail_url?: string | null;
          title: string;
          updated_at?: string | null;
          user_average_rating?: number | null;
          user_ratings_count?: number | null;
        };
        Update: {
          authors?: string[] | null;
          average_rating?: number | null;
          categories?: string[] | null;
          created_at?: string | null;
          description?: string | null;
          google_books_id?: string | null;
          id?: string;
          info_link?: string | null;
          isbn_10?: string | null;
          isbn_13?: string | null;
          language?: string | null;
          large_thumbnail_url?: string | null;
          maturity_rating?: string | null;
          page_count?: number | null;
          popularity_score?: number | null;
          preview_link?: string | null;
          published_date?: string | null;
          publisher?: string | null;
          ratings_count?: number | null;
          small_thumbnail_url?: string | null;
          thumbnail_url?: string | null;
          title?: string;
          updated_at?: string | null;
          user_average_rating?: number | null;
          user_ratings_count?: number | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          banner_url: string | null;
          bio: string | null;
          created_at: string | null;
          full_name: string | null;
          id: string;
          location: string | null;
          reading_goal_yearly: number | null;
          updated_at: string | null;
          username: string;
        };
        Insert: {
          avatar_url?: string | null;
          banner_url?: string | null;
          bio?: string | null;
          created_at?: string | null;
          full_name?: string | null;
          id: string;
          location?: string | null;
          reading_goal_yearly?: number | null;
          updated_at?: string | null;
          username: string;
        };
        Update: {
          avatar_url?: string | null;
          banner_url?: string | null;
          bio?: string | null;
          created_at?: string | null;
          full_name?: string | null;
          id?: string;
          location?: string | null;
          reading_goal_yearly?: number | null;
          updated_at?: string | null;
          username?: string;
        };
        Relationships: [];
      };
      reading_goals: {
        Row: {
          created_at: string | null;
          current_books: number | null;
          current_pages: number | null;
          id: string;
          target_books: number;
          target_pages: number | null;
          updated_at: string | null;
          user_id: string | null;
          year: number;
        };
        Insert: {
          created_at?: string | null;
          current_books?: number | null;
          current_pages?: number | null;
          id?: string;
          target_books: number;
          target_pages?: number | null;
          updated_at?: string | null;
          user_id?: string | null;
          year: number;
        };
        Update: {
          created_at?: string | null;
          current_books?: number | null;
          current_pages?: number | null;
          id?: string;
          target_books?: number;
          target_pages?: number | null;
          updated_at?: string | null;
          user_id?: string | null;
          year?: number;
        };
        Relationships: [
          {
            foreignKeyName: "reading_goals_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      user_books: {
        Row: {
          book_id: string | null;
          created_at: string | null;
          current_page: number | null;
          date_added: string | null;
          date_finished: string | null;
          date_started: string | null;
          id: string;
          is_favorite: boolean | null;
          list_type: Database["public"]["Enums"]["book_list_type"];
          notes: string | null;
          progress_percentage: number | null;
          rating: number | null;
          reading_status: Database["public"]["Enums"]["reading_status"] | null;
          review: string | null;
          updated_at: string | null;
          user_id: string | null;
        };
        Insert: {
          book_id?: string | null;
          created_at?: string | null;
          current_page?: number | null;
          date_added?: string | null;
          date_finished?: string | null;
          date_started?: string | null;
          id?: string;
          is_favorite?: boolean | null;
          list_type: Database["public"]["Enums"]["book_list_type"];
          notes?: string | null;
          progress_percentage?: number | null;
          rating?: number | null;
          reading_status?: Database["public"]["Enums"]["reading_status"] | null;
          review?: string | null;
          updated_at?: string | null;
          user_id?: string | null;
        };
        Update: {
          book_id?: string | null;
          created_at?: string | null;
          current_page?: number | null;
          date_added?: string | null;
          date_finished?: string | null;
          date_started?: string | null;
          id?: string;
          is_favorite?: boolean | null;
          list_type?: Database["public"]["Enums"]["book_list_type"];
          notes?: string | null;
          progress_percentage?: number | null;
          rating?: number | null;
          reading_status?: Database["public"]["Enums"]["reading_status"] | null;
          review?: string | null;
          updated_at?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "user_books_book_id_fkey";
            columns: ["book_id"];
            isOneToOne: false;
            referencedRelation: "books";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_books_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      add_book_to_box: {
        Args: {
          p_book_box_id: string;
          p_book_id: string;
          p_donor_id: string;
          p_condition?: Database["public"]["Enums"]["book_condition"];
          p_notes?: string;
        };
        Returns: Json;
      };
      get_nearby_book_boxes: {
        Args: { user_lat: number; user_lng: number; radius_km?: number };
        Returns: {
          id: string;
          name: string;
          description: string;
          latitude: number;
          longitude: number;
          address: string;
          distance_km: number;
          available_books_count: number;
          total_books_count: number;
          creator_username: string;
          is_verified: boolean;
          images: string[];
          access_hours: string;
        }[];
      };
      get_user_reading_stats: {
        Args: { p_user_id: string; p_year?: number };
        Returns: Json;
      };
      gtrgm_compress: {
        Args: { "": unknown };
        Returns: unknown;
      };
      gtrgm_decompress: {
        Args: { "": unknown };
        Returns: unknown;
      };
      gtrgm_in: {
        Args: { "": unknown };
        Returns: unknown;
      };
      gtrgm_options: {
        Args: { "": unknown };
        Returns: undefined;
      };
      gtrgm_out: {
        Args: { "": unknown };
        Returns: unknown;
      };
      search_books: {
        Args: { search_term: string; limit_count?: number };
        Returns: {
          id: string;
          google_books_id: string;
          title: string;
          authors: string[];
          description: string;
          thumbnail_url: string;
          published_date: string;
          user_average_rating: number;
          user_ratings_count: number;
          popularity_score: number;
        }[];
      };
      set_limit: {
        Args: { "": number };
        Returns: number;
      };
      show_limit: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      show_trgm: {
        Args: { "": string };
        Returns: string[];
      };
      take_book_from_box: {
        Args: { p_book_box_book_id: string; p_user_id: string };
        Returns: Json;
      };
    };
    Enums: {
      book_condition: "excellent" | "good" | "fair" | "poor";
      book_list_type:
        | "wishlist"
        | "favorite"
        | "reading_list"
        | "read_list"
        | "to_read"
        | "did_not_finish";
      box_activity_type:
        | "book_added"
        | "book_taken"
        | "book_returned"
        | "box_created"
        | "box_updated";
      reading_status:
        | "not_started"
        | "reading"
        | "finished"
        | "paused"
        | "abandoned";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DefaultSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      book_condition: ["excellent", "good", "fair", "poor"],
      book_list_type: [
        "wishlist",
        "favorite",
        "reading_list",
        "read_list",
        "to_read",
        "did_not_finish",
      ],
      box_activity_type: [
        "book_added",
        "book_taken",
        "book_returned",
        "box_created",
        "box_updated",
      ],
      reading_status: [
        "not_started",
        "reading",
        "finished",
        "paused",
        "abandoned",
      ],
    },
  },
} as const;
