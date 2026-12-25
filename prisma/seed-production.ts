import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Production bootstrap script: seeds ONLY structural community categories
 * and channels (zero dummy users, zero dummy projects, zero fake activity).
 */
const CATEGORIES = [
  {
    slug: "core",
    name: "Core",
    description: "General community discussions and platform updates.",
    order: 1,
    channels: [
      { slug: "general", name: "General", description: "Open introductions, ideas, and daily collaboration.", order: 1 },
      { slug: "announcements", name: "Announcements", description: "Platform updates, cohorts, and release notes.", order: 2 },
      { slug: "introductions", name: "Introductions", description: "Say hello and share what you want to build.", order: 3 },
      { slug: "help-support", name: "Help & Support", description: "Questions on setup, Git workflows, or onboarding.", order: 4 },
    ],
  },
  {
    slug: "engineering",
    name: "Engineering",
    description: "Technical threads across languages and stacks.",
    order: 2,
    channels: [
      { slug: "programming", name: "Programming", description: "Systems, algorithms, testing, and debugging practices.", order: 1 },
      { slug: "web-development", name: "Web Development", description: "Frontend architecture, APIs, accessibility, and CSS.", order: 2 },
      { slug: "ai-ml", name: "AI & Machine Learning", description: "Model evaluation, open datasets, and practical ML tools.", order: 3 },
      { slug: "devops", name: "DevOps", description: "CI/CD pipelines, containers, observability, and hosting.", order: 4 },
      { slug: "mobile-development", name: "Mobile Development", description: "iOS, Android, React Native, and Flutter engineering.", order: 5 },
    ],
  },
  {
    slug: "showcase",
    name: "Showcase",
    description: "Share shipped milestones, posters, and open source.",
    order: 3,
    channels: [
      { slug: "project-showcase", name: "Project Showcase", description: "Present open-source milestones and ask for code reviews.", order: 1 },
      { slug: "open-source", name: "Open Source", description: "Maintainer practices, licenses, and contributor guides.", order: 2 },
    ],
  },
];

async function main() {
  console.log("Bootstrapping structural community categories & channels (no dummy data)...");
  for (const cat of CATEGORIES) {
    const category = await prisma.communityCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, order: cat.order },
      create: { slug: cat.slug, name: cat.name, description: cat.description, order: cat.order },
    });

    for (const ch of cat.channels) {
      const channel = await prisma.communityChannel.upsert({
        where: { slug: ch.slug },
        update: { name: ch.name, description: ch.description, categoryId: category.id, order: ch.order },
        create: { slug: ch.slug, name: ch.name, description: ch.description, categoryId: category.id, order: ch.order },
      });

      const existingConv = await prisma.conversation.findFirst({
        where: { channelId: channel.id, type: "channel" },
      });
      if (!existingConv) {
        await prisma.conversation.create({
          data: { type: "channel", title: `#${channel.slug}`, channelId: channel.id },
        });
      }
    }
  }
  console.log("Structural bootstrap complete (0 dummy users, 0 dummy projects).");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
