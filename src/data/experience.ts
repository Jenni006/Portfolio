export type Role = {
  company: string;
  role: string;
  dates: string;
  line: string; // one short sentence
  tags: string[];
  kind: 'robot' | 'spark';
  current?: boolean;
};

// Newest first: the thread runs top to bottom.
export const EXPERIENCE: Role[] = [
  {
    company: 'HomeyX Automation Systems Pvt Ltd',
    role: 'Software Engineer Intern',
    dates: 'Oct 2026 – Present',
    line: 'Building **role-based dashboards** and integrating **AI/ML-trained models** to connect the Saachivya platform with backend services and intelligent systems.',
    tags: ['React', 'Next.js', 'Python', 'FastAPI', 'REST APIs'],
    kind: 'robot',
    current: true,
  },
  {
    company: 'GenoSpark Innovative Solutions Pvt. Ltd.',
    role: 'Full Stack Developer Intern',
    dates: 'Aug – Oct 2026',
    line: 'Developed and tested **employee management features**, **admin moderation workflows** and a **Communications Hub** for managing targeted communications.',
    tags: ['Next.js', 'TypeScript', 'Node.js', 'MySQL', 'Prisma'],
    kind: 'spark',
  },
];