export type SkillCategoryId =
  | 'languages'
  | 'frontend'
  | 'ai-ml'
  | 'databases'
  | 'tools';

export type LearningStatus = 'Working with' | 'Currently Learning' | 'Exploring';

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  shortLabel: string;
  accent: string;
  description: string;
  /** Constellation label anchor inside the 1000x560 SVG viewBox */
  labelPos: { x: number; y: number };
}

export interface SkillNode {
  id: string;
  name: string;
  category: SkillCategoryId;
  status: LearningStatus;
  description: string;
  /** Coordinates inside the 1000x560 SVG viewBox */
  x: number;
  y: number;
  /** Subtle node visual weight (radius in SVG units, restrained between 5.5 and 9.5) */
  size: number;
  /** Label offset direction for clean non-overlapping typography */
  labelOffset?: { dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' };
}

export interface SkillConnection {
  from: string;
  to: string;
  /** Cross-constellation bridges render fainter than intra-group lines */
  crossGroup?: boolean;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    label: 'Programming Languages',
    shortLabel: 'Languages',
    accent: '#48C6FF',
    description: 'Core languages used for problem solving, logic, and building applications.',
    labelPos: { x: 175, y: 78 },
  },
  {
    id: 'frontend',
    label: 'Web Development',
    shortLabel: 'Web Development',
    accent: '#38BDF8',
    description: 'Modern web technologies for responsive, interactive user interfaces.',
    labelPos: { x: 500, y: 120 },
  },
  {
    id: 'ai-ml',
    label: 'AI & Data',
    shortLabel: 'AI & Data',
    accent: '#8B5CF6',
    description: 'Intelligent systems, data analysis, and applied machine learning concepts.',
    labelPos: { x: 825, y: 82 },
  },
  {
    id: 'databases',
    label: 'Databases',
    shortLabel: 'Databases',
    accent: '#22D3EE',
    description: 'Relational and document storage foundations for structured application data.',
    labelPos: { x: 240, y: 405 },
  },
  {
    id: 'tools',
    label: 'Tools & Development',
    shortLabel: 'Tools',
    accent: '#A78BFA',
    description: 'Version control, editor workflows, and real-time 3D web tooling.',
    labelPos: { x: 760, y: 372 },
  },
];

export const SKILL_NODES: SkillNode[] = [
  // PROGRAMMING LANGUAGES
  {
    id: 'c',
    name: 'C',
    category: 'languages',
    status: 'Working with',
    description: 'Procedural programming foundation used to understand memory, pointers, and core computer science.',
    x: 98,
    y: 152,
    size: 6.5,
    labelOffset: { dx: 0, dy: -16, anchor: 'middle' },
  },
  {
    id: 'cpp',
    name: 'C++',
    category: 'languages',
    status: 'Currently Learning',
    description: 'Exploring object-oriented programming, problem-solving and data structures through hands-on practice.',
    x: 196,
    y: 128,
    size: 8.5,
    labelOffset: { dx: 0, dy: -18, anchor: 'middle' },
  },
  {
    id: 'python',
    name: 'Python',
    category: 'languages',
    status: 'Working with',
    description: 'Versatile language used for scripting, automation, and exploring AI/ML workflows.',
    x: 266,
    y: 204,
    size: 8,
    labelOffset: { dx: 14, dy: 4, anchor: 'start' },
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'languages',
    status: 'Working with',
    description: 'Core language powering interactivity across modern web applications.',
    x: 162,
    y: 262,
    size: 8.5,
    labelOffset: { dx: -14, dy: 5, anchor: 'end' },
  },

  // FRONTEND & WEB DEVELOPMENT
  {
    id: 'html',
    name: 'HTML',
    category: 'frontend',
    status: 'Working with',
    description: 'Semantic markup structure for accessible and well-organized web pages.',
    x: 416,
    y: 196,
    size: 6.5,
    labelOffset: { dx: 0, dy: -16, anchor: 'middle' },
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'frontend',
    status: 'Working with',
    description: 'Responsive layouts, visual styling, transitions, and modern design systems.',
    x: 422,
    y: 304,
    size: 6.5,
    labelOffset: { dx: 0, dy: 21, anchor: 'middle' },
  },
  {
    id: 'react',
    name: 'React',
    category: 'frontend',
    status: 'Working with',
    description: 'Component-driven UI library for building dynamic, stateful web interfaces.',
    x: 506,
    y: 244,
    size: 9,
    labelOffset: { dx: 0, dy: -19, anchor: 'middle' },
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'frontend',
    status: 'Currently Learning',
    description: 'React framework for production routing, optimization, and modern web apps.',
    x: 598,
    y: 204,
    size: 8,
    labelOffset: { dx: 0, dy: -17, anchor: 'middle' },
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'frontend',
    status: 'Currently Learning',
    description: 'Statically typed JavaScript for safer, more maintainable application code.',
    x: 582,
    y: 308,
    size: 7.5,
    labelOffset: { dx: 0, dy: 21, anchor: 'middle' },
  },

  // AI & MACHINE LEARNING
  {
    id: 'ai',
    name: 'Artificial Intelligence',
    category: 'ai-ml',
    status: 'Exploring',
    description: 'Exploring intelligent software concepts and practical AI-assisted applications.',
    x: 760,
    y: 148,
    size: 8.5,
    labelOffset: { dx: 0, dy: -18, anchor: 'middle' },
  },
  {
    id: 'ml',
    name: 'Machine Learning',
    category: 'ai-ml',
    status: 'Currently Learning',
    description: 'Studying core algorithms, model fundamentals, and real-world data workflows.',
    x: 874,
    y: 196,
    size: 8,
    labelOffset: { dx: 0, dy: -17, anchor: 'middle' },
  },
  {
    id: 'data-science',
    name: 'Data Science',
    category: 'ai-ml',
    status: 'Exploring',
    description: 'Understanding data preparation, exploration, and extracting useful insights.',
    x: 804,
    y: 266,
    size: 6.5,
    labelOffset: { dx: 0, dy: 21, anchor: 'middle' },
  },

  // DATABASES
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'databases',
    status: 'Currently Learning',
    description: 'Relational database fundamentals, structured schemas, and SQL querying.',
    x: 186,
    y: 462,
    size: 7,
    labelOffset: { dx: 0, dy: 21, anchor: 'middle' },
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'databases',
    status: 'Exploring',
    description: 'Document-based NoSQL storage for flexible modern application data models.',
    x: 318,
    y: 446,
    size: 7,
    labelOffset: { dx: 0, dy: 21, anchor: 'middle' },
  },

  // TOOLS & DEVELOPMENT
  {
    id: 'git',
    name: 'Git',
    category: 'tools',
    status: 'Working with',
    description: 'Distributed version control for tracking changes and branching safely.',
    x: 656,
    y: 458,
    size: 7.5,
    labelOffset: { dx: 0, dy: 21, anchor: 'middle' },
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'tools',
    status: 'Working with',
    description: 'Hosting repositories, collaborating on projects, and managing deployments.',
    x: 748,
    y: 422,
    size: 8,
    labelOffset: { dx: 0, dy: -17, anchor: 'middle' },
  },
  {
    id: 'vscode',
    name: 'VS Code',
    category: 'tools',
    status: 'Working with',
    description: 'Primary code editor used for daily development, debugging, and extensions.',
    x: 848,
    y: 462,
    size: 7,
    labelOffset: { dx: 0, dy: 21, anchor: 'middle' },
  },
  {
    id: 'threejs',
    name: 'Three.js',
    category: 'tools',
    status: 'Exploring',
    description: 'WebGL library powering the interactive 3D hero scene of this portfolio.',
    x: 760,
    y: 504,
    size: 7.5,
    labelOffset: { dx: 0, dy: 21, anchor: 'middle' },
  },
];

export const SKILL_CONNECTIONS: SkillConnection[] = [
  // Programming Languages constellation
  { from: 'c', to: 'cpp' },
  { from: 'cpp', to: 'python' },
  { from: 'c', to: 'javascript' },
  { from: 'python', to: 'javascript' },

  // Frontend & Web constellation
  { from: 'html', to: 'css' },
  { from: 'html', to: 'react' },
  { from: 'css', to: 'react' },
  { from: 'react', to: 'nextjs' },
  { from: 'react', to: 'typescript' },
  { from: 'nextjs', to: 'typescript' },

  // AI & ML constellation
  { from: 'ai', to: 'ml' },
  { from: 'ml', to: 'data-science' },
  { from: 'ai', to: 'data-science' },

  // Databases constellation
  { from: 'mysql', to: 'mongodb' },

  // Tools constellation
  { from: 'git', to: 'github' },
  { from: 'github', to: 'vscode' },
  { from: 'github', to: 'threejs' },
  { from: 'git', to: 'threejs' },

  // Subtle cross-constellation bridges showing how skills connect
  { from: 'javascript', to: 'react', crossGroup: true },
  { from: 'javascript', to: 'html', crossGroup: true },
  { from: 'python', to: 'ai', crossGroup: true },
  { from: 'nextjs', to: 'ai', crossGroup: true },
  { from: 'javascript', to: 'mongodb', crossGroup: true },
  { from: 'typescript', to: 'threejs', crossGroup: true },
  { from: 'react', to: 'threejs', crossGroup: true },
  { from: 'python', to: 'mysql', crossGroup: true },
];
