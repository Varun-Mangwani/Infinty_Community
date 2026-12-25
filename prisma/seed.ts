import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { DEMO_PROJECTS } from "../src/data/projects";

const prisma = new PrismaClient();

const DEFAULT_SEED_PASSWORD =
  process.env.SEED_USER_PASSWORD ?? "InfinityDev2026!";

const COMMUNITY_CATEGORIES = [
  {
    slug: "core",
    name: "Core",
    description: "General community discussions and platform updates.",
    order: 1,
    channels: [
      {
        slug: "general",
        name: "General",
        description: "Open introductions, ideas, and daily collaboration.",
        order: 1,
      },
      {
        slug: "announcements",
        name: "Announcements",
        description: "Platform updates, cohorts, and release notes.",
        order: 2,
      },
      {
        slug: "introductions",
        name: "Introductions",
        description: "Say hello and share what you want to build.",
        order: 3,
      },
      {
        slug: "help-support",
        name: "Help & Support",
        description: "Questions on setup, Git workflows, or onboarding.",
        order: 4,
      },
    ],
  },
  {
    slug: "engineering",
    name: "Engineering",
    description: "Technical threads across languages, web stacks, and AI.",
    order: 2,
    channels: [
      {
        slug: "programming",
        name: "Programming",
        description: "Systems, algorithms, testing, and debugging practices.",
        order: 1,
      },
      {
        slug: "web-development",
        name: "Web Development",
        description: "Frontend architecture, APIs, accessibility, and CSS.",
        order: 2,
      },
      {
        slug: "ai-ml",
        name: "AI & Machine Learning",
        description: "Model evaluation, open datasets, and practical ML tools.",
        order: 3,
      },
      {
        slug: "devops",
        name: "DevOps",
        description: "CI/CD pipelines, containers, observability, and hosting.",
        order: 4,
      },
      {
        slug: "mobile-development",
        name: "Mobile Development",
        description: "iOS, Android, React Native, and Flutter engineering.",
        order: 5,
      },
    ],
  },
  {
    slug: "showcase",
    name: "Showcase",
    description: "Share shipped milestones, pull requests, and demos.",
    order: 3,
    channels: [
      {
        slug: "project-showcase",
        name: "Project Showcase",
        description: "Present open-source milestones and ask for code reviews.",
        order: 1,
      },
      {
        slug: "open-source",
        name: "Open Source",
        description: "Maintainer practices, licenses, and contributor guides.",
        order: 2,
      },
    ],
  },
];

async function main() {
  console.log("Seeding Infinity Community local database...");
  const passwordHash = await bcrypt.hash(DEFAULT_SEED_PASSWORD, 10);

  // 1. Seed core accounts
  const userSeeds = [
    {
      email: "admin@infinity.local",
      username: "superadmin",
      name: "Infinity Admin",
      role: "SUPER_ADMIN",
      bio: "Platform steward managing Infinity Community moderation and open-source standards.",
      location: "Global",
      githubHandle: "infinity-admin",
      skills: ["Architecture", "Security", "Open Source Governance"],
    },
    {
      email: "ananya@infinity.local",
      username: "ananyaverma",
      name: "Ananya Verma",
      role: "MEMBER",
      bio: "Building zero-config CLI tools and deterministic benchmark workflows.",
      location: "Bengaluru",
      githubHandle: "ananyaverma",
      skills: ["TypeScript", "Node.js", "CLI UX", "Testing"],
    },
    {
      email: "david@infinity.local",
      username: "dokafor",
      name: "David Okafor",
      role: "MEMBER",
      bio: "Civic data engineer focused on public transit transparency and SQL pipelines.",
      location: "Lagos",
      githubHandle: "dokafor",
      skills: ["PostgreSQL", "GTFS", "Next.js", "Accessibility"],
    },
    {
      email: "meera@infinity.local",
      username: "meerak",
      name: "Meera Krishnan",
      role: "MODERATOR",
      bio: "Accessibility engineer auditing dark-mode contrast and keyboard navigation.",
      location: "Chennai",
      githubHandle: "meerak",
      skills: ["ARIA", "Playwright", "React", "Design Systems"],
    },
    {
      email: "member@infinity.local",
      username: "demo_member",
      name: "Alex Rivera",
      role: "MEMBER",
      bio: "Student developer exploring first open-source pull requests.",
      location: "Remote",
      githubHandle: "alexrivera-dev",
      skills: ["TypeScript", "React", "Markdown", "Git"],
    },
  ];

  const usersByUsername = new Map<string, { id: string; name: string; username: string }>();

  for (const seed of userSeeds) {
    const user = await prisma.user.upsert({
      where: { username: seed.username },
      update: {
        name: seed.name,
        role: seed.role,
        bio: seed.bio,
        location: seed.location,
        githubHandle: seed.githubHandle,
        skillsJson: JSON.stringify(seed.skills),
      },
      create: {
        email: seed.email,
        username: seed.username,
        name: seed.name,
        passwordHash,
        role: seed.role,
        bio: seed.bio,
        location: seed.location,
        githubHandle: seed.githubHandle,
        skillsJson: JSON.stringify(seed.skills),
        isSeeded: true,
      },
      select: { id: true, name: true, username: true },
    });
    usersByUsername.set(user.username, user);
  }

  const admin = usersByUsername.get("superadmin")!;
  const ananya = usersByUsername.get("ananyaverma")!;
  const david = usersByUsername.get("dokafor")!;
  const meera = usersByUsername.get("meerak")!;
  const alex = usersByUsername.get("demo_member")!;

  const ownerMap: Record<string, { id: string; name: string; username: string }> = {
    "tracegrid-cli": ananya,
    "civic-bus-index": david,
    "a11y-contrast-lab": meera,
    "syllabus-diff": ananya,
    "gridwatch-emissions": david,
    "env-guard-scanner": admin,
    "pg-migrate-check": david,
    "docs-lint-kit": meera,
  };

  // 2. Seed all 8 existing projects preserving exact slugs and monochrome covers
  const projectsBySlug = new Map<string, { id: string; slug: string; name: string; ownerId: string }>();

  for (const p of DEMO_PROJECTS) {
    const owner = ownerMap[p.slug] ?? ananya;
    const project = await prisma.project.upsert({
      where: { slug: p.slug },
      update: {
        coverImage: p.coverImage,
        bannerImage: p.bannerImage,
        coverAlt: p.coverAlt,
        monogram: p.monogram,
        featured: Boolean(p.featured),
        heroPrimary: Boolean(p.heroPrimary),
      },
      create: {
        slug: p.slug,
        name: p.name,
        monogram: p.monogram,
        tagline: p.tagline,
        description: p.description,
        coverImage: p.coverImage,
        bannerImage: p.bannerImage,
        coverAlt: p.coverAlt,
        category: p.category,
        difficulty: p.difficulty,
        status: p.status,
        visibility: "public",
        skillsJson: JSON.stringify(p.skills),
        techStackJson: JSON.stringify(p.techStack),
        goalsJson: JSON.stringify(p.goals),
        setupStepsJson: JSON.stringify(p.setupSteps),
        contributionGuidanceJson: JSON.stringify(p.contributionGuidance),
        milestonesJson: JSON.stringify(p.milestones),
        documentation: `# ${p.name}\n\n${p.description}\n\n## Getting Started\n\n${p.setupSteps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n## Contribution Guidelines\n\n${p.contributionGuidance.map((g) => `- ${g}`).join("\n")}`,
        maxContributors: p.seatsTotal,
        popularityScore: p.popularityScore,
        license: p.license,
        contributionPath: p.contributionPath,
        repoUrl: p.repoUrl,
        repoDisplay: p.repoDisplay,
        repoConnectionState: p.repoConnectionState,
        isSeeded: true,
        featured: Boolean(p.featured),
        heroPrimary: Boolean(p.heroPrimary),
        ownerId: owner.id,
      },
      select: { id: true, slug: true, name: true, ownerId: true },
    });

    projectsBySlug.set(project.slug, project);

    // Ensure owner is a ProjectMember
    await prisma.projectMember.upsert({
      where: {
        projectId_userId: {
          projectId: project.id,
          userId: owner.id,
        },
      },
      update: {},
      create: {
        projectId: project.id,
        userId: owner.id,
        role: "OWNER",
        focus: p.owner.focus,
      },
    });

    // Ensure each project has one project chat conversation
    const existingProjConv = await prisma.conversation.findFirst({
      where: { projectId: project.id, type: "project" },
    });
    const projConv =
      existingProjConv ??
      (await prisma.conversation.create({
        data: {
          type: "project",
          title: `${project.name} Room`,
          projectId: project.id,
        },
      }));

    await prisma.conversationMember.upsert({
      where: {
        conversationId_userId: {
          conversationId: projConv.id,
          userId: owner.id,
        },
      },
      update: {},
      create: {
        conversationId: projConv.id,
        userId: owner.id,
      },
    });
  }

  // Add alex as an approved contributor on tracegrid-cli so project chat & tasks are immediately testable
  const tracegrid = projectsBySlug.get("tracegrid-cli")!;
  const civic = projectsBySlug.get("civic-bus-index")!;
  const a11y = projectsBySlug.get("a11y-contrast-lab")!;

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: tracegrid.id, userId: alex.id } },
    update: {},
    create: {
      projectId: tracegrid.id,
      userId: alex.id,
      role: "CONTRIBUTOR",
      focus: "Docs & snapshot fixtures",
    },
  });

  const tracegridConv = await prisma.conversation.findFirst({
    where: { projectId: tracegrid.id, type: "project" },
  });
  if (tracegridConv) {
    await prisma.conversationMember.upsert({
      where: {
        conversationId_userId: { conversationId: tracegridConv.id, userId: alex.id },
      },
      update: {},
      create: { conversationId: tracegridConv.id, userId: alex.id },
    });

    const msgCount = await prisma.message.count({
      where: { conversationId: tracegridConv.id },
    });
    if (msgCount === 0) {
      await prisma.message.createMany({
        data: [
          {
            conversationId: tracegridConv.id,
            senderId: ananya.id,
            body: "Welcome to the TraceGrid CLI room. Share any latency fixture ideas or PR links here.",
          },
          {
            conversationId: tracegridConv.id,
            senderId: alex.id,
            body: "Thanks @ananyaverma! I am reviewing the snapshot diff table acceptance criteria today.",
          },
        ],
      });
    }
  }

  // Seed enrollments
  await prisma.enrollmentRequest.upsert({
    where: { projectId_userId: { projectId: tracegrid.id, userId: alex.id } },
    update: {},
    create: {
      projectId: tracegrid.id,
      userId: alex.id,
      status: "approved",
      message: "Excited to contribute documentation and deterministic JSON fixtures.",
      reviewNote: "Approved for contributor roster. Use fork + PR for repository changes.",
      reviewedBy: ananya.id,
      reviewedAt: new Date(),
    },
  });

  await prisma.enrollmentRequest.upsert({
    where: { projectId_userId: { projectId: civic.id, userId: alex.id } },
    update: {},
    create: {
      projectId: civic.id,
      userId: alex.id,
      status: "pending",
      message: "Would love to help improve keyboard accessibility on the corridor table.",
    },
  });

  // Seed tasks if none exist yet
  const existingTaskCount = await prisma.projectTask.count();
  if (existingTaskCount === 0) {
    await prisma.projectTask.createMany({
      data: [
        {
          projectId: tracegrid.id,
          title: "Implement tabular diff formatter",
          description: "Output aligned latency deltas for two JSON trace files without requiring ANSI colors.",
          status: "in_progress",
          priority: "high",
          createdById: ananya.id,
          assigneeId: alex.id,
          historyJson: JSON.stringify([
            { at: new Date().toISOString(), by: ananya.name, event: "Created task" },
          ]),
        },
        {
          projectId: tracegrid.id,
          title: "Add Express API benchmark recipe",
          description: "Document a copyable local benchmark guide using offline fixtures.",
          status: "todo",
          priority: "medium",
          createdById: ananya.id,
          assigneeId: null,
          historyJson: JSON.stringify([
            { at: new Date().toISOString(), by: ananya.name, event: "Created task" },
          ]),
        },
        {
          projectId: civic.id,
          title: "Audit keyboard sorting on corridor table",
          description: "Verify aria-sort attributes and Enter/Space activation across columns.",
          status: "backlog",
          priority: "medium",
          createdById: david.id,
          assigneeId: null,
          historyJson: JSON.stringify([
            { at: new Date().toISOString(), by: david.name, event: "Created task" },
          ]),
        },
        {
          projectId: a11y.id,
          title: "Export Markdown contrast checklist",
          description: "Generate clean Markdown tables summarizing WCAG AA/AAA scores per surface token.",
          status: "in_review",
          priority: "high",
          createdById: meera.id,
          assigneeId: meera.id,
          historyJson: JSON.stringify([
            { at: new Date().toISOString(), by: meera.name, event: "Created task" },
          ]),
        },
      ],
    });
  }

  // Seed announcements
  const annCount = await prisma.announcement.count();
  if (annCount === 0) {
    await prisma.announcement.create({
      data: {
        projectId: tracegrid.id,
        authorId: ananya.id,
        title: "Snapshot diff v1 acceptance criteria published",
        body: "All new CLI contributors should ensure diff tables degrade cleanly without color flags and pass Vitest snapshot assertions.",
      },
    });
  }

  // 3. Seed community categories and all 7 required channels
  const channelsBySlug = new Map<string, { id: string; slug: string; name: string }>();

  for (const catSeed of COMMUNITY_CATEGORIES) {
    const category = await prisma.communityCategory.upsert({
      where: { slug: catSeed.slug },
      update: { name: catSeed.name, description: catSeed.description, order: catSeed.order },
      create: {
        slug: catSeed.slug,
        name: catSeed.name,
        description: catSeed.description,
        order: catSeed.order,
      },
    });

    for (const chSeed of catSeed.channels) {
      const channel = await prisma.communityChannel.upsert({
        where: { slug: chSeed.slug },
        update: {
          name: chSeed.name,
          description: chSeed.description,
          categoryId: category.id,
          order: chSeed.order,
        },
        create: {
          slug: chSeed.slug,
          name: chSeed.name,
          description: chSeed.description,
          categoryId: category.id,
          order: chSeed.order,
        },
      });
      channelsBySlug.set(channel.slug, channel);

      // Ensure each public channel has a persistent chat conversation
      const existingChConv = await prisma.conversation.findFirst({
        where: { channelId: channel.id, type: "channel" },
      });
      const chConv =
        existingChConv ??
        (await prisma.conversation.create({
          data: {
            type: "channel",
            title: `#${channel.slug}`,
            channelId: channel.id,
          },
        }));

      const chMsgCount = await prisma.message.count({
        where: { conversationId: chConv.id },
      });
      if (chMsgCount === 0 && channel.slug === "general") {
        await prisma.message.createMany({
          data: [
            {
              conversationId: chConv.id,
              senderId: admin.id,
              body: "Welcome to Infinity Community (local dev). Use this channel to introduce yourself and share what you are building.",
            },
            {
              conversationId: chConv.id,
              senderId: meera.id,
              body: "Happy to help review dark-mode contrast or keyboard accessibility on any community PR.",
            },
          ],
        });
      }
    }
  }

  // Seed starter community discussions
  const postCount = await prisma.communityPost.count();
  if (postCount === 0) {
    const general = channelsBySlug.get("general")!;
    const announcements = channelsBySlug.get("announcements")!;
    const webDev = channelsBySlug.get("web-development")!;
    const showcase = channelsBySlug.get("project-showcase")!;

    const p1 = await prisma.communityPost.create({
      data: {
        title: "Local-first platform milestone: auth, DB, and messaging live",
        body: "This local instance runs on SQLite via Prisma with persistent database sessions, real enrollment lifecycles, community channels, and project workspaces. Supabase migration notes are tracked in SUPABASE_MIGRATION.md.",
        authorId: admin.id,
        channelId: announcements.id,
        isPinned: true,
      },
    });

    await prisma.discussionReply.create({
      data: {
        postId: p1.id,
        authorId: ananya.id,
        body: "Great milestone. Reminder to everyone: project enrollment and GitHub App repository permissions remain strictly separate.",
      },
    });

    const p2 = await prisma.communityPost.create({
      data: {
        title: "Best practices for fork + pull request onboarding in student teams?",
        body: "What checklist items help first-time contributors open clean PRs without needing direct write access? Sharing thoughts for TraceGrid CLI and Civic Bus Index.",
        authorId: david.id,
        channelId: general.id,
      },
    });

    await prisma.discussionReply.createMany({
      data: [
        {
          postId: p2.id,
          authorId: alex.id,
          body: "Exact test commands in the README and one clear good-first-issue make the biggest difference.",
        },
        {
          postId: p2.id,
          authorId: meera.id,
          body: "Agree — plus a short note explaining expected PR scope and local setup.",
        },
      ],
    });

    await prisma.communityPost.create({
      data: {
        title: "Monochrome contrast checklist for dark dashboards",
        body: "Keep primary text at #FFFFFF and secondary copy at #A1A1AA on #050505 / #0A0A0A surfaces so contrast clears WCAG AA comfortably without adding color noise.",
        authorId: meera.id,
        channelId: webDev.id,
      },
    });

    await prisma.communityPost.create({
      data: {
        title: "TraceGrid CLI — Terminal diff table draft ready for feedback",
        body: "We are testing monochrome latency delta tables using deterministic JSON trace fixtures. Check out the project workspace if you want to help review!",
        authorId: ananya.id,
        channelId: showcase.id,
      },
    });

    // Project-scoped discussion
    await prisma.communityPost.create({
      data: {
        title: "Should JSON trace snapshots omit request headers by default?",
        body: "To prevent accidental secret leakage when contributors share benchmark traces, I propose stripping Authorization and Cookie headers automatically before writing files.",
        authorId: ananya.id,
        projectId: tracegrid.id,
      },
    });
  }

  // Seed direct message conversation between ananya and alex
  const existingDirect = await prisma.conversation.findFirst({
    where: {
      type: "direct",
      AND: [
        { members: { some: { userId: ananya.id } } },
        { members: { some: { userId: alex.id } } },
      ],
    },
  });
  if (!existingDirect) {
    const dm = await prisma.conversation.create({
      data: {
        type: "direct",
        title: "Direct message",
        members: {
          create: [{ userId: ananya.id }, { userId: alex.id }],
        },
      },
    });
    await prisma.message.createMany({
      data: [
        {
          conversationId: dm.id,
          senderId: ananya.id,
          body: "Hi Alex, welcome aboard TraceGrid CLI! Let me know if you need help running the local test suite.",
        },
        {
          conversationId: dm.id,
          senderId: alex.id,
          body: "Will do — I am starting on the tabular diff formatter task today.",
        },
      ],
    });
  }

  // Seed initial activity events
  const actCount = await prisma.activityEvent.count();
  if (actCount === 0) {
    await prisma.activityEvent.createMany({
      data: [
        {
          projectId: tracegrid.id,
          actorId: ananya.id,
          type: "milestone",
          summary: "Published terminal diff table acceptance criteria",
        },
        {
          projectId: civic.id,
          actorId: david.id,
          type: "docs",
          summary: "Documented GTFS overnight trip normalization edge cases",
        },
        {
          projectId: a11y.id,
          actorId: meera.id,
          type: "spec",
          summary: "Updated focus order milestone specification",
        },
      ],
    });
  }

  // Seed sample notification for demo_member
  const notifCount = await prisma.notification.count({ where: { userId: alex.id } });
  if (notifCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: alex.id,
          type: "enrollment_decision",
          title: "Enrollment approved: TraceGrid CLI",
          body: "Ananya Verma approved your request to join TraceGrid CLI (fork + PR workflow).",
          link: "/projects/tracegrid-cli",
        },
        {
          userId: alex.id,
          type: "task_assigned",
          title: "Task assigned: Implement tabular diff formatter",
          body: "You were assigned a high-priority task in TraceGrid CLI.",
          link: "/dashboard/tasks",
        },
      ],
    });
  }

  console.log("Seed complete!");
  console.log("Demo accounts (password for all: " + DEFAULT_SEED_PASSWORD + "):");
  console.log("  - admin@infinity.local  (superadmin / SUPER_ADMIN)");
  console.log("  - ananya@infinity.local (ananyaverma / MEMBER)");
  console.log("  - david@infinity.local  (dokafor / MEMBER)");
  console.log("  - meera@infinity.local  (meerak / MODERATOR)");
  console.log("  - member@infinity.local (demo_member / MEMBER)");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
