// Three-step "how it works" flow, in the same order as projects.ts
const I = {
  pulse: 'M2 12h5l3-7 4 14 3-7h5',
  pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z M12 12v-4 M12 14v.1',
  gauge: 'M4 18a8 8 0 1 1 16 0 M12 18l4-6',
  file: 'M6 3h8l4 4v14H6z M9 11h6 M9 15h6',
  history: 'M4 12a8 8 0 1 0 3-6 M4 4v4h4 M12 8v5l3 2',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M16 16l5 5',
  money: 'M3 6h18v12H3z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  risk: 'M12 3 22 20H2z M12 10v4 M12 17v.1',
  chat: 'M4 5h16v11H10l-5 4v-4H4z M8 10h8',
  rain: 'M7 13a4 4 0 0 1 0-8 5 5 0 0 1 9-1 4.5 4.5 0 0 1 1 9z M8 16l-1 4 M13 16l-1 4 M18 16l-1 4',
  chip: 'M7 7h10v10H7z M10 3v4 M14 3v4 M10 17v4 M14 17v4 M3 10h4 M3 14h4 M17 10h4 M17 14h4',
  check: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M8 12l3 3 5-6',
  wave: 'M2 12q3-9 6 0t6 0 6 0',
};

const FLOWS: [keyof typeof I, string][][] = [
  [['pulse', 'Delay and packet loss'], ['pin', 'Fault located'], ['gauge', 'Root cause + confidence']],
  [['file', 'Logs, metrics, tickets'], ['history', 'Past incidents matched'], ['search', 'Cause with cited logs']],
  [['money', 'Transactions in'], ['risk', 'Cash flow risk'], ['chat', 'WhatsApp alert']],
  [['rain', 'Heavy rain in zone'], ['chip', 'ML flags disruption'], ['check', 'Automatic payout']],
  [['wave', 'Inputs and waveform'], ['chip', 'Rules + ML risk'], ['check', 'Pre-compliance result']],
];

export default function ProjectArt({ k }: { k: number }) {
  return (
    <ol className="pj-flow" aria-label="How it works">
      {FLOWS[k % FLOWS.length].map(([icon, label]) => (
        <li key={label}>
          <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d={I[icon]} /></svg></span>
          {label}
        </li>
      ))}
    </ol>
  );
}
