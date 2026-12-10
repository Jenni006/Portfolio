export type Achievement = {
  title: string;
  result: string;
  category: 'competition' | 'recognition' | 'leadership';
  year: string;
  org: string;
  orgFull?: string;   // shown small under the result
  line: string;
  role: string;
  link: string;
  photos: { src: string; alt: string }[];
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    title: 'KONE Elevate 2026',
    result: 'Grand Finale Finalist',
    category: 'competition',
    year: '2026',
    org: 'KONE',
    line: 'Elevator EMC compliance and virtual certification platform.',
    role: 'Team Lead',
    link: 'https://lnkd.in/p/gpENkUQT',
    photos: [
      { src: '/achievements/kone-1.jpg', alt: 'Team discussing the project with a KONE mentor' },
      { src: '/achievements/kone-2.jpg', alt: 'Team seated at the KONE Elevate finale venue' },
    ],
  },
  {
    title: 'SegmentPulse',
    result: '3rd Place',
    category: 'competition',
    year: '2026',
    org: 'TANFINET Hackathon',
    orgFull: 'Tamil Nadu FibreNet Corporation',
    line: 'Fault analytics for fibre infrastructure serving 400,000+ subscribers across 1,000+ villages.',
    role: 'Team Lead',
    link: 'https://lnkd.in/p/g-KFCa8K',
    photos: [
      { src: '/achievements/tanfinet-1.jpg', alt: 'Team holding the third prize banner' },
      { src: '/achievements/tanfinet-2.jpg', alt: 'Team working at the hackathon' },
    ],
  },
];