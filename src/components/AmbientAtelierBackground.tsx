import React from 'react';

const ATELIER_MOTES = [
  { id: 'm1', left: '8%', top: '18%', delay: '0s', duration: '13s', size: 6 },
  { id: 'm2', left: '22%', top: '72%', delay: '-3s', duration: '16s', size: 5 },
  { id: 'm3', left: '38%', top: '28%', delay: '-6s', duration: '14s', size: 7 },
  { id: 'm4', left: '54%', top: '82%', delay: '-2s', duration: '17s', size: 5 },
  { id: 'm5', left: '68%', top: '22%', delay: '-8s', duration: '15s', size: 6 },
  { id: 'm6', left: '82%', top: '64%', delay: '-4s', duration: '12s', size: 7 },
  { id: 'm7', left: '91%', top: '34%', delay: '-7s', duration: '18s', size: 5 },
  { id: 'm8', left: '15%', top: '48%', delay: '-5s', duration: '15s', size: 4 },
  { id: 'm9', left: '76%', top: '86%', delay: '-9s', duration: '14s', size: 6 },
];

export function AmbientAtelierBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle architectural tailoring draft grid */}
      <div className="stylerack-bg-grid absolute inset-0 opacity-45" />

      {/* Drifting cobalt & pearl silk-light aura washes */}
      <div
        className="stylerack-orb-a absolute -top-36 -left-32 h-[540px] w-[540px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(29, 78, 216, 0.14) 0%, rgba(29, 78, 216, 0.04) 48%, transparent 74%)',
        }}
      />
      <div
        className="stylerack-orb-b absolute top-[28%] -right-40 h-[620px] w-[620px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.11) 0%, rgba(161, 161, 170, 0.12) 45%, transparent 72%)',
        }}
      />
      <div
        className="stylerack-orb-c absolute -bottom-44 left-[22%] h-[520px] w-[520px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(24, 24, 27, 0.07) 0%, rgba(29, 78, 216, 0.06) 45%, transparent 72%)',
        }}
      />

      {/* Flowing couture silk-ribbon contour waves */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="stylerack-silk-wave-a absolute -left-[10%] top-[6%] h-[78vh] w-[120%] opacity-60"
        fill="none"
      >
        <defs>
          <linearGradient id="silkStrokeA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0" />
            <stop offset="35%" stopColor="#1D4ED8" stopOpacity="0.16" />
            <stop offset="68%" stopColor="#09090B" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="silkRibbonFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.03" />
            <stop offset="50%" stopColor="#1D4ED8" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path
          d="M-60,340 C260,180 510,490 820,310 C1080,160 1280,290 1500,210 L1500,370 C1240,460 1040,290 780,440 C480,610 240,320 -60,460 Z"
          fill="url(#silkRibbonFill)"
        />
        <path
          d="M-60,340 C260,180 510,490 820,310 C1080,160 1280,290 1500,210"
          stroke="url(#silkStrokeA)"
          strokeWidth="1.5"
        />
        <path
          d="M-60,410 C280,250 530,540 840,360 C1100,210 1290,340 1500,260"
          stroke="url(#silkStrokeA)"
          strokeWidth="1"
          strokeDasharray="6 8"
        />
      </svg>

      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="stylerack-silk-wave-b absolute -left-[10%] bottom-[-6%] h-[70vh] w-[120%] opacity-55"
        fill="none"
      >
        <defs>
          <linearGradient id="silkStrokeB" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#09090B" stopOpacity="0" />
            <stop offset="30%" stopColor="#1D4ED8" stopOpacity="0.14" />
            <stop offset="75%" stopColor="#09090B" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40,540 C260,690 540,410 860,560 C1140,690 1300,470 1490,560"
          stroke="url(#silkStrokeB)"
          strokeWidth="1.5"
        />
        <path
          d="M-40,605 C280,750 560,470 880,620 C1160,750 1320,530 1490,620"
          stroke="url(#silkStrokeB)"
          strokeWidth="1"
        />
      </svg>

      {/* Delicate rising diamond-stitch glints */}
      {ATELIER_MOTES.map((mote) => (
        <span
          key={mote.id}
          className="stylerack-mote absolute rotate-45 rounded-[1px] bg-[#1D4ED8]/25"
          style={{
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDelay: mote.delay,
            animationDuration: mote.duration,
          }}
        />
      ))}
    </div>
  );
}
