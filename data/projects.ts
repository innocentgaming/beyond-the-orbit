export type ProjectFilterId =
  | 'all'
  | 'ai-ml'
  | 'healthcare'
  | 'cybersecurity'
  | 'web'
  | 'sustainability'
  | 'other';

export interface ProjectFilter {
  id: ProjectFilterId;
  label: string;
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  filters: ProjectFilterId[];
  featured?: boolean;
  achievementBadge?: string;
  description: string;
  liveUrl: string;
  githubUrl?: string;
  accent: string;
  secondaryAccent: string;
  visualKey:
    | 'medilink'
    | 'medistock'
    | 'scamshield'
    | 'breathesmart'
    | 'ecotrack'
    | 'stadiumgpt'
    | 'clarity';
  /** Verified from GitHub repository languages & live deployment inspection */
  techStack: string[];
  techSourceNote: string;
  caseStudy: {
    context: string;
    challenge: string;
    approach: string;
    solution: string;
    features?: string[];
    learnings?: string;
  };
}

export const PROJECT_FILTERS: ProjectFilter[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'ai-ml', label: 'AI / ML' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'cybersecurity', label: 'Cybersecurity' },
  { id: 'web', label: 'Web Development' },
  { id: 'sustainability', label: 'Sustainability' },
  { id: 'other', label: 'Other' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'medilink-care',
    number: '01',
    title: 'MediLink CARE',
    subtitle: 'Coordinated Assistance & Record Engine',
    categoryLabel: 'Healthcare · Web Platform',
    filters: ['healthcare', 'web'],
    featured: true,
    achievementBadge: 'FIRST PRIZE — FIT-FEST 2026',
    description:
      'A healthcare platform focused on clinic appointments, patient management and emergency coordination.',
    liveUrl: 'https://fit-fest-2026-hackathon-medi.vercel.app/',
    githubUrl: 'https://github.com/innocentgaming/FIT-FEST_2026_HACKATHON_medi',
    accent: '#22d3ee',
    secondaryAccent: '#48C6FF',
    visualKey: 'medilink',
    techStack: ['JavaScript', 'HTML', 'CSS', 'Docker'],
    techSourceNote: 'Verified from GitHub repository languages',
    caseStudy: {
      context:
        'Built for FIT-FEST 2026, MediLink CARE addresses the coordination gap between patients, local clinics, and urgent medical requests.',
      challenge:
        'Healthcare workflows often split appointments, records, and emergency assistance across disconnected steps, slowing down response and clarity.',
      approach:
        'Designed a unified web platform bringing clinic appointment flows, patient management views, and emergency coordination together inside an accessible interface packaged for quick deployment.',
      solution:
        'Delivers a live coordinated assistance and record engine deployed on Vercel, earning First Prize at FIT-FEST 2026.',
      features: [
        'Clinic appointment booking flow',
        'Patient management overview',
        'Emergency coordination interface',
      ],
      learnings:
        'Strengthened rapid prototyping under hackathon constraints and coordinating healthcare workflows inside a single web interface.',
    },
  },
  {
    id: 'medistock-ai',
    number: '02',
    title: 'MediStock AI',
    subtitle: 'Healthcare Supply Chain Intelligence',
    categoryLabel: 'Healthcare · AI / Supply Chain',
    filters: ['healthcare', 'ai-ml', 'web'],
    featured: true,
    description:
      'An AI-powered medicine inventory and expiry-monitoring platform, including medicine exchange concepts for healthcare organizations.',
    liveUrl: 'https://medistock-web-l55h.onrender.com',
    accent: '#38bdf8',
    secondaryAccent: '#8B5CF6',
    visualKey: 'medistock',
    techStack: ['Web Platform', 'AI-Assisted Workflows', 'Render Hosting'],
    techSourceNote: 'Live deployment verified (HTTP 200); repository URL not provided',
    caseStudy: {
      context:
        'Pharmacies and healthcare organizations routinely face medicine wastage from untracked expiry dates alongside localized stock shortages.',
      challenge:
        'Keeping expiry timelines visible while enabling organizations to think about reallocating near-expiry supplies requires clear operational visibility.',
      approach:
        'Structured MediStock AI around healthcare supply-chain intelligence—pairing medicine inventory and expiry monitoring with exchange concepts between organizations.',
      solution:
        'A deployed web application focused on helping healthcare teams monitor stock status and reduce preventable medicine waste.',
      features: [
        'Medicine inventory visibility',
        'Expiry-date monitoring flow',
        'Organization exchange concept',
      ],
      learnings:
        'Practiced designing operational dashboards that surface time-sensitive supply information clearly.',
    },
  },
  {
    id: 'scamshield-ai',
    number: '03',
    title: 'ScamShield AI',
    subtitle: 'Intelligent Digital Scam Detection & Protection',
    categoryLabel: 'AI / Cybersecurity',
    filters: ['ai-ml', 'cybersecurity', 'web'],
    description:
      'An AI-powered scam detection and protection platform designed to help users identify digital threats.',
    liveUrl: 'https://scamshield-ai-frontend-42jy.onrender.com',
    accent: '#8B5CF6',
    secondaryAccent: '#48C6FF',
    visualKey: 'scamshield',
    techStack: ['Frontend Web App', 'AI Detection Interface', 'Render Hosting'],
    techSourceNote: 'Live deployment verified (HTTP 200); repository URL not provided',
    caseStudy: {
      context:
        'Phishing messages, deceptive links, and social-engineering scams increasingly target everyday internet users.',
      challenge:
        'Translating scam-detection signals into clear, actionable guidance without overwhelming non-technical users.',
      approach:
        'Designed a focused protection interface allowing users to evaluate suspicious digital content and understand potential risk indicators quickly.',
      solution:
        'A live web platform presenting intelligent digital scam detection and protection workflows in an approachable interface.',
      features: [
        'Digital scam evaluation interface',
        'Clear risk-indicator presentation',
        'Protection guidance for everyday users',
      ],
      learnings:
        'Learned how to balance security-focused analysis with calm, readable UI feedback for non-technical users.',
    },
  },
  {
    id: 'breathesmart-ai',
    number: '04',
    title: 'BreatheSmart AI',
    subtitle: 'Environmental Awareness & Air Quality',
    categoryLabel: 'AI / Environment',
    filters: ['ai-ml', 'sustainability'],
    description:
      'An environmental awareness and air-quality-focused solution built around cleaner living and informed decisions.',
    liveUrl: 'https://breathesmart-ai.onrender.com',
    accent: '#2dd4bf',
    secondaryAccent: '#38bdf8',
    visualKey: 'breathesmart',
    techStack: ['Web Platform', 'AI / Environment', 'Render Hosting'],
    techSourceNote: 'Hosted on Render (free tier may cold-start); repository URL not provided',
    caseStudy: {
      context:
        'Air quality directly affects daily health and urban routines, yet environmental awareness tools are often difficult to interpret at a glance.',
      challenge:
        'Presenting air-quality awareness in a clear, practical experience tailored to everyday users.',
      approach:
        'Combined environmental focus with AI-oriented presentation to make air-quality topics easier to explore and act upon.',
      solution:
        'A deployed BreatheSmart AI web experience supporting air-quality awareness. (Note: Render free tier may take a moment to wake up.)',
      features: [
        'Air-quality awareness focus',
        'Accessible environmental presentation',
        'Live Render deployment',
      ],
      learnings:
        'Gained experience structuring environmental topics into straightforward web experiences.',
    },
  },
  {
    id: 'ecotrack',
    number: '05',
    title: 'EcoTrack',
    subtitle: 'Carbon Footprint Awareness Platform',
    categoryLabel: 'Sustainability · Web App',
    filters: ['sustainability', 'web'],
    description:
      'A platform focused on environmental impact tracking and sustainable habits.',
    liveUrl: 'https://ecotracknew.vercel.app/',
    githubUrl: 'https://github.com/innocentgaming/ecotracknew',
    accent: '#34d399',
    secondaryAccent: '#22d3ee',
    visualKey: 'ecotrack',
    techStack: ['JavaScript', 'CSS', 'Docker'],
    techSourceNote: 'Verified from GitHub repository languages',
    caseStudy: {
      context:
        'Small daily choices add up to measurable environmental impact, yet people rarely see a clear picture of their carbon footprint.',
      challenge:
        'Making sustainability tracking feel simple, motivating, and easy to revisit rather than tedious.',
      approach:
        'Built a clean JavaScript and CSS web platform centered on carbon footprint awareness and habit-oriented tracking, containerized with Docker.',
      solution:
        'A live EcoTrack platform on Vercel helping users reflect on environmental impact and build more sustainable habits.',
      features: [
        'Environmental impact tracking',
        'Carbon footprint awareness views',
        'Containerized Docker setup',
      ],
      learnings:
        'Improved clean frontend structuring with JavaScript and CSS alongside reproducible Docker packaging.',
    },
  },
  {
    id: 'stadiumgpt',
    number: '06',
    title: 'StadiumGPT',
    subtitle: 'AI Operating System for FIFA World Cup Stadiums',
    categoryLabel: 'AI / Sports Technology',
    filters: ['ai-ml', 'web', 'other'],
    description:
      'An AI-powered stadium experience exploring intelligent operations for major sporting venues.',
    liveUrl: 'https://stadium-gpt2.vercel.app/',
    githubUrl: 'https://github.com/innocentgaming/stadium-gpt2',
    accent: '#a78bfa',
    secondaryAccent: '#48C6FF',
    visualKey: 'stadiumgpt',
    techStack: ['TypeScript', 'JavaScript', 'CSS', 'Docker'],
    techSourceNote: 'Verified from GitHub repository languages',
    caseStudy: {
      context:
        'Large-scale sporting venues coordinate complex visitor, operational, and event experiences simultaneously.',
      challenge:
        'Designing a futuristic, cohesive interface that brings AI-assisted stadium concepts into one understandable experience.',
      approach:
        'Developed using TypeScript, JavaScript, and CSS with Docker support to organize an AI operating-system concept tailored for World Cup stadium scenarios.',
      solution:
        'A live StadiumGPT web experience deployed on Vercel showcasing an AI-powered stadium concept.',
      features: [
        'AI stadium operations concept',
        'TypeScript-structured frontend',
        'Containerized Docker setup',
      ],
      learnings:
        'Built confidence organizing larger interactive web concepts with TypeScript and component-oriented styling.',
    },
  },
  {
    id: 'clarity-legal-ai',
    number: '07',
    title: 'Clarity Legal AI',
    subtitle: 'AI Legal Co-Pilot',
    categoryLabel: 'AI / Legal Technology',
    filters: ['ai-ml', 'web', 'other'],
    description:
      'A platform designed to simplify legal information using AI.',
    liveUrl: 'https://legal-eight-psi.vercel.app/',
    githubUrl: 'https://github.com/innocentgaming/legal',
    accent: '#60a5fa',
    secondaryAccent: '#8B5CF6',
    visualKey: 'clarity',
    techStack: ['Python', 'JavaScript', 'HTML', 'CSS', 'Docker'],
    techSourceNote: 'Verified from GitHub repository languages',
    caseStudy: {
      context:
        'Legal documents and terminology are often dense and difficult for everyday readers to understand.',
      challenge:
        'Structuring an AI legal co-pilot interface that keeps complex legal information clear, readable, and calm to navigate.',
      approach:
        'Paired a Python backend stack with a JavaScript, HTML, and CSS web interface packaged via Docker/Procfile for streamlined deployment.',
      solution:
        'A live Clarity AI Legal Co-Pilot deployed on Vercel focused on making legal information easier to digest.',
      features: [
        'Legal information simplification interface',
        'Python backend + web frontend stack',
        'Docker / Procfile deployment config',
      ],
      learnings:
        'Deepened full-stack coordination between Python services and a readable frontend interface.',
    },
  },
];
