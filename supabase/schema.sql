-- =============================================================================
-- INFINITY COMMUNITY — SUPABASE POSTGRESQL SCHEMA + RLS POLICIES
-- Run this in Supabase SQL Editor (Project -> SQL Editor -> New query).
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS
CREATE TABLE IF NOT EXISTS public.users (
  id             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email          TEXT NOT NULL UNIQUE,
  username       TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  password_hash  TEXT NOT NULL DEFAULT '',
  bio            TEXT NOT NULL DEFAULT '',
  skills         TEXT[] NOT NULL DEFAULT '{}',
  location       TEXT NOT NULL DEFAULT '',
  github_handle  TEXT NOT NULL DEFAULT '',
  website_url    TEXT NOT NULL DEFAULT '',
  avatar_url     TEXT NOT NULL DEFAULT '',
  role           TEXT NOT NULL DEFAULT 'MEMBER' CHECK (role IN ('MEMBER', 'MODERATOR', 'SUPER_ADMIN')),
  is_seeded      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. SESSIONS (optional if keeping custom DB sessions alongside Supabase)
CREATE TABLE IF NOT EXISTS public.sessions (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  token_hash  TEXT NOT NULL UNIQUE,
  user_id     TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON public.sessions(expires_at);

-- 3. PROJECTS
CREATE TABLE IF NOT EXISTS public.projects (
  id                    TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug                  TEXT NOT NULL UNIQUE,
  name                  TEXT NOT NULL,
  monogram              TEXT NOT NULL DEFAULT '∞',
  tagline               TEXT NOT NULL,
  description           TEXT NOT NULL,
  cover_image           TEXT NOT NULL DEFAULT '',
  banner_image          TEXT NOT NULL DEFAULT '',
  cover_alt             TEXT NOT NULL DEFAULT '',
  category              TEXT NOT NULL,
  difficulty            TEXT NOT NULL DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  status                TEXT NOT NULL DEFAULT 'recruiting' CHECK (status IN ('recruiting', 'limited', 'full')),
  lifecycle_status      TEXT NOT NULL DEFAULT 'running' CHECK (lifecycle_status IN ('draft', 'running', 'done')),
  visibility            TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private', 'archived')),
  skills                TEXT[] NOT NULL DEFAULT '{}',
  tech_stack            TEXT[] NOT NULL DEFAULT '{}',
  goals                 TEXT[] NOT NULL DEFAULT '{}',
  setup_steps           TEXT[] NOT NULL DEFAULT '{}',
  contribution_guidance TEXT[] NOT NULL DEFAULT '{}',
  milestones            JSONB NOT NULL DEFAULT '[]'::jsonb,
  documentation         TEXT NOT NULL DEFAULT '',
  max_contributors      INTEGER NOT NULL DEFAULT 6 CHECK (max_contributors BETWEEN 1 AND 200),
  popularity_score      INTEGER NOT NULL DEFAULT 0,
  license               TEXT NOT NULL DEFAULT 'MIT',
  contribution_path     TEXT NOT NULL DEFAULT 'fork-and-pr' CHECK (contribution_path IN ('fork-and-pr', 'issue-assignment')),
  repo_url              TEXT,
  repo_display          TEXT,
  repo_connection_state TEXT NOT NULL DEFAULT 'not_linked' CHECK (repo_connection_state IN ('link_only_demo', 'app_not_installed', 'not_linked')),
  is_seeded             BOOLEAN NOT NULL DEFAULT FALSE,
  featured              BOOLEAN NOT NULL DEFAULT FALSE,
  hero_primary          BOOLEAN NOT NULL DEFAULT FALSE,
  owner_id              TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_projects_owner ON public.projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_lifecycle ON public.projects(lifecycle_status);
CREATE INDEX IF NOT EXISTS idx_projects_popularity ON public.projects(popularity_score DESC);

-- 4. PROJECT MEMBERS
CREATE TABLE IF NOT EXISTS public.project_members (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id  TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL DEFAULT 'DEVELOPER_MEMBER' CHECK (role IN (
                'OWNER', 'CO_ADMIN', 'MAINTAINER', 'DEVELOPER_MEMBER',
                'CONTRIBUTOR', 'SYNTAXER', 'BUG_HUNTER', 'DEVELOPING_MEMBER', 'READER'
              )),
  focus       TEXT NOT NULL DEFAULT 'Contributor',
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_project_members_user ON public.project_members(user_id);

-- 5. ENROLLMENT REQUESTS
CREATE TABLE IF NOT EXISTS public.enrollment_requests (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id   TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id      TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  message      TEXT NOT NULL DEFAULT '',
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'withdrawn')),
  review_note  TEXT NOT NULL DEFAULT '',
  reviewed_by  TEXT,
  reviewed_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_enrollments_project_status ON public.enrollment_requests(project_id, status);

-- 6. PROJECT TASKS
CREATE TABLE IF NOT EXISTS public.project_tasks (
  id               TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id       TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title            TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  status           TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('backlog', 'todo', 'in_progress', 'in_review', 'completed')),
  priority         TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  github_issue_url TEXT,
  due_date         TIMESTAMPTZ,
  created_by_id    TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  assignee_id      TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  history          JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_tasks_project_status ON public.project_tasks(project_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON public.project_tasks(assignee_id);

-- 7. COMMUNITY CATEGORIES & CHANNELS
CREATE TABLE IF NOT EXISTS public.community_categories (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  "order"     INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.community_channels (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category_id TEXT NOT NULL REFERENCES public.community_categories(id) ON DELETE CASCADE,
  is_private  BOOLEAN NOT NULL DEFAULT FALSE,
  "order"     INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. COMMUNITY POSTS, REPLIES, LIKES, BOOKMARKS
CREATE TABLE IF NOT EXISTS public.community_posts (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title        TEXT NOT NULL,
  body         TEXT NOT NULL,
  poster_image TEXT NOT NULL DEFAULT '',
  author_id    TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  channel_id   TEXT REFERENCES public.community_channels(id) ON DELETE CASCADE,
  project_id   TEXT REFERENCES public.projects(id) ON DELETE SET NULL,
  is_pinned    BOOLEAN NOT NULL DEFAULT FALSE,
  is_edited    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_posts_channel ON public.community_posts(channel_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_project ON public.community_posts(project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.discussion_replies (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  post_id     TEXT NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id   TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  parent_id   TEXT REFERENCES public.discussion_replies(id) ON DELETE CASCADE,
  body        TEXT NOT NULL,
  is_edited   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.post_likes (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  post_id     TEXT NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.post_bookmarks (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  post_id     TEXT NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- 9. CONVERSATIONS & MESSAGES
CREATE TABLE IF NOT EXISTS public.conversations (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  type        TEXT NOT NULL DEFAULT 'direct' CHECK (type IN ('channel', 'project', 'direct')),
  title       TEXT NOT NULL DEFAULT '',
  channel_id  TEXT REFERENCES public.community_channels(id) ON DELETE CASCADE,
  project_id  TEXT REFERENCES public.projects(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.conversation_members (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  conversation_id TEXT NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id         TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  last_read_at    TIMESTAMPTZ,
  joined_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.messages (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  conversation_id TEXT NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id       TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  body            TEXT NOT NULL,
  is_edited       BOOLEAN NOT NULL DEFAULT FALSE,
  is_deleted      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id, created_at);

-- 10. NOTIFICATIONS, ANNOUNCEMENTS, REPORTS, ACTIVITY
CREATE TABLE IF NOT EXISTS public.notifications (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id     TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  link        TEXT NOT NULL DEFAULT '/dashboard/notifications',
  read_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, read_at);

CREATE TABLE IF NOT EXISTS public.announcements (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id  TEXT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  author_id   TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reports (
  id             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  reporter_id    TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  post_id        TEXT REFERENCES public.community_posts(id) ON DELETE CASCADE,
  message_id     TEXT REFERENCES public.messages(id) ON DELETE CASCADE,
  reason         TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved', 'dismissed')),
  resolution     TEXT NOT NULL DEFAULT '',
  reviewed_by_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.activity_events (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  project_id  TEXT REFERENCES public.projects(id) ON DELETE CASCADE,
  actor_id    TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  type        TEXT NOT NULL,
  summary     TEXT NOT NULL,
  metadata    JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_activity_created ON public.activity_events(created_at DESC);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) — Baseline Policies for Supabase Auth Migration
-- =============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollment_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_events ENABLE ROW LEVEL SECURITY;

-- Public read policies (safe non-sensitive content)
CREATE POLICY "Public projects readable" ON public.projects
  FOR SELECT USING (visibility = 'public' OR owner_id = auth.uid()::text);

CREATE POLICY "Public categories readable" ON public.community_categories
  FOR SELECT USING (true);

CREATE POLICY "Public channels readable" ON public.community_channels
  FOR SELECT USING (is_private = false);

CREATE POLICY "Public posts readable" ON public.community_posts
  FOR SELECT USING (channel_id IS NOT NULL);

CREATE POLICY "Public replies readable" ON public.discussion_replies
  FOR SELECT USING (true);

-- Self-scoped policies
CREATE POLICY "Users read own notifications" ON public.notifications
  FOR SELECT USING (user_id = auth.uid()::text);

CREATE POLICY "Users update own notifications" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid()::text);

CREATE POLICY "Users manage own bookmarks" ON public.post_bookmarks
  FOR ALL USING (user_id = auth.uid()::text);

CREATE POLICY "Users manage own likes" ON public.post_likes
  FOR ALL USING (user_id = auth.uid()::text);

CREATE POLICY "Participants read messages" ON public.messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = messages.conversation_id
        AND cm.user_id = auth.uid()::text
    )
  );
