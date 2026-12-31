import React from 'react';
import { Project, Experience, Social, SkillCategory, BlogPost, PlaygroundItem } from './types';

export const EMAIL = "atharvaraj@gmail.com";
export const PHONE = "+91 7471134354";

export const PAGES: [href: string, label: string][] = [
  ["/projects", "Projects"],
  ["/experience", "Experience"],
  ["/notes", "Blog"],
  ["/resume.pdf", "Résumé"],
];

export const SOCIALS: Social[] = [
  { name: "GitHub", link: "https://github.com/atharva00721", label: "@atharva00721" },
  { name: "LinkedIn", link: "https://linkedin.com/in/atharvarajthakur", label: "Atharva Raj Singh Thakur" },
  { name: "Twitter", link: "https://x.com/codepaglu", label: "@codepaglu" },
  { name: "Email", link: `mailto:${EMAIL}`, label: EMAIL },
];

export const EXPERIENCE: Experience[] = [
  {
    company: "Morphic",
    role: "Product Engineer – AI Agents",
    date: "Jun 2026 – Present",
    location: "Bengaluru, India",
    description: [
      "I own the AI agent stack, from runtime architecture, tool orchestration and workspace memory to durable automations.",
      "Built multi-agent container pools on GMI Cloud, with lifecycle management and automated deployments.",
      "Built streaming generative UI and agent experiences for the web, Slack and Telegram, with workspace security and human-in-the-loop approvals.",
      "Developed nine platform integrations, including Salesforce, HubSpot and Google, and migrated application data from PostgreSQL to MongoDB.",
      "Runtime optimizations reduced benchmarked agent response latency by 40%, tool-definition tokens by 89%, and estimated model costs by 31%."
    ]
  },
  {
    company: "Upsurge Labs",
    role: "Junior developer",
    date: "Sep 2025 – Jan 2026",
    location: "Bangalore, India",
    description: [
      "Worked on client-side features and UI fixes, then tested key workflows in Bhindi and OpenBio.",
      "Reproduced bugs, verified fixes and ran regression checks across both products."
    ]
  },
  {
    company: "Play-In Trampoline Park",
    role: "Freelance web developer",
    date: "Jan – Feb 2024",
    location: "Indore, India",
    description: [
      "Launched a responsive WordPress site with bookings, directions and event listings.",
      "Created a walkthrough so staff could update the site themselves."
    ]
  }
];

export const PROJECTS: Project[] = [
  {
    slug: "yaan",
    title: "Yaan",
    featured: true,
    description: "A booking and dispatch platform for electric cabs in Indore. I built three web apps and three mobile apps mostly solo.",
    longDescription: "A rider requests a cab, a dispatcher assigns a car, and a driver picks up the passenger. Those three people can be looking at different versions of the same trip. I built Yaan mostly solo for a client, with PostgreSQL responsible for the rules that have to hold across all six apps.",
    techStack: [
      "TypeScript",
      "Next.js",
      "React Native",
      "Expo",
      "PostgreSQL",
      "Drizzle",
      "Better Auth",
      "Bun",
      "QStash",
      "Sentry",
      "Vitest",
      "Playwright"
    ],
    imageUrl: "/yaan/site-home.webp",
    videoUrl: "/yaan/launch.mp4",
    videoPoster: "/yaan/launch-poster.webp",
    demoUrl: "https://yaancabs.in",
    gallery: [
      {
        title: "Rider app (iOS)",
        note: "An iOS simulator running the native app in development. Home and Account show my own account. The other screens use demo data.",
        layout: "phone",
        images: [
          {
            url: "/yaan/rider-home.webp",
            alt: "Home"
          },
          {
            url: "/yaan/rider-account.webp",
            alt: "Account and free ride progress"
          },
          {
            url: "/yaan/rider-welcome.webp",
            alt: "Welcome"
          },
          {
            url: "/yaan/rider-trips.webp",
            alt: "Upcoming trips"
          },
          {
            url: "/yaan/rider-refer.webp",
            alt: "Refer a friend"
          }
        ]
      },
      {
        title: "Driver app",
        note: "Native build on an iOS simulator with demo data.",
        layout: "phone",
        images: [
          {
            url: "/yaan/driver-home.webp",
            alt: "Home"
          },
          {
            url: "/yaan/driver-ride.webp",
            alt: "Ride details"
          },
          {
            url: "/yaan/driver-trips.webp",
            alt: "Trips"
          }
        ]
      },
      {
        title: "Admin console and website",
        note: "All rides and revenue shown here are simulated.",
        layout: "wide",
        images: [
          {
            url: "/yaan/admin-dashboard.webp",
            alt: "Daily overview"
          },
          {
            url: "/yaan/admin-analytics.webp",
            alt: "Analytics"
          },
          {
            url: "/yaan/admin-referrals.webp",
            alt: "Referral controls"
          },
          { url: "/yaan/site-home.webp", alt: "Yaan marketing website" }
        ]
      },
      {
        title: "On a phone",
        note: "The marketing site and admin web console at phone size.",
        layout: "phone",
        images: [
          {
            url: "/yaan/site-phone.webp",
            alt: "Marketing site"
          },
          {
            url: "/yaan/admin-phone-overview.webp",
            alt: "Admin overview"
          },
          {
            url: "/yaan/admin-phone-bookings.webp",
            alt: "Admin bookings"
          }
        ]
      }
    ],
    role: "Full-stack engineer · Built mostly solo",
    metrics: {
      development: {
        timeToComplete: "Since Nov 2026"
      }
    },
    workflow: [
      "Three Next.js apps and three Expo apps share design tokens in a TypeScript monorepo.",
      "PostgreSQL enforces scheduling and budget rules. Drizzle connects the application to the database.",
      "QStash schedules background work. MSG91 handles WhatsApp and SMS, and Sentry captures errors.",
      "Staff can also use an AI assistant through an MCP server. High-impact actions require a dry run and confirmation."
    ],
    challenges: [
      "Two dispatchers can select the same car before either saves. Transactional locks and overlap checks in PostgreSQL prevent a second assignment from booking that car for the same time.",
      "A dropped response can leave a rider unsure whether a booking succeeded. The app recovers the result of the original request before creating another ride. Drivers can queue updates offline.",
      "Two rewards can each fit the remaining budget and still exceed it together. Checking the balance under a database lock keeps concurrent rewards and campaign sends within their limits."
    ],
    featureGroups: [
      {
        title: "Riders, drivers and dispatchers",
        items: [
          "Riders see the fare up front, schedule multi-stop trips and share ride details with trusted contacts. A PIN confirms pickup.",
          "Drivers manage upcoming trips in English or Hindi. Dispatchers approve bookings, assign vehicles and manage driver time off.",
          "Operations staff maintain versioned pricing and traffic rules, review safety reports and manage the fleet."
        ]
      },
      {
        title: "Offers and messaging",
        items: [
          "Referral credits depend on a completed paid ride. Personal coupons belong to one rider. Both have budget controls.",
          "Staff can combine ride history, location and spend to define audiences, then compare campaign variants with a holdout group.",
          "WhatsApp sends check consent, opt-outs, duplicate events and spend limits. Test environments restrict delivery to approved numbers."
        ]
      }
    ],
    limitations: [
      "Service is limited to Indore. Online payments are in development.",
      "The iOS apps are unreleased. The native admin app is Android only.",
      "WhatsApp campaigns do not track link taps yet."
    ],
    futureGoals: [
      "Add online payments and iOS Live Activities.",
      "Support English and Hindi message variants and compare link engagement across WhatsApp and push notifications."
    ]
  },
  {
    slug: "openui-device-kit",
    title: "OpenUI Device Kit",
    category: "Embedded UI",
    featured: true,
    description: "A C++ renderer that turns streamed OpenUI into native LVGL widgets and keeps your edits when the stream drops.",
    longDescription: "OpenUI is a language AI models can use to describe an interface, and it usually ends up in a browser. I wanted the same output on the small screens found on devices. This renderer builds native LVGL widgets while the response is still arriving, and handles the awkward case where the connection fails halfway through an edit.",
    techStack: [
      "C++17",
      "LVGL",
      "Node.js",
      "WebAssembly",
      "CMake",
      "ESP-IDF"
    ],
    imageUrl: "/openui-device-kit/cover.webp",
    videoUrl: "/openui-device-kit/launch.mp4",
    videoPoster: "/openui-device-kit/launch-poster.webp",
    codeUrl: "https://github.com/atharva00721/openui-device-kit",
    demoUrl: "https://spectre-panel.vercel.app",
    gallery: [
      {
        title: "Losing the Stream Mid-Edit",
        note: "Frames from the C++ renderer running on a desktop, enlarged from 480 × 360.",
        layout: "wide",
        images: [
          { url: "/openui-device-kit/edit.webp", alt: "The slider moves from 42% to 70% while the interface is still arriving" },
          { url: "/openui-device-kit/interrupted.webp", alt: "The stream fails, so Apply locks and the 70% edit stays" },
          { url: "/openui-device-kit/recovered.webp", alt: "The retry finishes, the edit is still 70% and Apply unlocks" }
        ]
      }
    ],
    workflow: [
      "Parse: The official OpenUI parser reads the response as it streams in.",
      "Check: Each partial result becomes a small, size-limited frame. An invalid frame never replaces the last good screen.",
      "Draw: The C++ library builds real LVGL widgets from that frame. It needs no browser or Node.js of its own.",
      "Act: Apply unlocks only after the full response arrives, and each press sends one event."
    ],
    challenges: [
      "A retry should not undo your work: The new response brings its own default values. An edit survives only when the retry is for the same document and the same control.",
      "Half an interface can look finished: A dropped connection could leave a working button on an incomplete screen, so Apply stays locked until the stream ends properly.",
      "Updates can arrive during a drag: The renderer holds the newest layout until the slider is released, so the control does not move under your finger."
    ],
    limitations: [
      "It has not been tested on a physical screen yet. The ESP32-S3 firmware compiles, but does not drive a display.",
      "It supports a limited set of OpenUI components, with one slider and one Apply action per document.",
      "The playground on the live site is a browser simulation. The native renderer runs from the source code."
    ],
    futureGoals: [
      "Run it on an ESP32-S3 with a real display."
    ]
  },
  {
    slug: "mimick-me",
    title: "Mimick-Me",
    category: "AI tools",
    featured: true,
    description: "A portfolio builder that turns client conversations into project briefs and booked meetings.",
    longDescription: "Freelancers often collect a brief in one place and schedule the meeting somewhere else. I connected a portfolio, an embedded chat widget and a lead dashboard so a conversation can carry through to a Calendly booking.",
    techStack: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Vercel AI SDK",
      "TanStack Query",
      "QStash",
      "Calendly"
    ],
    imageUrl: "/mimick-me/dashboard.png",
    screenshots: [
      {
        url: "/mimick-me/leads.png",
        alt: "Intelligent Lead Management"
      },
      {
        url: "/mimick-me/AI-Agent.png",
        alt: "AI Onboarding Agent"
      },
      {
        url: "/mimick-me/portfolio center.png",
        alt: "Dynamic Portfolio Center"
      },
      {
        url: "/mimick-me/analytics.png",
        alt: "Performance Analytics"
      },
      {
        url: "/mimick-me/custom-sub-domain.png",
        alt: "Custom Sub-domain Configuration"
      }
    ],
    codeUrl: "https://github.com/atharva00721/Mimick-Me",
    demoUrl: "https://www.mimick.me/",
    videoUrl: "/mimick-me/launch.mp4",
    videoPoster: "/mimick-me/launch-poster.webp",
    challenges: [
      "External research can take longer than submitting a brief. I moved the follow-up work into background jobs so a slow provider does not block the initial interaction.",
      "Generated portfolios vary in length. The credit calculation uses the sections the model actually produces, represented as structured JSON."
    ],
    features: [
      "Generate an editable portfolio from an onboarding conversation.",
      "Collect requirements, budget and availability through an embedded assistant.",
      "Keep meeting bookings and incoming leads together using Calendly webhooks."
    ]
  },
  {
    slug: "codebased",
    title: "Codebased",
    category: "Developer tools",
    featured: true,
    description: "Ask how a GitHub repository works, trace what a change would affect, and check the code behind each answer.",
    longDescription: "When I open an unfamiliar repository, I want to know where a behaviour lives and what else depends on it. Codebased indexes the code by meaning and maps how files and functions connect. It uses both to answer questions, then shows the code it relied on so the reader can check.",
    techStack: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "pgvector",
      "Prisma",
      "Vercel AI SDK",
      "Gemini",
      "Trigger.dev",
      "Redis"
    ],
    imageUrl: "/codebased/modules.webp",
    videoUrl: "/codebased/launch.mp4",
    videoPoster: "/codebased/launch-poster.webp",
    screenshots: [
      {
        url: "/codebased/home.webp",
        alt: "Codebased home page"
      }
    ],
    demoUrl: "https://codebased-v2.vercel.app",
    challenges: [
      "Similar code is not always related code: A vector search can find a function and miss its callers. I combine it with a graph of imports, calls and definitions, then rank both sets of results together.",
      "Different questions need different evidence: A question about impact should lean on the graph, while an exact file or function name should put that code first. The ranking changes with the kind of question.",
      "Repositories keep changing: Pushes arrive through GitHub webhooks and are processed in background jobs, which also clear stale cached answers and wiki pages.",
      "A confident guess is worse than no answer: When the search finds too little relevant code, the app says so and suggests a narrower question."
    ],
    features: [
      "Ask questions in plain language and inspect the files and lines used.",
      "See which files a change could affect, with a risk level for each.",
      "Generate a repository wiki and refresh only the pages affected by new commits.",
      "Return to saved conversations with earlier context intact."
    ]
  },
  {
    slug: "devhack-terminal",
    title: "DevHack Terminal",
    category: "Creative development",
    featured: true,
    description: "A playable terminal that reveals hackathon details as visitors solve command-line puzzles.",
    longDescription: "I built a launch page for Echelon Dev Society where visitors uncover the event details by typing commands. The terminal starts with a boot sequence and responds to puzzle answers, requests for hints and hidden commands.",
    techStack: [
      "Next.js",
      "TypeScript",
      "Framer Motion",
      "Tailwind CSS"
    ],
    imageUrl: "/edsterminal/terminal.webp",
    screenshots: [
      {
        url: "/edsterminal/loading.webp",
        alt: "Terminal boot-up animation with glowing green text"
      },
      {
        url: "/edsterminal/signin.webp",
        alt: "Terminal login interface with authentication prompt"
      },
      {
        url: "/edsterminal/terminal.webp",
        alt: "Main terminal interface showing command input and response"
      },
      {
        url: "/edsterminal/demo.webp",
        alt: "Interactive puzzle solving interface with command history"
      },
      {
        url: "/edsterminal/admin.webp",
        alt: "Administrator view showing system controls and monitoring"
      }
    ],
    codeUrl: "https://github.com/atharva00721/EDS-Terminal-Promo",
    demoUrl: "https://devhack-cooking.vercel.app/",
    challenges: [
      "An empty prompt is a difficult starting point for a first-time visitor. Inline hints and immediate command feedback help players find the next step without leaving the terminal.",
      "The interface has to remember earlier answers. Puzzle progression determines what gets revealed when a command runs."
    ]
  },
  {
    slug: "presently",
    title: "PresentLy",
    category: "Productivity",
    featured: false,
    description: "Turn a prompt into a slide deck, then edit the outline, layout and theme.",
    longDescription: "Gemini produces an initial outline. A live preview lets the author refine individual sections and swap themes.",
    techStack: [
      "Next.js",
      "Gemini",
      "Zustand",
      "PostgreSQL"
    ],
    imageUrl: "/presently/hero.webp",
    screenshots: [
      {
        url: "/presently/auth.webp",
        alt: "PresentLy auth interface made with BetterAuth"
      },
      {
        url: "/presently/outlines.webp",
        alt: "Generate outlines with one prompt"
      },
      {
        url: "/presently/themes.webp",
        alt: "Choose from a variety of premade themes"
      },
      {
        url: "/presently/ppt.webp",
        alt: "Edit presentations"
      }
    ],
    demoUrl: "https://presntlypro.vercel.app/"
  },
  {
    slug: "the-watcher",
    title: "The Watcher",
    category: "Computer vision",
    featured: false,
    description: "A camera monitoring prototype that flags potential incidents for review.",
    longDescription: "The pipeline extracts frames with OpenCV, runs detection models and sends alerts with frame context through Telegram. A generated incident report gives the reviewer a starting point for inspecting the footage.",
    techStack: [
      "Python",
      "OpenCV",
      "PyTorch",
      "Flask",
      "Qwen2.5"
    ],
    imageUrl: "/theWatcher/flowchart.jpg",
    codeUrl: "https://github.com/atharva00721/The-Watcher",
    demoUrl: "https://watcher.arvie.tech"
  },
  {
    slug: "lost-letters",
    title: "Lost Letters",
    category: "Social writing",
    featured: false,
    description: "An anonymous letter editor and shared library for personal stories.",
    longDescription: "The editor gives writers space to compose and format a letter without attaching a name. Published letters appear on a shared wall where readers can browse the collection.",
    techStack: [
      "Next.js",
      "TypeScript",
      "Prisma",
      "PostgreSQL",
      "Tailwind CSS"
    ],
    imageUrl: "/lostletters/cover.png",
    screenshots: [
      {
        url: "/lostletters/ss1.png",
        alt: "Lost Letters Interface Demo"
      },
      {
        url: "/lostletters/ss2.png",
        alt: "Lost Letters Letter Library"
      },
      {
        url: "/lostletters/ss3.png",
        alt: "Lost Letters Create Your Letter"
      }
    ],
    codeUrl: "https://github.com/atharva00721/lost-letters",
    demoUrl: "https://lostletters.arvie.tech"
  }
];

export const SKILLS: SkillCategory[] = [
  { category: "Web & mobile", skills: ["TypeScript", "React", "Next.js", "React Native", "Expo"] },
  { category: "Backend & data", skills: ["Node.js", "Python", "PostgreSQL", "Drizzle", "Redis"] },
  { category: "Delivery & testing", skills: ["Docker", "GitHub Actions", "Vercel", "Vitest", "Playwright"] },
];

export const EDUCATION = {
  institution: "Chameli Devi Group of Institutions",
  degree: "B.Tech in Artificial Intelligence & Data Science",
  location: "Indore, India",
  duration: "Started Aug 2022",
};

export const BLOG_POSTS: BlogPost[] = [
  {
    id: '1',
    title: "The Art of Minimalism in Code",
    slug: "art-of-minimalism",
    date: "Nov 15, 2024",
    readTime: "5 min",
    tags: ["Design", "Philosophy"],
    excerpt: "Why less is often more when it comes to sustainable software architecture.",
    content: (
      <>
        <p>
          In an era where frameworks bloat and dependencies spiral, the act of writing minimal, clean code has become a form of rebellion. It is not just about reducing file size; it is about reducing cognitive load. When we strip away the superfluous, we are left with logic that speaks for itself.
        </p>
        <p>
          Consider the function that does one thing well. It is testable, readable, and reusable. Contrast this with the &apos;God Object&apos; that knows too much and does too much. The latter is a liability, a debt we pay with every future refactor.
        </p>
        <p>
          Minimalism in design parallels this. A user interface cluttered with options paralyzes the user. A layout that breathes, with ample whitespace and clear typography, guides them. As developers, we are also designers of systems. We must curate the experience for the end-user and the developer who comes after us.
        </p>
        <p>
          True elegance is found in the solution that looks obvious in retrospect. It is the result of iterating past the complex to find the simple. As Da Vinci said, &quot;Simplicity is the ultimate sophistication.&quot; In code, this means favoring composition over inheritance, pure functions over side effects, and clarity over cleverness.
        </p>
      </>
    )
  },
  {
    id: '2',
    title: "Embracing the Chaos of GenAI",
    slug: "embracing-genai",
    date: "Oct 28, 2024",
    readTime: "4 min",
    tags: ["AI", "Future"],
    excerpt: "Navigating the unpredictable waters of LLMs and what it means for traditional engineering.",
    content: (
      <>
        <p>
          Generative AI has introduced a probabilistic element to a field that was once strictly deterministic. Software engineering used to be about defined inputs and expected outputs. Now, we wrestle with prompts, temperature settings, and hallucinations.
        </p>
        <p>
          This shift is terrifying for some, but exhilarating for others. It demands a new skillset: the intuition to guide a model, the skepticism to verify its output, and the creativity to combine these stochastic engines with rigid business logic.
        </p>
        <p>
          We are no longer just coding logic; we are orchestrating intelligence. The role of the developer is shifting from &apos;builder&apos; to &apos;conductor&apos;. We define the constraints, set the tempo, and let the models generate the melody. But we must remain the critics. We must ensure the result is not just syntactically correct, but semantically meaningful and ethically sound.
        </p>
        <p>
          The chaos is where the opportunity lies. Those who can tame the unpredictability of these models and harness them for reliable workflows will define the next decade of software.
        </p>
      </>
    )
  },
  {
    id: '3',
    title: "The Return of Serifs",
    slug: "return-of-serifs",
    date: "Sep 12, 2024",
    readTime: "3 min",
    tags: ["Typography", "Design"],
    excerpt: "Digital design is finally looking back to print for inspiration, and it's beautiful.",
    content: (
      <>
        <p>
          For too long, the web was dominated by the utilitarian cleanliness of sans-serif typefaces. Inter, Roboto, San Francisco—they are functional, legible, and safe. But they lack soul. They lack the ink-bleed warmth of a printed page.
        </p>
        <p>
          We are witnessing a renaissance of editorial design on the web. Designers are rediscovering the authority and elegance of serifs. Fonts like Instrument Serif, Playfair Display, and Merriweather are taking center stage, not just for body copy, but for bold, declarative headlines.
        </p>
        <p>
          This trend signals a maturity in digital media. We are no longer trying to look like &apos;tech&apos;. We are trying to look like &apos;culture&apos;. We are borrowing from centuries of print tradition—grids, drop caps, justified text—and applying them to the fluid canvas of the browser.
        </p>
        <p>
          It is a welcome shift. It makes reading on a screen feel less like scanning a terminal and more like absorbing a story. It brings a human touch back to the pixel-perfect precision of our screens.
        </p>
      </>
    )
  }
];

export const PLAYGROUND_ITEMS: PlaygroundItem[] = [
  {
    id: "1",
    title: "Neon Cyberpunk City",
    description: "A 3D interactive city built with Three.js and React Three Fiber.",
    imageUrl: "/mock/1.jpg",
    demoUrl: "https://example.com/cyberpunk",
    techStack: ["Three.js", "R3F", "GLSL"],
    longDescription: "An immersive exploration of a futuristic cityscape, rendered in real-time using WebGL. This experiment pushes the boundaries of browser-based 3D graphics, featuring dynamic lighting, procedural generation, and post-processing effects that create a dense, atmospheric environment.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    images: ["/mock/2.jpg", "/mock/3.jpg", "/mock/4.jpg"]
  },
  {
    id: "2",
    title: "Liquid Distortion Slider",
    description: "WebGL based image slider with liquid distortion effects using OGL.",
    imageUrl: "/mock/5.jpg",
    demoUrl: "https://example.com/liquid",
    techStack: ["OGL", "GSAP", "WebGL"],
    longDescription: "A study in fluid dynamics and image manipulation. This slider uses custom shaders to create a liquid-like distortion effect during transitions, giving the interface a tactile, organic feel that responds to user interaction.",
    images: ["/mock/6.jpg", "/mock/7.jpg", "/mock/8.jpg"]
  },
  {
    id: "3",
    title: "Kinetic Typography",
    description: "Interactive typography experiments using variable fonts and matter.js.",
    imageUrl: "/mock/3.jpg",
    demoUrl: "https://example.com/typography",
    techStack: ["Matter.js", "Canvas", "GSAP"],
    longDescription: "Breaking the grid with physics-based typography. This experiment combines variable fonts with a 2D physics engine to create text that falls, collides, and reacts to gravity and mouse inputs, turning reading into a playful experience.",
    images: ["/mock/1.jpg", "/mock/2.jpg", "/mock/4.jpg"]
  },
  {
    id: "4",
    title: "Particle Morphing",
    description: "GPU accelerated particle system that morphs between 3D models.",
    imageUrl: "/mock/7.jpg",
    demoUrl: "https://example.com/particles",
    techStack: ["Three.js", "GPGPU", "Shaders"],
    longDescription: "A performance-focused particle system capable of rendering thousands of points. The particles seamlessly morph between different 3D shapes, driven by GPGPU computations for smooth, high-frame-rate animations.",
    images: ["/mock/5.jpg", "/mock/6.jpg", "/mock/8.jpg"]
  }
  ,
  {
    id: "5",
    title: "Abstract Data Viz",
    description: "Generative art and data visualization using D3.js and Canvas.",
    imageUrl: "/mock/2.jpg",
    demoUrl: "https://example.com/dataviz",
    techStack: ["D3.js", "Canvas", "Math"],
    longDescription: "Transforming raw data into visual poetry. This experiment explores the intersection of mathematics and art, using algorithms to generate complex, organic patterns from structured datasets.",
    images: ["/mock/1.jpg", "/mock/3.jpg", "/mock/5.jpg"]
  },
  {
    id: "6",
    title: "AR Product Viewer",
    description: "WebXR based product viewer with real-time lighting estimation.",
    imageUrl: "/mock/4.jpg",
    demoUrl: "https://example.com/ar",
    techStack: ["WebXR", "Three.js", "React"],
    longDescription: "Bridging the digital and physical worlds. This WebXR experiment allows users to place virtual objects in their real-world environment, featuring realistic lighting and shadow estimation for true immersion.",
    images: ["/mock/6.jpg", "/mock/7.jpg", "/mock/8.jpg"]
  }
];
