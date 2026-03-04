'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

// ── Types ──────────────────────────────────────────────────────────────────────
interface Candidate {
  id: string;
  name: string;
  dept: string;
  year: string;
  manifesto: string;
  avatar: string;
}

interface Position {
  id: string;
  title: string;
  description: string;
  candidates: Candidate[];
}

interface Vote {
  positionId: string;
  first: string | null;
  second: string | null;
  third: string | null;
}

type FaceStatus = 'ok' | 'warning' | 'danger' | 'inactive';

// ── Mock Data ──────────────────────────────────────────────────────────────────
const ELECTION_DATA = {
  title: 'Westbrook College Student Council Elections 2026',
  endTime: new Date(Date.now() + 2 * 60 * 60 * 1000 + 37 * 60 * 1000), // 2h 37m from now
  positions: [
    {
      id: 'president',
      title: 'Student President',
      description: 'Leads the student council and represents all students',
      candidates: [
        { id: 'p1', name: 'Arjun Mehta', dept: 'Computer Science', year: '4th Year', manifesto: 'Digitize campus services, improve lab infrastructure, 24/7 library access.', avatar: 'AM' },
        { id: 'p2', name: 'Priya Sharma', dept: 'Electronics Eng.', year: '3rd Year', manifesto: 'Mental health programs, women in STEM initiative, eco-friendly campus.', avatar: 'PS' },
        { id: 'p3', name: 'Rahul Nair', dept: 'Mechanical Eng.', year: '4th Year', manifesto: 'Improve placement cell, industry partnerships, sports facilities.', avatar: 'RN' },
        { id: 'p4', name: 'Sneha Iyer', dept: 'Information Tech.', year: '3rd Year', manifesto: 'Startup incubator, hackathon culture, transparent governance.', avatar: 'SI' },
      ],
    },
    {
      id: 'vp',
      title: 'Vice President',
      description: 'Assists the president and manages committees',
      candidates: [
        { id: 'v1', name: 'Karan Patel', dept: 'Civil Engineering', year: '3rd Year', manifesto: 'Revamp hostel facilities, improve canteen quality, better WiFi coverage.', avatar: 'KP' },
        { id: 'v2', name: 'Divya Krishnan', dept: 'Computer Science', year: '2nd Year', manifesto: 'Cultural diversity events, inter-college exchanges, student grievance portal.', avatar: 'DK' },
        { id: 'v3', name: 'Aditya Joshi', dept: 'Electrical Eng.', year: '3rd Year', manifesto: 'Renewable energy projects, research grants, academic calendar reform.', avatar: 'AJ' },
      ],
    },
    {
      id: 'secretary',
      title: 'General Secretary',
      description: 'Manages records, minutes and student communications',
      candidates: [
        { id: 's1', name: 'Meera Reddy', dept: 'Information Tech.', year: '2nd Year', manifesto: 'Transparent communication, digital notice board, activity tracking app.', avatar: 'MR' },
        { id: 's2', name: 'Vikram Singh', dept: 'Mechanical Eng.', year: '2nd Year', manifesto: 'Monthly newsletters, open council meetings, student feedback system.', avatar: 'VS' },
        { id: 's3', name: 'Ananya Das', dept: 'Computer Science', year: '1st Year', manifesto: 'Social media engagement, event documentation, alumni network bridge.', avatar: 'AD' },
      ],
    },
  ] as Position[],
};

const AVATAR_COLORS: Record<string, string> = {
  AM: '#4F8EF7', PS: '#A78BFA', RN: '#10CF7A', SI: '#F59E0B',
  KP: '#F05252', DK: '#06B6D4', AJ: '#8B5CF6', MR: '#EC4899',
  VS: '#14B8A6', AD: '#F97316',
};

export default function StudentVotingInteractive() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const faceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const noFaceSecondsRef = useRef(0);

  const [activePosition, setActivePosition] = useState(0);
  const [votes, setVotes] = useState<Vote[]>(
    ELECTION_DATA.positions.map((p) => ({ positionId: p.id, first: null, second: null, third: null }))
  );
  const [showReview, setShowReview] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [faceStatus, setFaceStatus] = useState<FaceStatus>('inactive');
  const [faceWarning, setFaceWarning] = useState<string | null>(null);
  const [showFaceAlert, setShowFaceAlert] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [electionLocked, setElectionLocked] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Countdown timer
  useEffect(() => {
    setMounted(true);
    const tick = () => {
      const diff = Math.max(0, Math.floor((ELECTION_DATA.endTime.getTime() - Date.now()) / 1000));
      setTimeLeft(diff);
      if (diff === 0) setElectionLocked(true);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  // Camera + face detection simulation
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
      if (faceTimerRef.current) clearInterval(faceTimerRef.current);
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 280, height: 200, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setFaceStatus('ok');
      startFaceSimulation();
    } catch (err) {
      setCameraError('Camera access denied. Face monitoring disabled.');
      setFaceStatus('inactive');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  // Simulate face detection — in production, replace with face-api.js detection loop
  const startFaceSimulation = () => {
    faceTimerRef.current = setInterval(() => {
      // TODO: Replace with actual face-api.js detection:
      // const detections = await faceapi.detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions());
      // const faceDetected = detections.length > 0;
      const faceDetected = Math.random() > 0.15; // Simulate 85% face detection rate

      if (!faceDetected) {
        noFaceSecondsRef.current += 1;
        const secs = noFaceSecondsRef.current;

        if (secs >= 30) {
          // Auto logout
          sendAlert('CRITICAL', 'Face absent for 30 seconds — auto logout triggered');
          handleAutoLogout();
        } else if (secs >= 15) {
          setFaceStatus('danger');
          setFaceWarning(`⚠️ Face not detected for ${secs}s. Auto-logout in ${30 - secs}s.`);
          setShowFaceAlert(true);
        } else if (secs >= 5) {
          setFaceStatus('warning');
          setFaceWarning(`Please face the camera. ${30 - secs}s remaining before logout.`);
          setShowFaceAlert(true);
          sendAlert('WARNING', `Face not detected for ${secs} seconds`);
        }
      } else {
        noFaceSecondsRef.current = 0;
        setFaceStatus('ok');
        setFaceWarning(null);
        if (noFaceSecondsRef.current === 0) setShowFaceAlert(false);
      }
    }, 1000);
  };

  const sendAlert = async (level: string, message: string) => {
    try {
      // TODO: Connect to Flask backend → POST /alert
      // await fetch('/alert', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ level, message, student_id: 'CS2024001', timestamp: new Date().toISOString() }),
      // });
      console.log(`[ALERT] ${level}: ${message}`);
    } catch (err) {
      console.error('Alert send failed:', err);
    }
  };

  const handleAutoLogout = () => {
    stopCamera();
    if (faceTimerRef.current) clearInterval(faceTimerRef.current);
    router.push('/login');
  };

  // Voting logic
  const getVote = (posIdx: number) => votes[posIdx];

  const selectPreference = (posIdx: number, candidateId: string, pref: 'first' | 'second' | 'third') => {
    if (electionLocked) return;
    setVotes((prev) => {
      const updated = [...prev];
      const vote = { ...updated[posIdx] };

      // Remove candidate from any existing preference
      if (vote.first === candidateId) vote.first = null;
      if (vote.second === candidateId) vote.second = null;
      if (vote.third === candidateId) vote.third = null;

      // Remove existing assignment for this preference
      if (pref === 'first') vote.first = null;
      else if (pref === 'second') vote.second = null;
      else vote.third = null;

      // Assign
      vote[pref] = candidateId;
      updated[posIdx] = vote;
      return updated;
    });
  };

  const getCandidatePreference = (posIdx: number, candidateId: string): string | null => {
    const v = votes[posIdx];
    if (v.first === candidateId) return '1st';
    if (v.second === candidateId) return '2nd';
    if (v.third === candidateId) return '3rd';
    return null;
  };

  const isPreferenceUsed = (posIdx: number, pref: 'first' | 'second' | 'third'): boolean => {
    const v = votes[posIdx];
    return v[pref] !== null;
  };

  const allPositionsVoted = votes.every((v) => v.first !== null);

  const handleSubmit = async () => {
    if (!allPositionsVoted) return;
    setSubmitting(true);
    try {
      // TODO: Connect to Flask backend → POST /submit-vote
      // const response = await fetch('/submit-vote', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ votes, student_id: 'CS2024001', timestamp: new Date().toISOString() }),
      // });
      await new Promise((res) => setTimeout(res, 1800));
      setShowReview(false);
      setShowSuccess(true);
      stopCamera();
      if (faceTimerRef.current) clearInterval(faceTimerRef.current);
      setTimeout(() => router.push('/login'), 4000);
    } catch (err) {
      console.error('Vote submission failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Timer formatting
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return { h: String(h).padStart(2, '0'), m: String(m).padStart(2, '0'), s: String(s).padStart(2, '0') };
  };

  const { h, m, s } = formatTime(timeLeft);
  const totalSecs = Math.floor((ELECTION_DATA.endTime.getTime() - new Date(ELECTION_DATA.endTime.getTime() - 9999999).getTime()) / 1000);
  const progressPct = Math.max(0, (timeLeft / (2 * 3600 + 37 * 60)) * 100);
  const timerColor = timeLeft < 300 ? 'var(--accent-red)' : timeLeft < 1800 ? 'var(--accent-amber)' : 'var(--accent-blue)';

  const currentPos = ELECTION_DATA.positions[activePosition];

  if (!mounted) return null;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)', fontFamily: 'var(--font-body)' }}>
      <div className="noise-overlay" />
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

      {/* Header */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-6 py-4"
        style={{
          background: 'rgba(8,13,26,0.9)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 flex items-center justify-center rounded-xl"
            style={{ background: 'linear-gradient(135deg, #4F8EF7, #2563EB)' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
              SecureEVoting
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Student: CS2024001</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {electionLocked && (
            <div className="lock-badge">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              ELECTION LOCKED
            </div>
          )}

          {/* Timer */}
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{
              background: 'var(--bg-card)',
              border: `1px solid ${timeLeft < 300 ? 'rgba(240,82,82,0.3)' : 'var(--border-subtle)'}`,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={timerColor} strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            <span
              className="font-mono text-sm font-bold"
              style={{ fontFamily: 'var(--font-mono)', color: timerColor }}
            >
              {h}:{m}:{s}
            </span>
          </div>

          {/* Face status */}
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-xl"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
          >
            <div className={`face-status-dot ${faceStatus === 'inactive' ? '' : faceStatus}`} />
            <span className="text-xs" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)' }}>
              {faceStatus === 'ok' ? 'Face OK' : faceStatus === 'warning' ? 'Warning' : faceStatus === 'danger' ? 'Alert!' : 'Camera Off'}
            </span>
          </div>

          <button
            onClick={() => router.push('/login')}
            className="px-3 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{
              fontFamily: 'var(--font-heading)',
              background: 'rgba(240,82,82,0.08)',
              border: '1px solid rgba(240,82,82,0.2)',
              color: 'var(--accent-red)',
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Election Title */}
        <div className="mb-6 animate-fade-in-up">
          <h1 className="text-xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
            {ELECTION_DATA.title}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Cast your ranked preferences for each position — 1st choice carries highest weight
          </p>
        </div>

        {/* Progress bar across positions */}
        <div className="mb-6 flex gap-2">
          {ELECTION_DATA.positions.map((pos, idx) => {
            const voted = votes[idx].first !== null;
            return (
              <button
                key={pos.id}
                onClick={() => setActivePosition(idx)}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all"
                style={{
                  fontFamily: 'var(--font-heading)',
                  background: idx === activePosition
                    ? 'linear-gradient(135deg, #4F8EF7, #3B7DE8)'
                    : voted
                    ? 'rgba(16,207,122,0.1)'
                    : 'var(--bg-card)',
                  color: idx === activePosition ? '#fff' : voted ? 'var(--accent-green)' : 'var(--text-secondary)',
                  border: `1px solid ${idx === activePosition ? 'transparent' : voted ? 'rgba(16,207,122,0.3)' : 'var(--border-subtle)'}`,
                }}
              >
                {voted && idx !== activePosition ? '✓ ' : ''}{pos.title}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Voting Area */}
          <div className="lg:col-span-2">
            <div
              className="glass-card p-6"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
                    {currentPos.title}
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{currentPos.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="text-xs px-3 py-1.5 rounded-lg"
                    style={{
                      background: 'rgba(79,142,247,0.08)',
                      border: '1px solid rgba(79,142,247,0.2)',
                      color: 'var(--accent-blue)',
                      fontFamily: 'var(--font-heading)',
                    }}
                  >
                    {currentPos.candidates.length} Candidates
                  </div>
                </div>
              </div>

              {/* Preference legend */}
              <div className="flex items-center gap-4 mb-5 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-muted)' }}>
                <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>Assign preferences:</span>
                {[
                  { label: '1st', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)' },
                  { label: '2nd', color: '#94A3B8', bg: 'rgba(148,163,184,0.1)' },
                  { label: '3rd', color: '#CD7F32', bg: 'rgba(205,127,50,0.1)' },
                ].map((p) => (
                  <div key={p.label} className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: p.bg, color: p.color, border: `1.5px solid ${p.color}` }}>
                      {p.label[0]}
                    </div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.label} Choice</span>
                  </div>
                ))}
              </div>

              {/* Candidate cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentPos.candidates.map((candidate) => {
                  const pref = getCandidatePreference(activePosition, candidate.id);
                  const cardClass = pref === '1st' ? 'candidate-card selected-1st' : pref === '2nd' ? 'candidate-card selected-2nd' : pref === '3rd' ? 'candidate-card selected-3rd' : 'candidate-card';

                  return (
                    <div key={candidate.id} className={cardClass}>
                      <div className="flex items-start gap-3 mb-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                          style={{
                            background: `${AVATAR_COLORS[candidate.avatar]}20`,
                            border: `2px solid ${AVATAR_COLORS[candidate.avatar]}40`,
                            color: AVATAR_COLORS[candidate.avatar],
                            fontFamily: 'var(--font-heading)',
                          }}
                        >
                          {candidate.avatar}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm mb-0.5 truncate" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
                            {candidate.name}
                          </div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{candidate.dept} · {candidate.year}</div>
                        </div>
                        {pref && (
                          <div
                            className="text-xs px-2 py-1 rounded-lg font-bold flex-shrink-0"
                            style={{
                              fontFamily: 'var(--font-heading)',
                              background: pref === '1st' ? 'rgba(245,158,11,0.15)' : pref === '2nd' ? 'rgba(148,163,184,0.15)' : 'rgba(205,127,50,0.15)',
                              color: pref === '1st' ? '#F59E0B' : pref === '2nd' ? '#94A3B8' : '#CD7F32',
                            }}
                          >
                            {pref}
                          </div>
                        )}
                      </div>

                      <p className="text-xs mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {candidate.manifesto}
                      </p>

                      {/* Preference buttons */}
                      <div className="flex gap-2">
                        {(['first', 'second', 'third'] as const).map((prefKey, i) => {
                          const labels = ['1st', '2nd', '3rd'];
                          const colors = ['#F59E0B', '#94A3B8', '#CD7F32'];
                          const bgs = ['rgba(245,158,11,0.1)', 'rgba(148,163,184,0.1)', 'rgba(205,127,50,0.1)'];
                          const isSelected = votes[activePosition][prefKey] === candidate.id;
                          const isUsedByOther = isPreferenceUsed(activePosition, prefKey) && !isSelected;

                          return (
                            <button
                              key={prefKey}
                              onClick={() => !electionLocked && selectPreference(activePosition, candidate.id, prefKey)}
                              disabled={electionLocked}
                              className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all"
                              style={{
                                fontFamily: 'var(--font-heading)',
                                background: isSelected ? bgs[i] : isUsedByOther ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.04)',
                                color: isSelected ? colors[i] : isUsedByOther ? 'var(--text-muted)' : 'var(--text-secondary)',
                                border: `1px solid ${isSelected ? colors[i] + '60' : 'var(--border-muted)'}`,
                                opacity: isUsedByOther ? 0.4 : 1,
                                cursor: electionLocked ? 'not-allowed' : 'pointer',
                              }}
                              title={isUsedByOther ? `${labels[i]} already assigned` : `Set as ${labels[i]} preference`}
                            >
                              {labels[i]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-6 pt-6" style={{ borderTop: '1px solid var(--border-muted)' }}>
                <button
                  onClick={() => setActivePosition(Math.max(0, activePosition - 1))}
                  disabled={activePosition === 0}
                  className="btn-secondary flex items-center gap-2 px-5 py-2.5"
                  style={{ fontSize: '13px', opacity: activePosition === 0 ? 0.4 : 1 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                  Previous
                </button>

                {activePosition < ELECTION_DATA.positions.length - 1 ? (
                  <button
                    onClick={() => setActivePosition(Math.min(ELECTION_DATA.positions.length - 1, activePosition + 1))}
                    className="btn-primary flex items-center gap-2 px-5 py-2.5"
                    style={{ fontSize: '13px' }}
                  >
                    Next Position
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                ) : (
                  <button
                    onClick={() => setShowReview(true)}
                    disabled={!allPositionsVoted || electionLocked}
                    className="btn-primary flex items-center gap-2 px-6 py-2.5"
                    style={{ fontSize: '13px', background: allPositionsVoted ? 'linear-gradient(135deg, #10CF7A, #0EA55E)' : undefined }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M9 12l2 2 4-4" /><path d="M21 12c0 4.97-4.03 9-9 9S3 16.97 3 12 7.03 3 12 3s9 4.03 9 9z" />
                    </svg>
                    Review & Submit
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="flex flex-col gap-4">
            {/* Face Monitor */}
            <div
              className="glass-card p-4"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>
                  Face Monitor
                </h3>
                <div className={`face-status-dot ${faceStatus === 'inactive' ? '' : faceStatus}`} />
              </div>

              <div
                className={`face-monitor-container ${faceStatus !== 'inactive' ? `face-${faceStatus}` : ''}`}
                style={{ height: '160px', background: '#060B17' }}
              >
                {cameraError ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                      <path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                      <line x1="1" y1="1" x2="23" y2="23" stroke="var(--accent-red)" />
                    </svg>
                    <span className="text-xs text-center px-3" style={{ color: 'var(--text-muted)' }}>{cameraError}</span>
                  </div>
                ) : (
                  <>
                    <video ref={videoRef} className="w-full h-full object-cover" muted playsInline autoPlay style={{ transform: 'scaleX(-1)' }} />
                    <div className="face-scan-line" style={{ top: '0' }} />
                    {/* Overlay corner brackets */}
                    <div className="absolute inset-0 pointer-events-none">
                      {[
                        { top: '20%', left: '25%', rotate: '0deg' },
                        { top: '20%', right: '25%', rotate: '90deg' },
                        { bottom: '20%', left: '25%', rotate: '270deg' },
                        { bottom: '20%', right: '25%', rotate: '180deg' },
                      ].map((pos, i) => (
                        <div key={i} className="absolute w-5 h-5" style={{ ...pos, opacity: 0.6 }}>
                          <svg viewBox="0 0 20 20" fill="none">
                            <path d="M0 8 L0 0 L8 0" stroke="var(--accent-blue)" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="mt-3 flex items-center gap-2">
                <div className={`face-status-dot ${faceStatus === 'inactive' ? '' : faceStatus}`} style={{ flexShrink: 0 }} />
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {faceStatus === 'ok' ? 'Identity verified' : faceStatus === 'warning' ? 'Face partially detected' : faceStatus === 'danger' ? 'Face lost — act now!' : 'Camera inactive'}
                </span>
              </div>

              {faceWarning && (
                <div className="mt-3 warning-box">
                  <p className="text-xs" style={{ color: 'var(--accent-amber)' }}>{faceWarning}</p>
                </div>
              )}
            </div>

            {/* Vote Summary */}
            <div
              className="glass-card p-4"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}
            >
              <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>
                Your Selections
              </h3>
              <div className="space-y-3">
                {ELECTION_DATA.positions.map((pos, idx) => {
                  const v = votes[idx];
                  const firstCandidate = pos.candidates.find((c) => c.id === v.first);
                  return (
                    <div
                      key={pos.id}
                      className="p-3 rounded-xl cursor-pointer transition-all"
                      onClick={() => setActivePosition(idx)}
                      style={{
                        background: idx === activePosition ? 'rgba(79,142,247,0.08)' : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${idx === activePosition ? 'rgba(79,142,247,0.2)' : 'var(--border-muted)'}`,
                      }}
                    >
                      <div className="text-xs font-semibold mb-1.5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-secondary)' }}>
                        {pos.title}
                      </div>
                      {firstCandidate ? (
                        <div className="flex items-center gap-2">
                          <div
                            className="w-5 h-5 rounded-lg flex items-center justify-center text-xs font-bold"
                            style={{ background: `${AVATAR_COLORS[firstCandidate.avatar]}20`, color: AVATAR_COLORS[firstCandidate.avatar], fontFamily: 'var(--font-heading)' }}
                          >
                            {firstCandidate.avatar[0]}
                          </div>
                          <span className="text-xs" style={{ color: 'var(--text-primary)' }}>{firstCandidate.name}</span>
                          <span className="text-xs ml-auto" style={{ color: 'var(--accent-green)' }}>✓</span>
                        </div>
                      ) : (
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Not voted yet</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-muted)' }}>
                <div className="flex justify-between text-xs mb-2" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>
                  <span>Completion</span>
                  <span>{votes.filter((v) => v.first !== null).length}/{ELECTION_DATA.positions.length}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill green"
                    style={{ width: `${(votes.filter((v) => v.first !== null).length / ELECTION_DATA.positions.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Timer visual */}
            <div
              className="glass-card p-4 text-center"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '16px' }}
            >
              <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}>
                Time Remaining
              </div>
              <div className="flex justify-center gap-3">
                {[{ val: h, label: 'HRS' }, { val: m, label: 'MIN' }, { val: s, label: 'SEC' }].map(({ val, label }) => (
                  <div key={label} className="flex flex-col items-center">
                    <div
                      className="w-14 h-14 flex items-center justify-center rounded-xl text-2xl font-bold"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        background: 'rgba(255,255,255,0.04)',
                        border: `1px solid ${timerColor}30`,
                        color: timerColor,
                      }}
                    >
                      {val}
                    </div>
                    <div className="text-xs mt-1 font-semibold" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>{label}</div>
                  </div>
                ))}
              </div>
              {electionLocked && (
                <div className="mt-3 danger-box text-xs" style={{ color: 'var(--accent-red)' }}>
                  ⏱ Voting period has ended
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Face Alert Popup */}
      {showFaceAlert && (
        <div
          className="fixed bottom-6 right-6 z-50 max-w-sm animate-fade-in-up"
          style={{
            background: faceStatus === 'danger' ? 'rgba(240,82,82,0.12)' : 'rgba(245,158,11,0.12)',
            border: `1px solid ${faceStatus === 'danger' ? 'rgba(240,82,82,0.4)' : 'rgba(245,158,11,0.4)'}`,
            borderRadius: '14px',
            padding: '16px 20px',
            backdropFilter: 'blur(12px)',
          }}
        >
          <div className="flex items-start gap-3">
            <div className="text-xl">{faceStatus === 'danger' ? '🚨' : '⚠️'}</div>
            <div>
              <div className="text-sm font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: faceStatus === 'danger' ? 'var(--accent-red)' : 'var(--accent-amber)' }}>
                {faceStatus === 'danger' ? 'Critical: Face Not Detected' : 'Warning: Face Monitoring'}
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{faceWarning}</div>
            </div>
            <button onClick={() => setShowFaceAlert(false)} style={{ color: 'var(--text-muted)', marginLeft: 'auto', flexShrink: 0 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReview && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(16,207,122,0.1)', border: '1px solid rgba(16,207,122,0.3)' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2" strokeLinecap="round">
                  <path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="10" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Review Your Votes</h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Confirm your selections before final submission</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              {ELECTION_DATA.positions.map((pos, idx) => {
                const v = votes[idx];
                return (
                  <div key={pos.id} className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-muted)' }}>
                    <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-blue)' }}>
                      {pos.title}
                    </div>
                    <div className="space-y-2">
                      {(['first', 'second', 'third'] as const).map((pref, pi) => {
                        const candidate = pos.candidates.find((c) => c.id === v[pref]);
                        const labels = ['1st Choice', '2nd Choice', '3rd Choice'];
                        const colors = ['#F59E0B', '#94A3B8', '#CD7F32'];
                        return (
                          <div key={pref} className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                              style={{ background: `${colors[pi]}15`, color: colors[pi], border: `1.5px solid ${colors[pi]}50`, fontFamily: 'var(--font-heading)' }}>
                              {pi + 1}
                            </div>
                            <span className="text-xs w-20 flex-shrink-0" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-heading)' }}>{labels[pi]}</span>
                            <span className="text-sm font-semibold" style={{ fontFamily: 'var(--font-heading)', color: candidate ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                              {candidate ? candidate.name : '—'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="warning-box mb-6">
              <p className="text-xs" style={{ color: 'var(--accent-amber)' }}>
                ⚠️ Once submitted, your vote cannot be changed. Please verify all selections carefully.
              </p>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowReview(false)} className="btn-secondary flex-1 py-3">Edit Votes</button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-primary flex-1 py-3 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #10CF7A, #0EA55E)' }}
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    Submitting...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    Confirm & Submit
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccess && (
        <div className="modal-overlay">
          <div className="modal-content text-center" style={{ maxWidth: '420px' }}>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse-ring"
              style={{ background: 'rgba(16,207,122,0.12)', border: '2px solid rgba(16,207,122,0.4)' }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2" strokeLinecap="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
              Vote Submitted!
            </h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              Your vote has been securely recorded and encrypted. Thank you for participating in the Westbrook College Student Council Elections 2026.
            </p>
            <div
              className="text-xs px-4 py-2 rounded-lg inline-block mb-4"
              style={{ background: 'rgba(16,207,122,0.1)', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}
            >
              Receipt: WBC-2026-{Math.random().toString(36).substr(2, 9).toUpperCase()}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Redirecting to login in 4 seconds...</p>
          </div>
        </div>
      )}
    </div>
  );
}