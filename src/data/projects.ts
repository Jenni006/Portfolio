export type Project = { category: string; title: string; desc: string; tags: string[]; link: string };

export const PROJECTS: Project[] = [
  {
    category: 'Networking · Hackathon',
    title: 'SegmentPulse',
    desc: 'A fibre network monitoring platform designed for 400,000+ subscribers across 1,000+ villages, analysing performance and identifying service disruptions.',
    tags: ['React', 'FastAPI', 'SQLite'],
    link: 'https://github.com/Jenni006/SegmentPulse-Hackathon',
  },
  {
    category: 'Generative AI · Networking',
    title: 'NetFixAI',
    desc: 'A RAG-powered troubleshooting assistant that analyses logs, correlates past incidents and generates evidence-backed root-cause analysis.',
    tags: ['Python', 'LangChain', 'ChromaDB'],
    link: 'https://github.com/Jenni006/NetFixAI',
  },
  {
    category: 'Fintech · AI',
    title: 'AutoCFO',
    desc: 'A financial intelligence platform that monitors business finances, detects emerging risks, forecasts cash flow and automates workflows.',
    tags: ['React', 'FastAPI', 'Supabase'],
    link: 'https://github.com/Jenni006/AutoCFO',
  },
  {
    category: 'Insurtech · AI/ML',
    title: 'PulsePay',
    desc: 'Parametric income protection for quick-commerce delivery workers, using environmental signals and ML to assess disruptions and automate payouts.',
    tags: ['React', 'Node.js', 'Python', 'Machine Learning'],
    link: 'https://github.com/Jenni006/PulsePay',
  },
  {
    category: 'Engineering · Hackathon',
    title: 'Elevator EMC Compliance Platform',
    desc: 'Virtual EMC pre-compliance checks for early elevator design, combining rules, ML risk estimation and waveform analysis.',
    tags: ['React', 'TypeScript', 'FastAPI', 'XGBoost'],
    link: 'https://lnkd.in/p/gpENkUQT',
  },
];
