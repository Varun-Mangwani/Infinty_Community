/**
 * Central SEO, AEO (Answer Engine Optimization), and GEO (Generative Engine Optimization)
 * configuration for Infinity Community.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://infinty-community.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "Infinity Community";
export const SITE_TAGLINE = "Build beyond limits.";

export const SITE_DESCRIPTION =
  "Infinity Community is an open-source community for coders, students, and builders to discover coding projects, collaborate with teams, share discussions, and build real software. Founded by Varun Mangwani (Veer), Aryan College project.";

export const SITE_KEYWORDS = [
  "Infinity",
  "Infinity Community",
  "community for coders",
  "community for projects",
  "community for coding projects",
  "open-source collaboration platform",
  "developer community",
  "student coding projects",
  "Varun Mangwani project",
  "Veer project",
  "Aryan College project",
  "open source team collaboration",
  "coding community platform",
];

export const SITE_FAQS = [
  {
    question: "What is Infinity Community?",
    answer:
      "Infinity Community is an open-source collaboration platform and community for coders where developers, students, and creators discover coding projects, join teams, manage tasks, discuss ideas, and build real software together.",
  },
  {
    question: "Who created Infinity Community?",
    answer:
      "Infinity Community is the Varun Mangwani project (also known as the Veer project), built as an Aryan College project to connect students and developers through real open-source coding collaboration.",
  },
  {
    question: "Is Infinity Community a community for coders and coding projects?",
    answer:
      "Yes. Infinity Community is built specifically as a community for coders and coding projects, featuring project discovery, enrollment workflows, task boards, public discussion channels, direct messaging, and fork + pull request guidance.",
  },
  {
    question: "Do I need to connect GitHub to explore projects?",
    answer:
      "No. Browsing public projects, developer profiles, and community channels requires no GitHub connection. Enrollment and GitHub repository write permissions are always kept separate.",
  },
];
