export type AchievementKind = 'award' | 'hackathon' | 'leadership' | 'community' | 'certificate';

export interface AchievementItem {
  id: string;
  index: string;
  kind: AchievementKind;
  title: string;
  subtitle: string;
  detail: string;
  /** Only set when verified by user — leave undefined rather than guessing */
  dateLabel?: string;
  /** Set to false to hide unconfirmed items until verified */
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
    subtitle: 'Project: MediLink CARE',
    detail:
      'Awarded First Prize for building MediLink CARE — a coordinated clinic appointment, patient management, and emergency assistance web platform.',
    dateLabel: '2026',
    confirmed: true,
    linkHref: '#projects',
    linkLabel: 'View Project',
  },
  {
    id: 'ar-vr-club',
    index: '02',
    kind: 'leadership',
    title: 'AR/VR Club — Training Coordinator',
    subtitle: 'Campus Technical Community',
    detail:
      'Serving as Training Coordinator for the AR/VR Club, supporting hands-on learning and collaborative exploration of immersive technologies.',
    confirmed: true,
  },
  {
    id: 'csi-chapter',
    index: '03',
    kind: 'community',
    title: 'CSI Student Chapter',
    subtitle: 'Computer Society of India · Student Member',
    detail:
      'Active part of the CSI Student Chapter community, engaging with peer developers, technical initiatives, and computing activities.',
    confirmed: true,
  },
  {
    id: 'hackathons',
    index: '04',
    kind: 'hackathon',
    title: 'Hackathons & Collaborative Builds',
    subtitle: 'Team Problem Solving & Rapid Prototyping',
    detail:
      'Participated in hackathons and collaborative software projects, turning real-world ideas into working deployed applications under tight timelines.',
    confirmed: true,
    linkHref: '#projects',
    linkLabel: 'Explore Projects',
  },
  {
    id: 'certificates-slot',
    index: '05',
    kind: 'certificate',
    title: 'Certificates',
    subtitle: 'Pending verification',
    detail:
      'Add verified certificate titles, issuers, and links here once confirmed.',
    confirmed: false,
  },
];
