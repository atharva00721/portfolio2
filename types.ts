import React from 'react';

export interface Experience {
  company: string;
  role: string;
  date: string;
  location: string;
  description: string[];
}

export interface Project {
  slug: string;
  title: string;
  description: string;
  longDescription?: string;
  techStack: string[];
  featured: boolean;
  category?: string;
  imageUrl?: string;
  videoUrl?: string;
  videoPoster?: string;
  screenshots?: { url: string; alt: string }[];
  demoUrl?: string;
  codeUrl?: string;
  ctaText?: string;
  ctaLink?: string;
  features?: string[];
  highlights?: string[];
  challenges?: string[];
  metrics?: {
    performance?: {
      loadTime?: string;
      apiResponse?: string;
      lighthouse?: {
        performance: number;
        accessibility: number;
        seo: number;
        bestPractices: number;
      };
    };
    development?: {
      timeToComplete?: string;
      commitCount?: number | string;
      bugsFixed?: number;
      featuresDelivered?: number;
      testsWritten?: number;
      testCoverage?: string;
    };
    learning?: {
      newTechnologies?: string[];
      technicalChallenges?: string[];
      timeInvested?: {
        research?: string;
        implementation?: string;
        testing?: string;
      };
    };
  };
  futureGoals?: string[];
  documentation?: {
    setup?: string;
    api?: string;
    usage?: string;
  };
  content?: React.ReactNode;
  gallery?: {
    title: string;
    note?: string;
    layout: 'phone' | 'wide';
    /** Trim every image to one shape, so the row keeps its height while they load. */
    cropped?: boolean;
    images: { url: string; alt: string }[];
  }[];
  role?: string;
  workflow?: string[];
  featureGroups?: { title: string; note?: string; items: string[] }[];
  limitations?: string[];
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface Education {
  institution: string;
  duration: string;
  degree: string;
}

export interface Social {
  name: string;
  link: string;
  label: string;
}

export interface Note {
  /** Left out when an article is not about one of my projects. */
  project?: string;
  slug: string;
  title: string;
  summary: string;
  topic: string;
  /** Laid out as a long field guide with numbered chapters. */
  guide?: boolean;
  sections: {
    title: string;
    body: string;
    /** One line pulled out under the body. */
    quote?: string;
    /** A rule shown as a row of pills under the demo. */
    formula?: string[];
    visual?: "press" | "guess" | "waits" | "tickets" | "again" | "drive" | "glide" | "guessroad" | "silence" | "schedule" | "stubborn" | "phone" | "kinder" | "shift" | "cabinet" | "cafe" | "slips" | "askonce" | "yourlist" | "itslist" | "askagain" | "patchit" | "compose" | "replay" | "swap" | "rules" | "morning" | "lateline" | "ooo" | "skip" | "pause" | "risk" | "bind" | "pipeline" | "threshold" | "loop" | "cause" | "cooldown" | "confide" | "channel";
    /** Short name in the chapter bar. Sections that have one are numbered. */
    chapter?: string;
    stage?: "architecture" | "identity" | "memory" | "connectors" | "permissions" | "execution" | "agents" | "approvals" | "traces" | "deployment";
    code?: { label: string; source: string };
  }[];
  references: { label: string; url: string }[];
}

export interface PlaygroundItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  demoUrl: string;
  techStack: string[];
  images?: string[];
  longDescription?: string;
  videoUrl?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  date: string;
  readTime: string;
  tags: string[];
  content: React.ReactNode;
}
