export type AchievementKind = 'award' | 'hackathon' | 'leadership' | 'community' | 'certificate';

export interface AchievementItem {
  id: string;
  index: string;
  kind: AchievementKind;
  title: string;
  organization: string;
  subtitle: string;
  detail: string;
  /** Additional verified details revealed when expanding the card */
  highlights?: string[];
  dateLabel?: string;
  confirmed: boolean;
  linkHref?: string;
  linkLabel?: string;
}

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'fit-fest-2026',
    index: '01',
    kind: 'award',
    title: 'FIT-FEST 2026 — First Prize Winner',
    organization: 'Flora Institute of Technology',
    subtitle: 'Award · Project: MediLink CARE · Prize: ₹7,000',
    detail:
      'First Prize Winner for building MediLink CARE — a healthcare platform focused on clinic appointments, patient management, and emergency coordination.',
    highlights: [
      'Award: First Prize (₹7,000)',
      'Project: MediLink CARE',
      'Venue: Flora Institute of Technology',
      'Date: 27 September 2026',
    ],
    dateLabel: '27 Sep 2026',
    confirmed: true,
    linkHref: '#projects',
    linkLabel: 'View Project',
  },
  {
    id: 'ar-vr-club',
    index: '02',
    kind: 'leadership',
    title: 'AR/VR Club — Training Coordinator',
    organization: 'GH Raisoni College of Engineering & Management, Pune',
    subtitle: 'Leadership · Campus Technical Community',
    detail:
      'Serving as Training Coordinator for the AR/VR Club, supporting hands-on learning and collaborative exploration of immersive technologies.',
    highlights: [
      'Role: Training Coordinator',
      'Focus: Technical collaboration & student leadership',
    ],
    confirmed: true,
  },
  {
    id: 'csi-chapter',
    index: '03',
    kind: 'community',
    title: 'CSI Student Chapter',
    organization: 'Computer Society of India',
    subtitle: 'Community · Core Team Involvement',
    detail:
      'Core team involvement with the CSI Student Chapter, engaging with peer developers, technical initiatives, and computing activities.',
    highlights: [
      'Role: Core team involvement',
      'Focus: Peer collaboration & technical community',
    ],
    confirmed: true,
  },
  {
    id: 'hackathons',
    index: '04',
    kind: 'hackathon',
    title: 'Hackathons & Collaborative Builds',
    organization: 'Independent & Team Sprints',
    subtitle: 'Participation · Rapid Prototyping',
    detail:
      'Participated in hackathons and collaborative full-stack and AI-based software projects, turning real-world ideas into deployed applications. (Distinct from award wins.)',
    highlights: [
      'Software development & full-stack project delivery',
      'AI-based prototyping & problem solving',
      'Continuous learning through team builds',
    ],
    confirmed: true,
    linkHref: '#projects',
    linkLabel: 'Explore Projects',
  },
];
