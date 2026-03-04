'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts';

type NavSection = 'overview' | 'election' | 'candidates' | 'voters' | 'monitoring' | 'results' | 'analytics';

interface AlertRow {
  id: string;
  student: string;
  rollNo: string;
  dept: string;
  type: 'CRITICAL' | 'WARNING' | 'INFO';
  message: string;
  time: string;
  resolved: boolean;
}

interface Candidate {
  id: string;
  name: string;
  dept: string;
  year: string;
  position: string;
  votes: number;
  pct: number;
  avatar: string;
}

const MOCK_ALERTS: AlertRow[] = [
  { id: 'a1', student: 'Rohan Gupta', rollNo: 'CS2024012', dept: 'CS', type: 'CRITICAL', message: 'Face absent for 30 seconds — auto logout triggered', time: '12:34 PM', resolved: false },
  { id: 'a2', student: 'Priya Bose', rollNo: 'ME2024045', dept: 'ME', type: 'WARNING', message: 'Face not detected for 15 seconds', time: '12:28 PM', resolved: true },
  { id: 'a3', student: 'Amit Verma', rollNo: 'EE2024033', dept: 'EE', type: 'WARNING', message: 'Multiple face detection attempt', time: '12:21 PM', resolved: true },
  { id: 'a4', student: 'Nisha Kapoor', rollNo: 'IT2024067', dept: 'IT', type: 'CRITICAL', message: 'Face absent for 30 seconds — auto logout triggered', time: '12:15 PM', resolved: false },
  { id: 'a5', student: 'Suresh Rao', rollNo: 'CS2024089', dept: 'CS', type: 'INFO', message: 'Student logged in from new device', time: '12:08 PM', resolved: true },
  { id: 'a6', student: 'Kavya Menon', rollNo: 'CE2024021', dept: 'CE', type: 'WARNING', message: 'Face not detected for 10 seconds', time: '11:58 AM', resolved: true },
  { id: 'a7', student: 'Deepak Kumar', rollNo: 'CS2024101', dept: 'CS', type: 'INFO', message: 'Vote submitted successfully', time: '11:45 AM', resolved: true },
  { id: 'a8', student: 'Anjali Tiwari', rollNo: 'IT2024088', dept: 'IT', type: 'WARNING', message: 'Face not detected for 8 seconds', time: '11:32 AM', resolved: true },
];

const MOCK_RESULTS: Record<string, Candidate[]> = {
  president: [
    { id: 'p1', name: 'Arjun Mehta', dept: 'Computer Science', year: '4th Year', position: 'President', votes: 387, pct: 38.7, avatar: 'AM' },
    { id: 'p2', name: 'Priya Sharma', dept: 'Electronics Eng.', year: '3rd Year', position: 'President', votes: 312, pct: 31.2, avatar: 'PS' },
    { id: 'p3', name: 'Rahul Nair', dept: 'Mechanical Eng.', year: '4th Year', position: 'President', votes: 201, pct: 20.1, avatar: 'RN' },
    { id: 'p4', name: 'Sneha Iyer', dept: 'Information Tech.', year: '3rd Year', position: 'President', votes: 100, pct: 10.0, avatar: 'SI' },
  ],
  vp: [
    { id: 'v1', name: 'Karan Patel', dept: 'Civil Engineering', year: '3rd Year', position: 'Vice President', votes: 445, pct: 44.5, avatar: 'KP' },
    { id: 'v2', name: 'Divya Krishnan', dept: 'Computer Science', year: '2nd Year', position: 'Vice President', votes: 334, pct: 33.4, avatar: 'DK' },
    { id: 'v3', name: 'Aditya Joshi', dept: 'Electrical Eng.', year: '3rd Year', position: 'Vice President', votes: 221, pct: 22.1, avatar: 'AJ' },
  ],
  secretary: [
    { id: 's1', name: 'Meera Reddy', dept: 'Information Tech.', year: '2nd Year', position: 'Secretary', votes: 398, pct: 39.8, avatar: 'MR' },
    { id: 's2', name: 'Vikram Singh', dept: 'Mechanical Eng.', year: '2nd Year', position: 'Secretary', votes: 367, pct: 36.7, avatar: 'VS' },
    { id: 's3', name: 'Ananya Das', dept: 'Computer Science', year: '1st Year', position: 'Secretary', votes: 235, pct: 23.5, avatar: 'AD' },
  ],
};

const HOURLY_DATA = [
  { hour: '8AM', votes: 12 }, { hour: '9AM', votes: 45 }, { hour: '10AM', votes: 89 },
  { hour: '11AM', votes: 134 }, { hour: '12PM', votes: 98 }, { hour: '1PM', votes: 67 },
  { hour: '2PM', votes: 112 }, { hour: '3PM', votes: 145 }, { hour: '4PM', votes: 78 },
  { hour: '5PM', votes: 34 }, { hour: '6PM', votes: 18 },
];

const DEPT_DATA = [
  { name: 'CS', eligible: 320, voted: 287, pct: 89.7 },
  { name: 'ME', eligible: 280, voted: 198, pct: 70.7 },
  { name: 'EE', eligible: 260, voted: 210, pct: 80.8 },
  { name: 'IT', eligible: 240, voted: 189, pct: 78.8 },
  { name: 'CE', eligible: 200, voted: 134, pct: 67.0 },
];

const PIE_DATA = [
  { name: 'Voted', value: 1018, color: '#4F8EF7' },
  { name: 'Pending', value: 282, color: 'rgba(79,142,247,0.18)' },
];

const AVATAR_COLORS: Record<string, string> = {
  AM: '#4F8EF7', PS: '#A78BFA', RN: '#10CF7A', SI: '#F59E0B',
  KP: '#F05252', DK: '#06B6D4', AJ: '#8B5CF6', MR: '#EC4899',
  VS: '#14B8A6', AD: '#F97316',
};

const OVERVIEW_STATS = [
  { label: 'Total Voters', value: '1,300', sub: '+12 newly enrolled', icon: '👥', accent: '#4F8EF7', key: 'voters' },
  { label: 'Votes Cast', value: '1,018', sub: '78.3% turnout', icon: '🗳️', accent: '#10CF7A', key: 'cast' },
  { label: 'Active Alerts', value: '2', sub: '4 resolved today', icon: '🚨', accent: '#F05252', key: 'alerts' },
  { label: 'Turnout Rate', value: '78.3%', sub: '+5.2% vs last election', icon: '📊', accent: '#F59E0B', key: 'turnout' },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#111C35', border: '1px solid rgba(79,142,247,0.25)', borderRadius: '10px', padding: '10px 14px' }}>
        <p style={{ color: '#94A3B8', fontSize: '11px', marginBottom: '4px', fontFamily: 'var(--font-heading)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
        <p style={{ color: '#4F8EF7', fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function AdminDashboardInteractive() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [electionLocked, setElectionLocked] = useState(false);
  const [alerts, setAlerts] = useState<AlertRow[]>(MOCK_ALERTS);
  const [activeResultPos, setActiveResultPos] = useState<'president' | 'vp' | 'secretary'>('president');
  const [candidateForm, setCandidateForm] = useState({ name: '', rollNo: '', dept: '', year: '', position: 'president', manifesto: '' });
  const [csvDragOver, setCsvDragOver] = useState(false);
  const [csvUploaded, setCsvUploaded] = useState(false);
  const [csvFileName, setCsvFileName] = useState('');
  const [mounted, setMounted] = useState(false);
  const [liveVoteCount, setLiveVoteCount] = useState(1018);
  const [alertFilter, setAlertFilter] = useState<'all' | 'unresolved'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setLiveVoteCount((prev) => (prev < 1300 && Math.random() > 0.6 ? prev + 1 : prev));
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const resolveAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true } : a)));
  };

  const handleCsvDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setCsvDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) { setCsvFileName(file.name); setCsvUploaded(true); }
  };

  const handleCsvSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setCsvFileName(file.name); setCsvUploaded(true); }
  };

  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Connect to Flask backend → POST /admin/add-candidate
    // await fetch('/admin/add-candidate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(candidateForm) });
    alert(`Candidate "${candidateForm.name}" added successfully! (Mock)`);
    setCandidateForm({ name: '', rollNo: '', dept: '', year: '', position: 'president', manifesto: '' });
  };

  const handleCsvUpload = () => {
    // TODO: Connect to Flask backend → POST /admin/upload-voters
    // const formData = new FormData(); formData.append('file', csvFile);
    // await fetch('/admin/upload-voters', { method: 'POST', body: formData });
    alert(`CSV "${csvFileName}" uploaded successfully! (Mock)`);
    setCsvUploaded(false);
    setCsvFileName('');
  };

  const turnoutPct = ((liveVoteCount / 1300) * 100).toFixed(1);
  const unresolvedAlerts = alerts.filter((a) => !a.resolved).length;
  const filteredAlerts = alertFilter === 'unresolved' ? alerts.filter((a) => !a.resolved) : alerts;

  const navItems: { id: NavSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'overview', label: 'Overview',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
    },
    {
      id: 'election', label: 'Election Mgmt',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
    },
    {
      id: 'candidates', label: 'Candidates',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
    },
    {
      id: 'voters', label: 'Voter Upload',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>
    },
    {
      id: 'monitoring', label: 'Live Monitoring',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
      badge: unresolvedAlerts > 0 ? unresolvedAlerts : undefined,
    },
    {
      id: 'results', label: 'Results',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
    },
    {
      id: 'analytics', label: 'Analytics',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
    },
  ];

  // ─────────────────────────────────────────────────────────────────────────────
  // SECTION RENDERERS
  // ─────────────────────────────────────────────────────────────────────────────

  const renderOverview = () => (
    <div className="animate-fade-in-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Dashboard Overview</h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Westbrook College Student Council Elections 2026 · Live</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl" style={{ background: 'rgba(16,207,122,0.08)', border: '1px solid rgba(16,207,122,0.2)' }}>
          <div className="face-status-dot ok" />
          <span className="text-xs font-semibold" style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-heading)' }}>Election Active</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {OVERVIEW_STATS.map((stat, i) => (
          <div key={stat.key} className="stat-card" style={{ '--card-accent': stat.accent, animationDelay: `${i * 0.08}s` } as React.CSSProperties}>
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                style={{ background: `${stat.accent}15`, border: `1px solid ${stat.accent}30` }}>
                {stat.icon}
              </div>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={stat.accent} strokeWidth="2" strokeLinecap="round">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
              </svg>
            </div>
            <div className="text-3xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: stat.key === 'cast' ? stat.accent : 'var(--text-primary)' }}>
              {stat.key === 'cast' ? liveVoteCount.toLocaleString() : stat.key === 'turnout' ? `${turnoutPct}%` : stat.key === 'alerts' ? unresolvedAlerts : stat.value}
            </div>
            <div className="text-xs font-semibold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-secondary)' }}>{stat.label}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
          <h3 className="text-sm font-bold mb-5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Hourly Voting Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={HOURLY_DATA} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="hour" tick={{ fill: '#475569', fontSize: 11, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,142,247,0.05)' }} />
              <Bar dataKey="votes" fill="#4F8EF7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
          <h3 className="text-sm font-bold mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Overall Turnout</h3>
          <div className="flex justify-center mb-3">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={48} outerRadius={70} paddingAngle={3} dataKey="value">
                  {PIE_DATA.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center mb-4">
            <div className="text-3xl font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-blue)' }}>{turnoutPct}%</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{liveVoteCount.toLocaleString()} of 1,300 voted</div>
          </div>
          <div className="space-y-2">
            {PIE_DATA.map((d) => (
              <div key={d.name} className="flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)' }}>{d.name}</span>
                <span className="ml-auto font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{d.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px', overflow: 'hidden' }}>
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid var(--border-muted)' }}>
          <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Recent Alerts</h3>
          <button onClick={() => setActiveSection('monitoring')} className="text-xs font-semibold" style={{ color: 'var(--accent-blue)', fontFamily: 'var(--font-heading)' }}>
            View All →
          </button>
        </div>
        <table className="data-table">
          <thead><tr><th>Roll No</th><th>Student</th><th>Type</th><th className="hidden md:table-cell">Message</th><th>Time</th></tr></thead>
          <tbody>
            {alerts.slice(0, 5).map((alert) => (
              <tr key={alert.id}>
                <td><span className="font-semibold text-xs" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{alert.rollNo}</span></td>
                <td><span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{alert.student}</span></td>
                <td><span className={`alert-badge ${alert.type === 'CRITICAL' ? 'critical' : alert.type === 'WARNING' ? 'warning' : 'info'}`}>{alert.type}</span></td>
                <td className="hidden md:table-cell"><span className="text-xs" style={{ color: 'var(--text-muted)' }}>{alert.message}</span></td>
                <td><span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{alert.time}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderElection = () => (
    <div className="animate-fade-in-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Election Management</h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Configure elections, positions, and voting schedule</p>
        </div>
        {electionLocked && <div className="lock-badge">🔒 LOCKED</div>}
      </div>

      {/* Current Election */}
      <div className="p-6 mb-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Student Council Elections 2026</h3>
              <span className="alert-badge success">Active</span>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Westbrook College · March 2, 2026</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setElectionLocked(!electionLocked)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
              style={{
                fontFamily: 'var(--font-heading)',
                background: electionLocked ? 'rgba(16,207,122,0.1)' : 'rgba(240,82,82,0.1)',
                border: `1px solid ${electionLocked ? 'rgba(16,207,122,0.3)' : 'rgba(240,82,82,0.3)'}`,
                color: electionLocked ? 'var(--accent-green)' : 'var(--accent-red)',
              }}
            >
              {electionLocked ? (
                <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>Unlock Election</>
              ) : (
                <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Lock Election</>
              )}
            </button>
            <button
              disabled={electionLocked}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
              style={{
                fontFamily: 'var(--font-heading)',
                background: 'rgba(79,142,247,0.08)',
                border: '1px solid rgba(79,142,247,0.2)',
                color: 'var(--accent-blue)',
                opacity: electionLocked ? 0.4 : 1,
                cursor: electionLocked ? 'not-allowed' : 'pointer',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit Settings
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Start Time', value: 'Mar 2, 2026 · 8:00 AM' },
            { label: 'End Time', value: 'Mar 2, 2026 · 6:00 PM' },
            { label: 'Positions', value: '3 Active' },
            { label: 'Total Candidates', value: '10 Registered' },
          ].map((item) => (
            <div key={item.label} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-muted)' }}>
              <div className="text-xs mb-1.5" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>{item.label}</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Positions Table */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px', overflow: 'hidden' }}>
        <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--border-muted)' }}>
          <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Election Positions</h3>
        </div>
        <table className="data-table">
          <thead>
            <tr><th>Position</th><th>Candidates</th><th>Votes Cast</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {[
              { pos: 'Student President', candidates: 4, votes: 1000, status: 'Active' },
              { pos: 'Vice President', candidates: 3, votes: 1000, status: 'Active' },
              { pos: 'General Secretary', candidates: 3, votes: 1000, status: 'Active' },
            ].map((row) => (
              <tr key={row.pos}>
                <td>
                  <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>{row.pos}</span>
                </td>
                <td>
                  <span className="text-xs px-2.5 py-1 rounded-lg" style={{ background: 'rgba(79,142,247,0.08)', color: 'var(--accent-blue)', fontFamily: 'var(--font-heading)', fontWeight: 600 }}>
                    {row.candidates}
                  </span>
                </td>
                <td>
                  <span className="font-mono text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                    {liveVoteCount.toLocaleString()}
                  </span>
                </td>
                <td>
                  <span className="alert-badge success">{row.status}</span>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button
                      disabled={electionLocked}
                      className="text-xs px-3 py-1.5 rounded-lg transition-all"
                      style={{
                        background: 'rgba(79,142,247,0.08)', color: 'var(--accent-blue)', border: '1px solid rgba(79,142,247,0.2)',
                        fontFamily: 'var(--font-heading)', fontWeight: 600, opacity: electionLocked ? 0.4 : 1, cursor: electionLocked ? 'not-allowed' : 'pointer',
                      }}
                    >Edit</button>
                    <button
                      disabled={electionLocked}
                      className="text-xs px-3 py-1.5 rounded-lg transition-all"
                      style={{
                        background: 'rgba(240,82,82,0.08)', color: 'var(--accent-red)', border: '1px solid rgba(240,82,82,0.2)',
                        fontFamily: 'var(--font-heading)', fontWeight: 600, opacity: electionLocked ? 0.4 : 1, cursor: electionLocked ? 'not-allowed' : 'pointer',
                      }}
                    >Remove</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderCandidates = () => (
    <div className="animate-fade-in-up">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Add Candidate</h2>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Register new candidates for election positions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
          <h3 className="text-sm font-bold mb-6" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Candidate Registration Form</h3>
          <form onSubmit={handleCandidateSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>Full Name *</label>
                <input
                  type="text" required
                  value={candidateForm.name}
                  onChange={(e) => setCandidateForm({ ...candidateForm, name: e.target.value })}
                  placeholder="e.g., Arjun Mehta"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>Roll Number *</label>
                <input
                  type="text" required
                  value={candidateForm.rollNo}
                  onChange={(e) => setCandidateForm({ ...candidateForm, rollNo: e.target.value })}
                  placeholder="e.g., CS2024001"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>Department *</label>
                <select
                  required
                  value={candidateForm.dept}
                  onChange={(e) => setCandidateForm({ ...candidateForm, dept: e.target.value })}
                  className="input-field"
                  style={{ cursor: 'pointer' }}
                >
                  <option value="">Select Dept</option>
                  {['Computer Science', 'Electronics Eng.', 'Mechanical Eng.', 'Civil Engineering', 'Information Tech.', 'Electrical Eng.'].map((d) => (
                    <option key={d} value={d} style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>Year *</label>
                <select
                  required
                  value={candidateForm.year}
                  onChange={(e) => setCandidateForm({ ...candidateForm, year: e.target.value })}
                  className="input-field"
                  style={{ cursor: 'pointer' }}>
                  <option value="">Select Year</option>
                  {['1st Year', '2nd Year', '3rd Year', '4th Year'].map((y) => (
                    <option key={y} value={y} style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>Position *</label>
              <select
                required
                value={candidateForm.position}
                onChange={(e) => setCandidateForm({ ...candidateForm, position: e.target.value })}
                className="input-field"
                style={{ cursor: 'pointer' }}
              >
                <option value="president" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>Student President</option>
                <option value="vp" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>Vice President</option>
                <option value="secretary" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>General Secretary</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>Manifesto</label>
              <textarea
                rows={4}
                value={candidateForm.manifesto}
                onChange={(e) => setCandidateForm({ ...candidateForm, manifesto: e.target.value })}
                placeholder="Brief statement of goals and promises..."
                className="input-field resize-none"
                style={{ resize: 'none' }}
              />
            </div>

            <button type="submit" className="btn-primary w-full py-3 flex items-center justify-center gap-2" style={{ fontSize: '14px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
              Register Candidate
            </button>
          </form>
        </div>

        {/* Current Candidates List */}
        <div className="p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
          <h3 className="text-sm font-bold mb-5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Registered Candidates</h3>
          <div className="space-y-3">
            {Object.values(MOCK_RESULTS).flat().map((c) => (
              <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl transition-all" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-muted)' }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{ background: `${AVATAR_COLORS[c.avatar]}18`, color: AVATAR_COLORS[c.avatar], fontFamily: 'var(--font-heading)', border: `1.5px solid ${AVATAR_COLORS[c.avatar]}30` }}>
                  {c.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>{c.name}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.dept} · {c.year}</div>
                </div>
                <div className="flex-shrink-0">
                  <span className="text-xs px-2 py-1 rounded-lg font-semibold" style={{ background: 'rgba(79,142,247,0.08)', color: 'var(--accent-blue)', fontFamily: 'var(--font-heading)' }}>
                    {c.position}
                  </span>
                </div>
                <button
                  disabled={electionLocked}
                  className="flex-shrink-0 p-1.5 rounded-lg transition-all"
                  style={{ background: 'rgba(240,82,82,0.08)', color: 'var(--accent-red)', opacity: electionLocked ? 0.4 : 1, cursor: electionLocked ? 'not-allowed' : 'pointer' }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderVoterUpload = () => (
    <div className="animate-fade-in-up">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Voter CSV Upload</h2>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Bulk import eligible voters from CSV file</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Zone */}
        <div className="p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
          <h3 className="text-sm font-bold mb-5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Upload Voter List</h3>

          <div
            className={`upload-zone ${csvDragOver ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setCsvDragOver(true); }}
            onDragLeave={() => setCsvDragOver(false)}
            onDrop={handleCsvDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleCsvSelect} />
            {csvUploaded ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(16,207,122,0.12)', border: '1px solid rgba(16,207,122,0.3)' }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2" strokeLinecap="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                </div>
                <div className="text-sm font-semibold" style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-heading)' }}>{csvFileName}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>File ready for upload</div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(79,142,247,0.1)', border: '1px solid rgba(79,142,247,0.2)' }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="1.5" strokeLinecap="round">
                    <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
                    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>Drop CSV file here</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>or click to browse · .csv files only</div>
                </div>
              </div>
            )}
          </div>

          {csvUploaded && (
            <button onClick={handleCsvUpload} className="btn-primary w-full mt-4 py-3 flex items-center justify-center gap-2" style={{ fontSize: '14px', background: 'linear-gradient(135deg, #10CF7A, #0EA55E)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
                <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
              </svg>
              Upload to Database
            </button>
          )}

          {/* CSV Format Guide */}
          <div className="mt-5 p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-muted)' }}>
            <div className="text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>Required CSV Format</div>
            <div className="text-xs font-mono p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.3)', color: '#10CF7A', fontFamily: 'var(--font-mono)', lineHeight: '1.8' }}>
              roll_no,name,dept,year,email<br />
              CS2024001,Arjun Mehta,CS,4,arjun@westbrook.edu<br />
              ME2024002,Priya Sharma,ME,3,priya@westbrook.edu
            </div>
          </div>
        </div>

        {/* Voter Stats */}
        <div className="p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
          <h3 className="text-sm font-bold mb-5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Department Participation</h3>
          <div className="space-y-4">
            {DEPT_DATA.map((dept) => (
              <div key={dept.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: 'rgba(79,142,247,0.1)', color: 'var(--accent-blue)', fontFamily: 'var(--font-heading)' }}>{dept.name}</span>
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{dept.voted} / {dept.eligible}</span>
                  </div>
                  <span className="text-xs font-bold" style={{ color: dept.pct >= 80 ? 'var(--accent-green)' : dept.pct >= 70 ? 'var(--accent-amber)' : 'var(--accent-red)', fontFamily: 'var(--font-mono)' }}>
                    {dept.pct}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${dept.pct >= 80 ? 'green' : dept.pct >= 70 ? 'amber' : 'red'}`}
                    style={{ width: `${dept.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5" style={{ borderTop: '1px solid var(--border-muted)' }}>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Total Enrolled', value: '1,300', color: 'var(--accent-blue)' },
                { label: 'Voted', value: liveVoteCount.toLocaleString(), color: 'var(--accent-green)' },
                { label: 'Pending', value: (1300 - liveVoteCount).toLocaleString(), color: 'var(--accent-amber)' },
              ].map((s) => (
                <div key={s.label} className="p-3 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-muted)' }}>
                  <div className="text-xl font-bold mb-1" style={{ color: s.color, fontFamily: 'var(--font-mono)' }}>{s.value}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMonitoring = () => (
    <div className="animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Live Monitoring</h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Real-time face detection alerts and integrity monitoring</p>
        </div>
        <div className="flex items-center gap-3">
          {unresolvedAlerts > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl animate-pulse-red" style={{ background: 'rgba(240,82,82,0.1)', border: '1px solid rgba(240,82,82,0.3)' }}>
              <div className="face-status-dot danger" />
              <span className="text-xs font-bold" style={{ color: 'var(--accent-red)', fontFamily: 'var(--font-heading)' }}>{unresolvedAlerts} Unresolved</span>
            </div>
          )}
          <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-muted)' }}>
            {(['all', 'unresolved'] as const).map((f) => (
              <button key={f} onClick={() => setAlertFilter(f)} className="tab-btn capitalize" style={{ fontSize: '12px', padding: '6px 14px' }}>
                <span className={alertFilter === f ? 'active' : ''}>{f}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Alert Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Alerts', value: alerts.length, color: 'var(--accent-blue)', bg: 'rgba(79,142,247,0.1)' },
          { label: 'Critical', value: alerts.filter((a) => a.type === 'CRITICAL').length, color: 'var(--accent-red)', bg: 'rgba(240,82,82,0.1)' },
          { label: 'Warnings', value: alerts.filter((a) => a.type === 'WARNING').length, color: 'var(--accent-amber)', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Resolved', value: alerts.filter((a) => a.resolved).length, color: 'var(--accent-green)', bg: 'rgba(16,207,122,0.1)' },
        ].map((s) => (
          <div key={s.label} className="p-4 rounded-2xl" style={{ background: s.bg, border: `1px solid ${s.color}25` }}>
            <div className="text-2xl font-bold mb-1" style={{ color: s.color, fontFamily: 'var(--font-mono)' }}>{s.value}</div>
            <div className="text-xs font-semibold" style={{ color: s.color, fontFamily: 'var(--font-heading)', opacity: 0.8 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Alerts Table */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px', overflow: 'hidden' }}>
        <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--border-muted)' }}>
          <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
            Alert Log · {filteredAlerts.length} entries
          </h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student</th>
                <th>Dept</th>
                <th>Type</th>
                <th>Message</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAlerts.map((alert) => (
                <tr key={alert.id}>
                  <td>
                    <span className="font-semibold text-xs" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{alert.rollNo}</span>
                  </td>
                  <td>
                    <span className="font-medium text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>{alert.student}</span>
                  </td>
                  <td>
                    <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'rgba(79,142,247,0.08)', color: 'var(--accent-blue)', fontFamily: 'var(--font-heading)', fontWeight: 600 }}>{alert.dept}</span>
                  </td>
                  <td>
                    <span className={`alert-badge ${alert.type === 'CRITICAL' ? 'critical' : alert.type === 'WARNING' ? 'warning' : 'info'}`}>{alert.type}</span>
                  </td>
                  <td style={{ maxWidth: '240px' }}>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{alert.message}</span>
                  </td>
                  <td>
                    <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{alert.time}</span>
                  </td>
                  <td>
                    <span className={`alert-badge ${alert.resolved ? 'success' : 'critical'}`}>{alert.resolved ? 'Resolved' : 'Open'}</span>
                  </td>
                  <td>
                    {!alert.resolved ? (
                      <button
                        onClick={() => resolveAlert(alert.id)}
                        className="text-xs px-3 py-1.5 rounded-lg transition-all"
                        style={{ background: 'rgba(16,207,122,0.08)', color: 'var(--accent-green)', border: '1px solid rgba(16,207,122,0.2)', fontFamily: 'var(--font-heading)', fontWeight: 600 }}
                      >
                        Resolve
                      </button>
                    ) : (
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderResults = () => {
    const positionMap = { president: 'Student President', vp: 'Vice President', secretary: 'General Secretary' };
    const candidates = MOCK_RESULTS[activeResultPos];
    const winner = candidates[0];
    const chartData = candidates.map((c) => ({ name: c.name.split(' ')[0], votes: c.votes, pct: c.pct }));

    return (
      <div className="animate-fade-in-up">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Election Results</h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Live vote counts and winner rankings</p>
        </div>

        {/* Position Tabs */}
        <div className="flex gap-2 mb-6 p-1 rounded-xl w-fit" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-muted)' }}>
          {(Object.keys(positionMap) as (keyof typeof positionMap)[]).map((pos) => (
            <button
              key={pos}
              onClick={() => setActiveResultPos(pos)}
              className="tab-btn"
              style={{
                background: activeResultPos === pos ? 'linear-gradient(135deg, #4F8EF7, #3B7DE8)' : 'transparent',
                color: activeResultPos === pos ? '#fff' : 'var(--text-muted)',
                boxShadow: activeResultPos === pos ? '0 4px 12px rgba(79,142,247,0.3)' : 'none',
              }}
            >
              {positionMap[pos]}
            </button>
          ))}
        </div>

        {/* Top 3 Rankings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {candidates.slice(0, 3).map((c, i) => {
            const rankColors = ['#F59E0B', '#94A3B8', '#CD7F32'];
            const rankLabels = ['🥇 Winner', '🥈 Runner-up', '🥉 Third'];
            const rankClasses = ['rank-1', 'rank-2', 'rank-3'];
            return (
              <div
                key={c.id}
                className={`p-5 rounded-2xl ${rankClasses[i]}`}
                style={{ border: `1px solid ${rankColors[i]}30`, position: 'relative', overflow: 'hidden' }}
              >
                <div
                  className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                  style={{ background: `linear-gradient(90deg, transparent, ${rankColors[i]}, transparent)` }}
                />
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold"
                    style={{ background: `${AVATAR_COLORS[c.avatar]}18`, color: AVATAR_COLORS[c.avatar], fontFamily: 'var(--font-heading)', border: `2px solid ${AVATAR_COLORS[c.avatar]}35` }}
                  >
                    {c.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>{c.name}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.dept}</div>
                  </div>
                </div>
                <div className="flex items-end justify-between mb-3">
                  <div>
                    <div className="text-2xl font-bold" style={{ fontFamily: 'var(--font-mono)', color: rankColors[i] }}>{c.votes.toLocaleString()}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>votes received</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold" style={{ fontFamily: 'var(--font-mono)', color: rankColors[i] }}>{c.pct}%</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>share</div>
                  </div>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${c.pct}%`, background: `linear-gradient(90deg, ${rankColors[i]}, ${rankColors[i]}99)` }} />
                </div>
                <div className="mt-3 text-xs font-bold" style={{ color: rankColors[i], fontFamily: 'var(--font-heading)' }}>{rankLabels[i]}</div>
              </div>
            );
          })}
        </div>

        {/* Bar Chart */}
        <div className="p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
          <h3 className="text-sm font-bold mb-5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
            Vote Distribution — {positionMap[activeResultPos]}
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} barSize={40} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} width={70} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,142,247,0.05)' }} />
              <Bar dataKey="votes" radius={[0, 6, 6, 0]}>
                {chartData.map((_, index) => (
                  <Cell key={index} fill={index === 0 ? '#F59E0B' : index === 1 ? '#94A3B8' : index === 2 ? '#CD7F32' : '#475569'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderAnalytics = () => {
    const integrityScore = 97.3;
    const circumference = 2 * Math.PI * 52;
    const offset = circumference - (integrityScore / 100) * circumference;

    return (
      <div className="animate-fade-in-up">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Analytics</h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Deep insights into voting patterns and election integrity</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Integrity Score */}
          <div className="p-6 flex flex-col items-center justify-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
            <h3 className="text-sm font-bold mb-6 text-center" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Election Integrity Score</h3>
            <div className="relative inline-flex items-center justify-center mb-4">
              <svg width="140" height="140" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
                <circle
                  cx="70" cy="70" r="52"
                  fill="none"
                  stroke={integrityScore >= 90 ? '#10CF7A' : integrityScore >= 70 ? '#F59E0B' : '#F05252'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  transform="rotate(-90 70 70)"
                  style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)' }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold" style={{ fontFamily: 'var(--font-mono)', color: '#10CF7A' }}>{integrityScore}</span>
                <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>/ 100</span>
              </div>
            </div>
            <div className="text-sm font-bold mb-1" style={{ color: '#10CF7A', fontFamily: 'var(--font-heading)' }}>Excellent Integrity</div>
            <div className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>Based on anomaly detection, face verification success rate, and audit logs</div>

            <div className="mt-5 w-full space-y-2">
              {[
                { label: 'Face Verification Rate', val: 94.2, color: '#4F8EF7' },
                { label: 'Anomaly-Free Sessions', val: 98.1, color: '#10CF7A' },
                { label: 'Audit Log Completeness', val: 100, color: '#A78BFA' },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-xs mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{m.label}</span>
                    <span style={{ color: m.color, fontFamily: 'var(--font-mono)' }}>{m.val}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${m.val}%`, background: `linear-gradient(90deg, ${m.color}, ${m.color}99)` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hourly Trend */}
          <div className="lg:col-span-2 p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
            <h3 className="text-sm font-bold mb-5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Hour-wise Voting Trend</h3>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={HOURLY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="hour" tick={{ fill: '#475569', fontSize: 11, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="votes"
                  stroke="#4F8EF7"
                  strokeWidth={2.5}
                  dot={{ fill: '#4F8EF7', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#4F8EF7', stroke: 'rgba(79,142,247,0.3)', strokeWidth: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Chart */}
        <div className="p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}>
          <h3 className="text-sm font-bold mb-5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Department Participation Rate</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={DEPT_DATA} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'var(--font-heading)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,142,247,0.05)' }} />
              <Bar dataKey="pct" radius={[6, 6, 0, 0]}>
                {DEPT_DATA.map((d, i) => (
                  <Cell key={i} fill={d.pct >= 80 ? '#10CF7A' : d.pct >= 70 ? '#F59E0B' : '#F05252'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const sectionRenderers: Record<NavSection, () => React.ReactNode> = {
    overview: renderOverview,
    election: renderElection,
    candidates: renderCandidates,
    voters: renderVoterUpload,
    monitoring: renderMonitoring,
    results: renderResults,
    analytics: renderAnalytics,
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)', fontFamily: 'var(--font-body)' }}>
      <div className="noise-overlay" />

      {/* Sidebar */}
      <aside
        className="sidebar"
        style={{ transform: sidebarOpen ? 'translateX(0)' : undefined }}
      >
        {/* Sidebar Header */}
        <div className="p-5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #4F8EF7, #2563EB)', boxShadow: '0 4px 12px rgba(79,142,247,0.3)' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>SecureEVoting</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Admin Panel</div>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="p-4 flex-1">
          <div className="text-xs font-bold uppercase tracking-widest mb-3 px-2" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>
            Navigation
          </div>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveSection(item.id); setSidebarOpen(false); }}
              className={`sidebar-link w-full text-left ${activeSection === item.id ? 'active' : ''}`}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className="ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full"
                  style={{ background: 'rgba(240,82,82,0.2)', color: 'var(--accent-red)', fontFamily: 'var(--font-mono)' }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-3 p-3 rounded-xl mb-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-muted)' }}>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background: 'rgba(79,142,247,0.15)', color: 'var(--accent-blue)', fontFamily: 'var(--font-heading)' }}
            >
              AD
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>Admin User</div>
              <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>admin@westbrook.edu</div>
            </div>
          </div>
          <button
            onClick={() => router.push('/login')}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all"
            style={{
              fontFamily: 'var(--font-heading)',
              background: 'rgba(240,82,82,0.08)',
              border: '1px solid rgba(240,82,82,0.2)',
              color: 'var(--accent-red)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          style={{ background: 'rgba(8,13,26,0.7)', backdropFilter: 'blur(4px)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen" style={{ marginLeft: '260px' }}>
        {/* Top Bar */}
        <header
          className="sticky top-0 z-40 flex items-center justify-between px-6 py-4"
          style={{
            background: 'rgba(8,13,26,0.92)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-4">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg"
              style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-secondary)' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>

            <div>
              <h1 className="text-sm font-bold capitalize" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
                {navItems.find((n) => n.id === activeSection)?.label}
              </h1>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                March 2, 2026 · 12:37 PM
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {electionLocked && <div className="lock-badge hidden sm:flex">🔒 LOCKED</div>}

            {/* Live indicator */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'rgba(16,207,122,0.08)', border: '1px solid rgba(16,207,122,0.2)' }}>
              <div className="face-status-dot ok" />
              <span className="text-xs font-bold hidden sm:block" style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-heading)' }}>LIVE</span>
              <span className="text-xs font-bold" style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>{liveVoteCount.toLocaleString()}</span>
            </div>

            {/* Alert bell */}
            <button
              onClick={() => setActiveSection('monitoring')}
              className="relative p-2.5 rounded-xl transition-all"
              style={{ background: unresolvedAlerts > 0 ? 'rgba(240,82,82,0.1)' : 'rgba(255,255,255,0.04)', border: `1px solid ${unresolvedAlerts > 0 ? 'rgba(240,82,82,0.3)' : 'var(--border-muted)'}` }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={unresolvedAlerts > 0 ? 'var(--accent-red)' : 'var(--text-muted)'} strokeWidth="2" strokeLinecap="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {unresolvedAlerts > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: 'var(--accent-red)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: '9px' }}
                >
                  {unresolvedAlerts}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6">
          {sectionRenderers[activeSection]?.()}
        </main>

        {/* Footer */}
        <footer className="px-6 py-4" style={{ borderTop: '1px solid var(--border-muted)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>
            <span>© 2026 SecureEVoting · Westbrook College</span>
            <div className="flex items-center gap-4">
              <button onClick={() => router.push('/login')} style={{ color: 'var(--text-muted)' }} className="hover:text-white transition-colors">Login</button>
              <span>·</span>
              <span>Privacy</span>
              <span>·</span>
              <span>Terms</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}