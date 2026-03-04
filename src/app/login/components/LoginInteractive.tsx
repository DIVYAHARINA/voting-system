'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';


type Role = 'student' | 'admin';
type FieldErrors = { identifier?: string; password?: string; general?: string };

export default function LoginInteractive() {
  const router = useRouter();
  const [role, setRole] = useState<Role>('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setMounted(true);
    drawParticles();
  }, []);

  const drawParticles = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number }[] = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.4 + 0.1,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(79, 142, 247, ${p.alpha})`;
        ctx.fill();
      });

      // Draw connections
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach((b) => {
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(79, 142, 247, ${0.08 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      requestAnimationFrame(animate);
    };
    animate();
  };

  const validate = (): boolean => {
    const newErrors: FieldErrors = {};
    if (!identifier.trim()) {
      newErrors.identifier = role === 'student' ? 'Roll number is required' : 'Username is required';
    } else if (role === 'student' && !/^[A-Z0-9]{4,12}$/i.test(identifier.trim())) {
      newErrors.identifier = 'Invalid roll number format (e.g., CS2024001)';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});

    try {
      // TODO: Connect to Flask backend → POST /login
      // const response = await fetch('/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ identifier, password, role }),
      // });
      // const data = await response.json();
      // if (!response.ok) throw new Error(data.message || 'Login failed');

      // Mock: Simulate API delay
      await new Promise((res) => setTimeout(res, 1400));

      if (role === 'student') {
        router.push('/student-voting');
      } else {
        router.push('/admin-dashboard');
      }
    } catch (err) {
      setErrors({ general: 'Invalid credentials. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSwitch = (newRole: Role) => {
    setRole(newRole);
    setErrors({});
    setIdentifier('');
    setPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {/* Noise overlay */}
      <div className="noise-overlay" />

      {/* Particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }} />

      {/* Grid background */}
      <div className="absolute inset-0 grid-bg opacity-40" style={{ zIndex: 0 }} />

      {/* Radial glow */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(79,142,247,0.08) 0%, transparent 70%)',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 0,
        }}
      />

      {/* Main card */}
      <div
        className={`relative w-full max-w-md mx-4 ${mounted ? 'animate-fade-in-up' : 'opacity-0'}`}
        style={{ zIndex: 1 }}
      >
        {/* Logo + Brand */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div
              className="w-14 h-14 flex items-center justify-center rounded-2xl animate-glow"
              style={{ background: 'linear-gradient(135deg, #4F8EF7 0%, #2563EB 100%)', boxShadow: '0 8px 32px rgba(79,142,247,0.35)' }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
          </div>
          <h1
            className="text-2xl font-bold mb-1"
            style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}
          >
            SecureEVoting
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            College Election Management System
          </p>
        </div>

        {/* Card */}
        <div
          className="glass-card p-8"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--glass-border)',
            borderRadius: '20px',
            boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
          }}
        >
          {/* Role Toggle */}
          <div
            className="flex p-1 mb-8 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-muted)' }}
          >
            {(['student', 'admin'] as Role[]).map((r) => (
              <button
                key={r}
                onClick={() => handleRoleSwitch(r)}
                className="flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 capitalize"
                style={{
                  fontFamily: 'var(--font-heading)',
                  background: role === r ? 'linear-gradient(135deg, #4F8EF7 0%, #3B7DE8 100%)' : 'transparent',
                  color: role === r ? '#fff' : 'var(--text-muted)',
                  boxShadow: role === r ? '0 4px 12px rgba(79,142,247,0.3)' : 'none',
                }}
              >
                {r === 'student' ? '🎓 Student' : '⚙️ Admin'}
              </button>
            ))}
          </div>

          {/* General Error */}
          {errors.general && (
            <div className="danger-box flex items-center gap-3 mb-6 animate-shake">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-red)" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span className="text-sm" style={{ color: 'var(--accent-red)' }}>{errors.general}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Identifier Field */}
            <div className="mb-5">
              <label
                className="block text-xs font-semibold mb-2 uppercase tracking-widest"
                style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}
              >
                {role === 'student' ? 'Roll Number' : 'Username'}
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                  {role === 'student' ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 9h6M9 12h6M9 15h4" />
                    </svg>
                  )}
                </div>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => { setIdentifier(e.target.value); setErrors((prev) => ({ ...prev, identifier: undefined })); }}
                  placeholder={role === 'student' ? 'e.g., CS2024001' : 'e.g., admin'}
                  className={`input-field pl-11 ${errors.identifier ? 'error' : ''}`}
                  autoComplete="username"
                />
              </div>
              {errors.identifier && (
                <p className="mt-1.5 text-xs" style={{ color: 'var(--accent-red)' }}>{errors.identifier}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="mb-7">
              <label
                className="block text-xs font-semibold mb-2 uppercase tracking-widest"
                style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)' }}
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors((prev) => ({ ...prev, password: undefined })); }}
                  placeholder="Enter your password"
                  className={`input-field pl-11 pr-12 ${errors.password ? 'error' : ''}`}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs" style={{ color: 'var(--accent-red)' }}>{errors.password}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-3 py-3.5 text-sm"
              style={{ fontSize: '14px', letterSpacing: '0.02em' }}
            >
              {loading ? (
                <>
                  <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  Authenticating...
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  {role === 'student' ? 'Access Voting Portal' : 'Access Admin Dashboard'}
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <div className="mt-6 pt-6 text-center" style={{ borderTop: '1px solid var(--border-muted)' }}>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              🔒 Secured with end-to-end encryption · Face biometric monitoring active
            </p>
          </div>
        </div>

        {/* Bottom badges */}
        <div className="flex items-center justify-center gap-4 mt-6">
          {[
            { label: 'SSL Encrypted', icon: '🔐' },
            { label: 'GDPR Compliant', icon: '✅' },
            { label: 'Audit Logged', icon: '📋' },
          ].map((b) => (
            <div
              key={b.label}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-muted)',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-heading)',
              }}
            >
              <span>{b.icon}</span>
              <span>{b.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}