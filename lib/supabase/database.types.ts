export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      appeals: {
        Row: {
          author_id: string;
          created_at: string;
          id: string;
          message: string;
          post_id: string;
          resolution_note: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          status: Database["public"]["Enums"]["appeal_status"];
        };
        ComputedFields: never;
        Insert: {
          author_id?: string;
          created_at?: string;
          id?: string;
          message: string;
          post_id: string;
          resolution_note?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: Database["public"]["Enums"]["appeal_status"];
        };
        Update: {
          author_id?: string;
          created_at?: string;
          id?: string;
          message?: string;
          post_id?: string;
          resolution_note?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: Database["public"]["Enums"]["appeal_status"];
        };
        Relationships: [
          {
            foreignKeyName: "appeals_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appeals_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "public_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appeals_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: true;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appeals_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appeals_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      articles: {
        Row: {
          body: NonNullable<Json>;
          category: NonNullable<Json>;
          created_at: string;
          id: string;
          published: boolean;
          read_minutes: number;
          search_text: string | null;
          slug: string;
          sort_order: number;
          title: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          body?: NonNullable<Json>;
          category?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          published?: boolean;
          read_minutes?: number;
          search_text?: never;
          slug: string;
          sort_order?: number;
          title?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          body?: NonNullable<Json>;
          category?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          published?: boolean;
          read_minutes?: number;
          search_text?: never;
          slug?: string;
          sort_order?: number;
          title?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [];
      };
      audit_log: {
        Row: {
          action: string;
          created_at: string;
          id: number;
          reason: string | null;
          staff_id: string | null;
          target_id: string;
          target_type: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          created_at?: string;
          id?: never;
          reason?: string | null;
          staff_id?: string | null;
          target_id: string;
          target_type: string;
        };
        Update: {
          action?: string;
          created_at?: string;
          id?: never;
          reason?: string | null;
          staff_id?: string | null;
          target_id?: string;
          target_type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "audit_log_staff_id_fkey";
            columns: ["staff_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "audit_log_staff_id_fkey";
            columns: ["staff_id"];
            isOneToOne: false;
            referencedRelation: "public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      danger_phrases: {
        Row: {
          id: number;
          lang: Database["public"]["Enums"]["lang_code"];
          phrase: string;
        };
        ComputedFields: never;
        Insert: {
          id?: never;
          lang: Database["public"]["Enums"]["lang_code"];
          phrase: string;
        };
        Update: {
          id?: never;
          lang?: Database["public"]["Enums"]["lang_code"];
          phrase?: string;
        };
        Relationships: [];
      };
      organizations: {
        Row: {
          categories: string[];
          city: string | null;
          created_at: string;
          description: NonNullable<Json>;
          id: string;
          last_checked: string;
          name: string;
          phone: string | null;
          published: boolean;
          search_text: string | null;
          sort_order: number;
          updated_at: string;
          verification: Database["public"]["Enums"]["verification"];
          website: string | null;
        };
        ComputedFields: never;
        Insert: {
          categories?: string[];
          city?: string | null;
          created_at?: string;
          description?: NonNullable<Json>;
          id?: string;
          last_checked?: string;
          name: string;
          phone?: string | null;
          published?: boolean;
          search_text?: never;
          sort_order?: number;
          updated_at?: string;
          verification?: Database["public"]["Enums"]["verification"];
          website?: string | null;
        };
        Update: {
          categories?: string[];
          city?: string | null;
          created_at?: string;
          description?: NonNullable<Json>;
          id?: string;
          last_checked?: string;
          name?: string;
          phone?: string | null;
          published?: boolean;
          search_text?: never;
          sort_order?: number;
          updated_at?: string;
          verification?: Database["public"]["Enums"]["verification"];
          website?: string | null;
        };
        Relationships: [];
      };
      posts: {
        Row: {
          author_deleted_at: string | null;
          author_id: string | null;
          body: string;
          created_at: string;
          escalated_at: string | null;
          id: string;
          kept_private: boolean;
          lang: Database["public"]["Enums"]["lang_code"];
          moderated_at: string | null;
          moderated_by: string | null;
          parent_id: string | null;
          published_at: string | null;
          reject_reason: Database["public"]["Enums"]["reject_reason"] | null;
          report_count: number;
          status: Database["public"]["Enums"]["post_status"];
          strike_issued: boolean;
          tag: Database["public"]["Enums"]["post_tag"] | null;
          urgent: boolean;
        };
        ComputedFields: never;
        Insert: {
          author_deleted_at?: string | null;
          author_id?: string | null;
          body: string;
          created_at?: string;
          escalated_at?: string | null;
          id?: string;
          kept_private?: boolean;
          lang: Database["public"]["Enums"]["lang_code"];
          moderated_at?: string | null;
          moderated_by?: string | null;
          parent_id?: string | null;
          published_at?: string | null;
          reject_reason?: Database["public"]["Enums"]["reject_reason"] | null;
          report_count?: number;
          status?: Database["public"]["Enums"]["post_status"];
          strike_issued?: boolean;
          tag?: Database["public"]["Enums"]["post_tag"] | null;
          urgent?: boolean;
        };
        Update: {
          author_deleted_at?: string | null;
          author_id?: string | null;
          body?: string;
          created_at?: string;
          escalated_at?: string | null;
          id?: string;
          kept_private?: boolean;
          lang?: Database["public"]["Enums"]["lang_code"];
          moderated_at?: string | null;
          moderated_by?: string | null;
          parent_id?: string | null;
          published_at?: string | null;
          reject_reason?: Database["public"]["Enums"]["reject_reason"] | null;
          report_count?: number;
          status?: Database["public"]["Enums"]["post_status"];
          strike_issued?: boolean;
          tag?: Database["public"]["Enums"]["post_tag"] | null;
          urgent?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "posts_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "public_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "posts_moderated_by_fkey";
            columns: ["moderated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "posts_moderated_by_fkey";
            columns: ["moderated_by"];
            isOneToOne: false;
            referencedRelation: "public_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "posts_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          alias: string;
          approved_count: number;
          avatar: Database["public"]["Enums"]["avatar_kind"];
          country: string;
          created_at: string;
          id: string;
          last_seen_at: string;
          role: Database["public"]["Enums"]["app_role"];
          strikes: number;
          suspended_at: string | null;
          trust: Database["public"]["Enums"]["trust_level"];
        };
        ComputedFields: never;
        Insert: {
          alias: string;
          approved_count?: number;
          avatar?: Database["public"]["Enums"]["avatar_kind"];
          country?: string;
          created_at?: string;
          id: string;
          last_seen_at?: string;
          role?: Database["public"]["Enums"]["app_role"];
          strikes?: number;
          suspended_at?: string | null;
          trust?: Database["public"]["Enums"]["trust_level"];
        };
        Update: {
          alias?: string;
          approved_count?: number;
          avatar?: Database["public"]["Enums"]["avatar_kind"];
          country?: string;
          created_at?: string;
          id?: string;
          last_seen_at?: string;
          role?: Database["public"]["Enums"]["app_role"];
          strikes?: number;
          suspended_at?: string | null;
          trust?: Database["public"]["Enums"]["trust_level"];
        };
        Relationships: [];
      };
      reports: {
        Row: {
          created_at: string;
          id: string;
          post_id: string;
          reason: Database["public"]["Enums"]["report_reason"];
          reporter_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          post_id: string;
          reason: Database["public"]["Enums"]["report_reason"];
          reporter_id?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          post_id?: string;
          reason?: Database["public"]["Enums"]["report_reason"];
          reporter_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      saved_items: {
        Row: {
          created_at: string;
          item_id: string;
          item_type: Database["public"]["Enums"]["saved_kind"];
          member_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          item_id: string;
          item_type: Database["public"]["Enums"]["saved_kind"];
          member_id?: string;
        };
        Update: {
          created_at?: string;
          item_id?: string;
          item_type?: Database["public"]["Enums"]["saved_kind"];
          member_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "saved_items_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "saved_items_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      settings: {
        Row: {
          key: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          value: NonNullable<Json>;
        };
        Update: {
          key?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
    };
    Views: {
      public_profiles: {
        Row: {
          alias: string | null;
          avatar: Database["public"]["Enums"]["avatar_kind"] | null;
          id: string | null;
        };
        ComputedFields: never;
        Insert: {
          alias?: string | null;
          avatar?: Database["public"]["Enums"]["avatar_kind"] | null;
          id?: string | null;
        };
        Update: {
          alias?: string | null;
          avatar?: Database["public"]["Enums"]["avatar_kind"] | null;
          id?: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      admin_resolve_appeal: {
        Args: { p_appeal_id: string; p_note?: string; p_overturn: boolean };
        Returns: undefined;
      };
      admin_set_role: {
        Args: {
          p_profile_id: string;
          p_role: Database["public"]["Enums"]["app_role"];
        };
        Returns: undefined;
      };
      apply_strike: {
        Args: { p_member: string; p_reason: string };
        Returns: undefined;
      };
      article_search_text: {
        Args: { category: Json; title: Json };
        Returns: string;
      };
      audit: {
        Args: {
          p_action: string;
          p_reason?: string;
          p_target_id: string;
          p_target_type: string;
        };
        Returns: undefined;
      };
      delete_account: { Args: { p_keep_posts?: boolean }; Returns: undefined };
      delete_my_post: { Args: { p_post_id: string }; Returns: undefined };
      fold: { Args: { t: string }; Returns: string };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean };
      matches_danger_phrase: { Args: { p_body: string }; Returns: boolean };
      mod_approve: { Args: { p_post_id: string }; Returns: undefined };
      mod_escalate: {
        Args: { p_post_id: string; p_reason?: string };
        Returns: undefined;
      };
      mod_hide: {
        Args: { p_post_id: string; p_reason?: string };
        Returns: undefined;
      };
      mod_keep_private: { Args: { p_post_id: string }; Returns: undefined };
      mod_reject: {
        Args: {
          p_post_id: string;
          p_reason: Database["public"]["Enums"]["reject_reason"];
          p_strike?: boolean;
        };
        Returns: undefined;
      };
      mod_restore: { Args: { p_post_id: string }; Returns: undefined };
      mod_suspend: {
        Args: { p_member: string; p_reason: string };
        Returns: undefined;
      };
      mod_unsuspend: {
        Args: { p_member: string; p_reason?: string };
        Returns: undefined;
      };
      org_search_text: {
        Args: {
          categories: string[];
          city: string;
          description: Json;
          name: string;
        };
        Returns: string;
      };
      post_for_decision: {
        Args: {
          p_allowed: Database["public"]["Enums"]["post_status"][];
          p_post_id: string;
        };
        Returns: {
          author_deleted_at: string | null;
          author_id: string | null;
          body: string;
          created_at: string;
          escalated_at: string | null;
          id: string;
          kept_private: boolean;
          lang: Database["public"]["Enums"]["lang_code"];
          moderated_at: string | null;
          moderated_by: string | null;
          parent_id: string | null;
          published_at: string | null;
          reject_reason: Database["public"]["Enums"]["reject_reason"] | null;
          report_count: number;
          status: Database["public"]["Enums"]["post_status"];
          strike_issued: boolean;
          tag: Database["public"]["Enums"]["post_tag"] | null;
          urgent: boolean;
        };
        SetofOptions: {
          from: "*";
          to: "posts";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      purge_expired: { Args: Record<PropertyKey, never>; Returns: Json };
      rate_limit: {
        Args: { p_default: number; p_name: string };
        Returns: number;
      };
      reply_stats: {
        Args: { post_ids: string[] };
        Returns: {
          latest_id: string;
          post_id: string;
          reply_count: number;
        }[];
      };
      require_admin: { Args: Record<PropertyKey, never>; Returns: undefined };
      require_staff: { Args: Record<PropertyKey, never>; Returns: undefined };
      setting_int: {
        Args: { p_default: number; p_key: string };
        Returns: number;
      };
      signups_last_hour: { Args: Record<PropertyKey, never>; Returns: number };
      staff_counts: { Args: Record<PropertyKey, never>; Returns: Json };
      touch_last_seen: { Args: Record<PropertyKey, never>; Returns: undefined };
    };
    Enums: {
      app_role: "member" | "moderator" | "admin";
      appeal_status: "open" | "upheld" | "overturned";
      avatar_kind: "linh" | "mya";
      lang_code: "en" | "vi" | "my";
      post_status: "pending" | "published" | "hidden" | "removed";
      post_tag: "share" | "lgbtq" | "support" | "safety" | "equality";
      reject_reason:
        "identifying_info" | "hate_harassment" | "explicit" | "recruiting" | "fake_advice" | "spam" | "off_topic";
      report_reason:
        "identifying_info" | "hate_harassment" | "explicit" | "recruiting" | "fake_advice" | "spam" | "other";
      saved_kind: "org" | "article";
      trust_level: "new" | "trusted";
      verification: "listed" | "contacted" | "verified";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["member", "moderator", "admin"],
      appeal_status: ["open", "upheld", "overturned"],
      avatar_kind: ["linh", "mya"],
      lang_code: ["en", "vi", "my"],
      post_status: ["pending", "published", "hidden", "removed"],
      post_tag: ["share", "lgbtq", "support", "safety", "equality"],
      reject_reason: [
        "identifying_info",
        "hate_harassment",
        "explicit",
        "recruiting",
        "fake_advice",
        "spam",
        "off_topic",
      ],
      report_reason: ["identifying_info", "hate_harassment", "explicit", "recruiting", "fake_advice", "spam", "other"],
      saved_kind: ["org", "article"],
      trust_level: ["new", "trusted"],
      verification: ["listed", "contacted", "verified"],
    },
  },
} as const;
