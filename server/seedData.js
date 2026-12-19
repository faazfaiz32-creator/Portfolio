export const INITIAL_PROFILE = {
  name: "FAIZ K A",
  shortName: "FAIZ",
  handle: "faiz-ka",
  role: "Full Stack Developer",
  headlineLines: ["Full-Stack", "Web Developer", "Building for", "Real Clarity."],
  positioning:
    "Bachelor of Computer Applications graduate (2023–2026, University of Calicut) trained in Python Full Stack Development. Building structured React interfaces backed by dependable Django and SQLite architecture.",
  availability: "OPEN TO JUNIOR FULL-STACK ROLES",
  location: "Kozhikode, Kerala, India",
  email: "faazfaiz32@gmail.com",
  phone: "",
  websiteUrl: "",
  githubUrl: "https://github.com/faazfaiz32-creator",
  githubHandle: "faazfaiz32-creator",
  linkedinUrl: "https://www.linkedin.com/in/faiz-k-a-09098b435",
  linkedinHandle: "faiz-k-a",
  portrait: {
    src: "/images/faiz-profile.png",
    width: 820,
    height: 900,
    alt: "Portrait of Faiz K A, Full Stack Developer",
  },
};

export const INITIAL_ABOUT = {
  kicker: "01 // ABOUT",
  headline: "Structured thinking from database schema to user interface.",
  lead:
    "I am Faiz K A, a BCA graduate (2023–2026) from Al Jamia Arts and Science College under the University of Calicut, with specialized training in Python Full Stack Development from Zoople Technologies.",
  paragraphs: [
    "My focus sits at the intersection of readable frontend interfaces and dependable server-side logic. I enjoy taking a problem from raw requirements—defining relational models in SQLite, writing clean views and routing in Django, and shaping responsive views in React—into software people can navigate effortlessly.",
    "Rather than over-engineering, I prioritize fundamentals: semantic HTML, maintainable CSS layouts, predictable component state, and clear separation between presentation and business logic.",
  ],
  pillars: [
    {
      index: "01",
      label: "INTERFACE ARCHITECTURE",
      detail:
        "Responsive, semantic layouts and stateful UI flows built with React, JavaScript, CSS3, and Bootstrap.",
    },
    {
      index: "02",
      label: "SERVER & DATA FLOW",
      detail:
        "Structured Django MVT applications, ORM modeling, and relational queries backed by SQLite.",
    },
    {
      index: "03",
      label: "ITERATIVE DELIVERY",
      detail:
        "Grounded computer science fundamentals paired with hands-on full-stack training and deliberate debugging.",
    },
  ],
};

export const INITIAL_RESUME_CONFIG = {
  targetRole: "Full Stack Developer",
  summaryOverride: "",
  showEmail: true,
  showPhone: false,
  showLocation: true,
  showGithub: true,
  showLinkedin: true,
  showWebsite: false,
  showAvailability: false,
  includeSummary: true,
  includeSkills: true,
  includeProjects: true,
  includeExperience: true,
  includeEducation: true,
  includeCertifications: true,
};

export const INITIAL_SKILLS = [
  {
    id: "skill-html5",
    name: "HTML5",
    category: "Frontend",
    level: "Core",
    icon: "",
    application:
      "Semantic document structure, accessible landmarks, forms, and clean DOM hierarchy.",
    includeInResume: true,
  },
  {
    id: "skill-css3",
    name: "CSS3",
    category: "Frontend",
    level: "Core",
    icon: "",
    application:
      "Grid & Flexbox architecture, responsive fluid typography, custom properties, and motion.",
    includeInResume: true,
  },
  {
    id: "skill-javascript",
    name: "JavaScript",
    category: "Frontend",
    level: "Core",
    icon: "",
    application:
      "ES6+ logic, DOM manipulation, asynchronous flows, and client-side interactivity.",
    includeInResume: true,
  },
  {
    id: "skill-react",
    name: "React",
    category: "Frontend",
    level: "Core",
    icon: "",
    application:
      "Component composition, hooks-driven state management, and single-page routing.",
    includeInResume: true,
  },
  {
    id: "skill-bootstrap",
    name: "Bootstrap",
    category: "Frontend",
    level: "Supporting",
    icon: "",
    application:
      "Rapid responsive grid prototyping and consistent UI utility patterns.",
    includeInResume: true,
  },
  {
    id: "skill-python",
    name: "Python",
    category: "Backend",
    level: "Core",
    icon: "",
    application:
      "Object-oriented programming, backend scripting, data processing, and clean business logic.",
    includeInResume: true,
  },
  {
    id: "skill-django",
    name: "Django",
    category: "Backend",
    level: "Core",
    icon: "",
    application:
      "MVT architecture, ORM models, URL routing, server templates, and form validation.",
    includeInResume: true,
  },
  {
    id: "skill-sqlite",
    name: "SQLite",
    category: "Database",
    level: "Core",
    icon: "",
    application:
      "Relational schema design, foreign-key relationships, migrations, and structured querying.",
    includeInResume: true,
  },
];

export const INITIAL_PROJECTS = [
  {
    id: "project-mini-travel-planner",
    slug: "mini-travel-planner",
    number: "01",
    name: "Mini Travel Planner",
    category: "FULL-STACK WEB APP",
    status: "Featured Concept",
    isFeatured: true,
    year: "Full-Stack Build",
    summary:
      "A centralized trip-planning web application designed to organize itineraries, destinations, and travel notes in one structured workspace.",
    purpose:
      "Replace fragmented notes and spreadsheets with a single web interface where travelers can organize trip details clearly.",
    problem:
      "Planning even short trips often scatters dates, destinations, and checklists across multiple apps, making itinerary review tedious.",
    contribution:
      "Designed the full-stack flow: Django backend models and routing paired with a responsive HTML/CSS/JavaScript frontend and SQLite persistence.",
    stack: ["HTML5", "CSS3", "JavaScript", "Django", "SQLite"],
    features: [
      "Structured itinerary and trip detail organization in one view",
      "Relational data modeling in SQLite via Django ORM",
      "Responsive layout tailored for quick lookup across desktop and mobile",
      "Clean separation of server-side routes and interactive UI controls",
    ],
    caseStudy: {
      overview:
        "Mini Travel Planner explores how a traditional Django MVT architecture and relational SQLite database can power a calm, clutter-free planning tool.",
      process:
        "Started by mapping the core trip entities (trips, stops, and schedule notes), designing the database relations first, and then layering responsive templates and client-side interactions.",
      architecture:
        "Django handles URL routing, view controllers, and ORM persistence to SQLite, while vanilla JavaScript enhances dynamic interactions without heavy frontend overhead.",
      challenges: [
        "Keeping trip creation and editing flows intuitive without overwhelming the user with dense forms.",
        "Structuring database relations cleanly so itinerary items remain ordered and easy to update.",
      ],
      solutions: [
        "Organized trip views around concise visual cards and clear status cues.",
        "Used Django ORM foreign-key modeling with explicit ordering and validation.",
      ],
      outcome:
        "Demonstrates end-to-end CRUD workflow design across Python, Django, SQLite, and vanilla frontend technologies.",
    },
    previewType: "travel",
    imageUrl: "",
    liveUrl: "",
    githubUrl: "",
    includeInResume: true,
  },
  {
    id: "project-study-tracker",
    slug: "study-tracker",
    number: "02",
    name: "Study Tracker",
    category: "PRODUCTIVITY TOOL",
    status: "Personal Build",
    isFeatured: true,
    year: "Frontend Build",
    summary:
      "A focused React study companion for structuring learning goals, monitoring weekly consistency, and reinforcing daily study habits.",
    purpose:
      "Give learners a lightweight, distraction-free dashboard to turn broad study goals into trackable weekly sessions.",
    problem:
      "Self-directed learners often lose momentum when progress across multiple topics isn't visible in a clear, encouraging format.",
    contribution:
      "Built the component architecture, stateful progress indicators, and responsive CSS layout in React.",
    stack: ["React", "JavaScript", "CSS3"],
    features: [
      "Goal and topic tracking organized around weekly consistency",
      "Visual progress feedback designed for quick daily check-ins",
      "Modular React components with clean state flow",
      "Responsive layout adapting cleanly from laptop to mobile viewports",
    ],
    caseStudy: {
      overview:
        "Study Tracker was built as a focused React application to practice state-driven UI updates and clear data visualization without external chart bloat.",
      process:
        "Defined the minimal set of signals a student actually needs—current week focus, completion percentage, and daily cadence—and structured React state around those primitives.",
      architecture:
        "Componentized React UI separating summary indicators, weekly activity bars, and goal controls, styled with custom CSS variables.",
      challenges: [
        "Keeping progress feedback motivating and scannable without turning the screen into a noisy analytics dashboard.",
      ],
      solutions: [
        "Paired a single primary consistency metric with a restrained 7-day cadence view and clear typography.",
      ],
      outcome:
        "Strengthened practical command of React hooks, derived UI state, and responsive CSS layout design.",
    },
    previewType: "study",
    imageUrl: "",
    liveUrl: "",
    githubUrl: "",
    includeInResume: true,
  },
  {
    id: "project-frontend-experiments",
    slug: "frontend-experiments",
    number: "03",
    name: "Frontend Experiments",
    category: "UI & FRONTEND",
    status: "Ongoing Lab",
    isFeatured: false,
    year: "UI Practice",
    summary:
      "A curated collection of responsive layouts, interactive components, and visual studies created to sharpen frontend engineering craft.",
    purpose:
      "Test layout patterns, typography scales, and reusable UI primitives outside the constraints of a single application.",
    problem:
      "Mastering CSS Grid, responsive breakpoints, and component composition requires isolated experimentation beyond standard tutorials.",
    contribution:
      "Authored custom responsive sections, Bootstrap grid explorations, and reusable React UI components.",
    stack: ["HTML5", "CSS3", "Bootstrap", "React"],
    features: [
      "Responsive grid and editorial typography studies",
      "Reusable navigation, card, and interactive state components",
      "Comparison between custom CSS architecture and Bootstrap utilities",
      "Cross-viewport testing for desktop, tablet, and mobile breakpoints",
    ],
    caseStudy: {
      overview:
        "Frontend Experiments serves as an engineering sandbox for refining visual hierarchy, responsive edge cases, and interactive component patterns.",
      process:
        "Selected real-world interface patterns—split hero headers, multi-column responsive grids, and interactive panels—and rebuilt them from scratch.",
      architecture:
        "Combines standalone HTML/CSS prototypes with modular React component exercises and Bootstrap layout comparisons.",
      challenges: [
        "Preventing layout shifts and horizontal overflow across narrow mobile viewports (320px–480px).",
      ],
      solutions: [
        "Applied fluid CSS clamp() sizing, minmax() grid tracks, and strict box-sizing discipline.",
      ],
      outcome:
        "Built a repeatable mental library of responsive CSS patterns and cleaner component structure applied across larger projects.",
    },
    previewType: "frontend",
    imageUrl: "",
    liveUrl: "",
    githubUrl: "",
    includeInResume: true,
  },
];

export const INITIAL_EDUCATION = [
  {
    id: "calicut-bca",
    period: "2023 — 2026",
    kind: "DEGREE",
    title: "Bachelor of Computer Applications (BCA)",
    institution: "University of Calicut",
    subInstitution: "Al Jamia Arts and Science College",
    location: "Kozhikode, Kerala, India",
    summary:
      "Undergraduate degree focused on computer applications, programming logic, web technologies, and relational database fundamentals.",
    highlights: [
      "Core computer science & application development coursework",
      "Relational database modeling and SQL fundamentals",
      "Web programming and software engineering principles",
    ],
    includeInResume: true,
  },
  {
    id: "zoople-python",
    period: "FULL-STACK TRAINING",
    kind: "CERTIFICATION COURSE",
    title: "Python Full Stack Development",
    institution: "Zoople Technologies",
    subInstitution: "Practical Full-Stack Program",
    location: "Kerala, India",
    summary:
      "Hands-on full-stack development program bridging backend Python/Django engineering with modern frontend interfaces.",
    highlights: [
      "Backend web architecture using Python & Django MVT",
      "Database integration and schema workflows with SQLite",
      "Frontend implementation with HTML5, CSS3, JavaScript, Bootstrap, and React",
    ],
    includeInResume: true,
  },
];

export const INITIAL_SOCIAL_LINKS = [
  {
    id: "contact-email",
    label: "EMAIL",
    value: "faazfaiz32@gmail.com",
    href: "mailto:faazfaiz32@gmail.com",
    external: false,
    description: "Direct inbox for junior developer roles & collaborations",
  },
  {
    id: "contact-github",
    label: "GITHUB",
    value: "github.com/faazfaiz32-creator",
    href: "https://github.com/faazfaiz32-creator",
    external: true,
    description: "Code repositories and ongoing practice",
  },
  {
    id: "contact-linkedin",
    label: "LINKEDIN",
    value: "linkedin.com/in/faiz-k-a",
    href: "https://www.linkedin.com/in/faiz-k-a-09098b435",
    external: true,
    description: "Professional profile and academic background",
  },
];
