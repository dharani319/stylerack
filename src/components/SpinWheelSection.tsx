import React, { useState } from 'react';
import { Lock, RotateCw, Tag } from 'lucide-react';
import { formatINR } from '../utils/cartEngine';

export interface WheelSegment {
  label: string;
  discountPercent: number;
  fill: string;
  textColor: string;
}

const WHEEL_SEGMENTS: WheelSegment[] = [
  { label: '10% OFF', discountPercent: 10, fill: '#1D4ED8', textColor: '#FFFFFF' },
  { label: '5% OFF', discountPercent: 5, fill: '#F4F4F5', textColor: '#09090B' },
  { label: '20% OFF', discountPercent: 20, fill: '#18181B', textColor: '#FFFFFF' },
  { label: '15% OFF', discountPercent: 15, fill: '#E4E4E7', textColor: '#09090B' },
  { label: '25% OFF', discountPercent: 25, fill: '#1E40AF', textColor: '#FFFFFF' },
  { label: '10% OFF', discountPercent: 10, fill: '#FAFAFA', textColor: '#09090B' },
];

interface SpinWheelSectionProps {
  activeDiscount: number;
  hasSpunBeforeCheckout: boolean;
  currentSubtotal: number;
  onUnlockDiscount: (percent: number) => void;
  onOpenBag: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createWedgePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

export function SpinWheelSection({
  activeDiscount,
  hasSpunBeforeCheckout,
  currentSubtotal,
  onUnlockDiscount,
  onOpenBag,
}: SpinWheelSectionProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  function handleSpin() {
    if (isSpinning || hasSpunBeforeCheckout) return;

    const winningIndex = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const winningSegment = WHEEL_SEGMENTS[winningIndex];

    const segmentCenter = winningIndex * 60 + 30;
    const targetMod = (360 - segmentCenter) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const nextRotation = rotation + 5 * 360 + delta;

    setIsSpinning(true);
    setRotation(nextRotation);

    window.setTimeout(() => {
      setIsSpinning(false);
      onUnlockDiscount(winningSegment.discountPercent);
    }, 3650);
  }

  const previewSavings = Math.round((currentSubtotal * activeDiscount) / 100);
  const previewFinal = Math.max(0, currentSubtotal - previewSavings);

  return (
    <section
      id="spin-wheel"
      className="relative overflow-hidden border-t border-zinc-200/80 bg-white/75 backdrop-blur-[2px]"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
        {/* Left Copy & 1-Spin Rule Explanation */}
        <div className="lg:col-span-6">
          <p className="text-xs font-medium tracking-widest uppercase text-zinc-500">
            StyleRack Privilege Wheel · One Spin Per Order
          </p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-tight text-zinc-950 [text-wrap:balance] sm:text-4xl">
            Every Spin Tailors{' '}
            <span className="italic font-normal text-[#1D4ED8]">
              a Better Price.
            </span>
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-zinc-600">
            You receive <strong>one spin before checkout</strong> to unlock
            between 5% and 25% off your entire bag. Once spun, your discount
            locks in for <strong>Pay Now</strong> and resets after you place
            your order.
          </p>

          {/* Discount Status Box */}
          <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50/90 p-5">
            {hasSpunBeforeCheckout && activeDiscount > 0 ? (
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
                  <Tag className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                  <span>
                    Locked Reward: {activeDiscount}% OFF Ready for Pay Now
                  </span>
                </div>
                {currentSubtotal > 0 ? (
                  <p className="mt-2 text-sm text-zinc-600 tabular-nums">
                    Bag Subtotal {formatINR(currentSubtotal)} −{' '}
                    {activeDiscount}% ({formatINR(previewSavings)}) ={' '}
                    <strong className="font-semibold text-[#1D4ED8]">
                      Pay {formatINR(previewFinal)}
                    </strong>
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-zinc-600 tabular-nums">
                    Add outfits to your bag — your {activeDiscount}% discount
                    will reduce a {formatINR(2000)} bill to{' '}
                    <strong className="font-semibold text-[#1D4ED8]">
                      {formatINR(2000 - Math.round((2000 * activeDiscount) / 100))}
                    </strong>
                    .
                  </p>
                )}
                <p className="mt-2 text-xs text-zinc-500">
                  1/1 spin used for this checkout. Complete Pay Now to unlock a
                  fresh spin on your next order.
                </p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-zinc-950">
                  1 Spin Available Before Checkout
                </p>
                <p className="mt-1 text-sm text-zinc-600 tabular-nums">
                  Example: Spin 10% OFF on a {formatINR(2000)} bill and pay only{' '}
                  <strong className="font-semibold text-zinc-950">
                    {formatINR(1800)}
                  </strong>{' '}
                  at Pay Now.
                </p>
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleSpin}
              disabled={isSpinning || hasSpunBeforeCheckout}
              className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-6 py-3 text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                hasSpunBeforeCheckout
                  ? 'cursor-not-allowed border border-zinc-300 bg-zinc-100 text-zinc-600'
                  : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65'
              }`}
            >
              {hasSpunBeforeCheckout ? (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Spin Used · {activeDiscount}% OFF Locked</span>
                </>
              ) : (
                <>
                  <RotateCw
                    className={`h-4 w-4 ${isSpinning ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isSpinning
                      ? 'Spinning Wheel...'
                      : 'Spin Once for Discount'}
                  </span>
                </>
              )}
            </button>

            {currentSubtotal > 0 && (
              <button
                type="button"
                onClick={onOpenBag}
                className="inline-flex min-h-[44px] items-center px-3 py-2 text-sm font-semibold text-zinc-950 underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-950 whitespace-nowrap shrink-0"
              >
                Proceed to Pay Now
              </button>
            )}
          </div>
        </div>

        {/* Right SVG Precision Wheel */}
        <div className="relative flex flex-col items-center justify-center lg:col-span-6">
          <div
            aria-hidden="true"
            className="stylerack-orb-c pointer-events-none absolute h-[380px] w-[380px] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(29, 78, 216, 0.14) 0%, rgba(29, 78, 216, 0.03) 55%, transparent 75%)',
            }}
          />
          <div className="relative flex items-center justify-center">
            {/* Fixed 12 o'clock Pointer */}
            <div
              className="absolute -top-3 left-1/2 z-20 -translate-x-1/2"
              aria-hidden="true"
            >
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path
                  d="M14 26L4 4H24L14 26Z"
                  fill="#09090B"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Rotating Wheel SVG */}
            <div className="rounded-full border border-zinc-200 bg-zinc-50 p-3 shadow-sm">
              <div
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: isSpinning
                    ? 'transform 3.6s cubic-bezier(0.12, 0.85, 0.15, 1)'
                    : 'none',
                }}
                className="h-[290px] w-[290px] sm:h-[330px] sm:w-[330px]"
              >
                <svg
                  viewBox="0 0 320 320"
                  className="h-full w-full"
                  role="img"
                  aria-label="StyleRack discount spinning wheel with 5% to 25% off wedges"
                >
                  <circle
                    cx="160"
                    cy="160"
                    r="156"
                    fill="none"
                    stroke="#D4D4D8"
                    strokeWidth="2"
                  />
                  {WHEEL_SEGMENTS.map((seg, index) => {
                    const startAngle = index * 60;
                    const endAngle = (index + 1) * 60;
                    const midAngle = startAngle + 30;
                    const labelPos = polarToCartesian(160, 160, 102, midAngle);

                    return (
                      <g key={`${seg.label}-${index}`}>
                        <path
                          d={createWedgePath(160, 160, 152, startAngle, endAngle)}
                          fill={seg.fill}
                          stroke="#D4D4D8"
                          strokeWidth="1.5"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill={seg.textColor}
                          fontSize="13"
                          fontWeight="700"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {seg.label}
                        </text>
                      </g>
                    );
                  })}
                  {/* Center Hub */}
                  <circle
                    cx="160"
                    cy="160"
                    r="30"
                    fill="#FFFFFF"
                    stroke="#09090B"
                    strokeWidth="3"
                  />
                  <text
                    x="160"
                    y="160"
                    fill="#09090B"
                    fontSize="10"
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    letterSpacing="0.08em"
                  >
                    {hasSpunBeforeCheckout ? `${activeDiscount}%` : 'SPIN'}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
