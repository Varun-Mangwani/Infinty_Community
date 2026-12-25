-- =============================================================================
-- INFINITY COMMUNITY — PRODUCTION STRUCTURAL SEED (NO DUMMY USERS OR PROJECTS)
-- Run AFTER supabase/schema.sql in Supabase SQL Editor.
-- Contains ONLY the core community categories and channels.
-- Real users, projects, posts, and enrollments are created organically in-app.
-- =============================================================================

INSERT INTO public.community_categories (id, slug, name, description, "order")
VALUES
  ('cat-core',        'core',        'Core',        'General community discussions and platform updates.',   1),
  ('cat-engineering', 'engineering', 'Engineering', 'Technical threads across languages and stacks.',        2),
  ('cat-showcase',    'showcase',    'Showcase',    'Share shipped milestones, posters, and open source.',   3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.community_channels (slug, name, description, category_id, "order")
VALUES
  ('general',            'General',               'Open introductions, ideas, and daily collaboration.',        'cat-core',        1),
  ('announcements',      'Announcements',         'Platform updates, cohorts, and release notes.',              'cat-core',        2),
  ('introductions',      'Introductions',         'Say hello and share what you want to build.',                'cat-core',        3),
  ('help-support',       'Help & Support',        'Questions on setup, Git workflows, or onboarding.',          'cat-core',        4),
  ('programming',        'Programming',           'Systems, algorithms, testing, and debugging practices.',     'cat-engineering', 1),
  ('web-development',    'Web Development',       'Frontend architecture, APIs, accessibility, and CSS.',       'cat-engineering', 2),
  ('ai-ml',              'AI & Machine Learning', 'Model evaluation, open datasets, and practical ML tools.',   'cat-engineering', 3),
  ('devops',             'DevOps',                'CI/CD pipelines, containers, observability, and hosting.',   'cat-engineering', 4),
  ('mobile-development', 'Mobile Development',    'iOS, Android, React Native, and Flutter engineering.',       'cat-engineering', 5),
  ('project-showcase',   'Project Showcase',      'Present open-source milestones and ask for code reviews.',   'cat-showcase',    1),
  ('open-source',        'Open Source',           'Maintainer practices, licenses, and contributor guides.',    'cat-showcase',    2)
ON CONFLICT (slug) DO NOTHING;
