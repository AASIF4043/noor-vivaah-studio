import React, { useEffect, useRef, useState } from 'react';
import { CalendarPlus, Hand, Sparkles } from 'lucide-react';
import { InviteCopyDictionary } from '../data/defaults';
import { CoupleDetails, WeddingTheme } from '../types';
import { MotifEmblem } from './MotifEmblem';

interface TactileRevealProps {
  theme: WeddingTheme;
  couple: CoupleDetails;
  copy: InviteCopyDictionary;
  countdown: { d: string; h: string; m: string; s: string };
  isRevealed: boolean;
  showBurst: boolean;
  onComplete: () => void;
  onDownloadIcs: () => void;
}

function drawHeartPath(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w / 2;
  const topCurveHeight = h * 0.28;
  ctx.beginPath();
  ctx.moveTo(cx, h * 0.88);
  ctx.bezierCurveTo(cx - w * 0.48, h * 0.62, cx - w * 0.48, h * 0.16, cx, topCurveHeight);
  ctx.bezierCurveTo(cx + w * 0.48, h * 0.16, cx + w * 0.48, h * 0.62, cx, h * 0.88);
  ctx.closePath();
}

export const HeartScratchReveal: React.FC<TactileRevealProps> = ({
  theme,
  couple,
  copy,
  countdown,
  isRevealed,
  showBurst,
  onComplete,
  onDownloadIcs,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [scratchPct, setScratchPct] = useState(0);
  const p = theme.palette;

  // Paint shimmering metallic foil heart onto HTML5 canvas
  useEffect(() => {
    if (isRevealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 224;
    const h = 204;
    canvas.width = w;
    canvas.height = h;
    strokeCountRef.current = 0;
    setScratchPct(0);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    drawHeartPath(ctx, w, h);
    ctx.clip();

    // Rich metallic foil gradient matching theme
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, p.primary);
    grad.addColorStop(0.45, p.accent);
    grad.addColorStop(0.75, p.primary);
    grad.addColorStop(1, p.accent);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer speckle texture
    for (let i = 0; i < 420; i++) {
      const rx = Math.random() * w;
      const ry = Math.random() * h;
      const alpha = 0.08 + Math.random() * 0.25;
      ctx.fillStyle = i % 3 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(255,244,214,${alpha})`;
      ctx.beginPath();
      ctx.arc(rx, ry, Math.random() * 1.4 + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center foil hint text
    ctx.fillStyle = 'rgba(255,252,244,0.92)';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH HERE', w / 2, h * 0.5);
    ctx.font = 'italic 11px "Playfair Display", serif';
    ctx.fillStyle = 'rgba(255,252,244,0.75)';
    ctx.fillText('to reveal our date', w / 2, h * 0.59);

    ctx.restore();
  }, [theme.id, isRevealed, p.primary, p.accent]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const radial = ctx.createRadialGradient(x, y, 4, x, y, 24);
    radial.addColorStop(0, 'rgba(0,0,0,1)');
    radial.addColorStop(1, 'rgba(0,0,0,0.85)');
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 6 === 0) {
      try {
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let opaque = 0;
        let sampled = 0;
        for (let i = 3; i < img.length; i += 32) {
          sampled++;
          if (img[i] > 40) opaque++;
        }
        // Heart occupies ~54% of canvas rect; normalize progress smoothly
        const maxHeartRatio = 0.54;
        const remainingRatio = opaque / Math.max(1, sampled);
        const cleared = Math.max(0, Math.min(100, Math.round((1 - remainingRatio / maxHeartRatio) * 100)));
        setScratchPct(cleared);
        if (cleared >= 46) {
          onComplete();
        }
      } catch {
        if (strokeCountRef.current > 24) onComplete();
      }
    }
  };

  return (
    <div
      className="relative mt-4 rounded-t-[130px] rounded-b-2xl border p-5 overflow-hidden"
      style={{ borderColor: p.accent, background: p.surface }}
    >
      {/* Confetti Burst on Unlock */}
      {showBurst && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-30">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((idx) => {
            const angle = (idx / 12) * Math.PI * 2;
            const tx = Math.round(Math.cos(angle) * 105);
            const ty = Math.round(Math.sin(angle) * 105);
            return (
              <span
                key={idx}
                className="animate-burst absolute w-2.5 h-2.5 rounded-full"
                style={{
                  background: p.petalColors[idx % 3],
                  ['--tx' as string]: `${tx}px`,
                  ['--ty' as string]: `${ty}px`,
                  ['--rot' as string]: `${idx * 45}deg`,
                }}
              />
            );
          })}
        </div>
      )}

      <div className="flex flex-col items-center">
        <p className="font-display italic text-sm mb-2" style={{ color: p.textMuted }}>
          {isRevealed ? 'Our Forever Begins' : 'Scratch to Reveal'}
        </p>

        {/* Heart Container with Underneath Date + Scratchable Foil Canvas */}
        <div className="relative w-[224px] h-[204px] flex items-center justify-center select-none">
          {/* Heart Outline & Revealed Date Beneath */}
          <svg
            viewBox="0 0 224 204"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M112 180 C 4 126, 4 33, 112 57 C 220 33, 220 126, 112 180 Z"
              fill={p.bgSecondary}
              stroke={p.accent}
              strokeWidth="1.5"
            />
          </svg>

          <div className="relative z-10 px-6 text-center pointer-events-none">
            <span className="text-[9px] uppercase tracking-[0.16em] block" style={{ color: p.accent }}>
              {couple.ceremonyLabel}
            </span>
            <p className="font-display text-lg font-semibold leading-tight mt-1" style={{ color: p.primary }}>
              {couple.ceremonyDateDisplay}
            </p>
            <p className="text-[10px] mt-1" style={{ color: p.textMuted }}>
              {couple.ceremonyTime}
            </p>
          </div>

          {/* Interactive HTML5 Scratch Foil Layer */}
          {!isRevealed && (
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                isDrawingRef.current = true;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!isDrawingRef.current) return;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
              }}
              onPointerCancel={() => {
                isDrawingRef.current = false;
              }}
              className="absolute inset-0 w-full h-full z-20 cursor-crosshair touch-none"
              aria-label="Scratch heart foil to reveal wedding date"
            />
          )}
        </div>

        {!isRevealed ? (
          <div className="mt-2 flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-1.5 text-[10px]" style={{ color: p.textMuted }}>
              <Sparkles className="w-3 h-3" style={{ color: p.accent }} />
              <span>
                {scratchPct > 4 ? `Revealing... ${Math.min(99, scratchPct * 2)}%` : theme.revealHint}
              </span>
            </div>
            <button
              type="button"
              onClick={onComplete}
              className="text-[10px] underline opacity-75 hover:opacity-100 cursor-pointer"
              style={{ color: p.primary }}
            >
              Or tap here to reveal instantly
            </button>
          </div>
        ) : (
          <div className="mt-3 flex flex-col items-center w-full">
            <p className="text-[11px]" style={{ color: p.textMuted }}>
              {couple.venueName}
            </p>

            {/* Live Countdown */}
            <div className="mt-4 flex items-center justify-center gap-2.5 tabular-nums">
              {(
                [
                  { val: countdown.d, lbl: copy.days },
                  { val: countdown.h, lbl: copy.hrs },
                  { val: countdown.m, lbl: copy.min },
                  { val: countdown.s, lbl: copy.sec },
                ] as const
              ).map((unit) => (
                <div
                  key={unit.lbl}
                  className="text-center min-w-[46px] py-1.5 px-1 rounded-lg border"
                  style={{ borderColor: `${p.accent}44`, background: p.bgSecondary }}
                >
                  <span className="block font-display text-base font-bold" style={{ color: p.primary }}>
                    {unit.val}
                  </span>
                  <span className="text-[8px] uppercase tracking-wider" style={{ color: p.textMuted }}>
                    {unit.lbl}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDownloadIcs();
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer"
              style={{
                background: p.primary,
                color: p.isDark ? '#141416' : '#FFFFFF',
              }}
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              {copy.addToCalendar}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const PullScrollReveal: React.FC<TactileRevealProps> = ({
  theme,
  couple,
  copy,
  countdown,
  isRevealed,
  showBurst,
  onComplete,
  onDownloadIcs,
}) => {
  const [pullPx, setPullPx] = useState(0);
  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const p = theme.palette;

  useEffect(() => {
    if (!isRevealed) setPullPx(0);
  }, [theme.id, isRevealed]);

  const maxPull = 110;
  const openRatio = isRevealed ? 1 : Math.min(1, pullPx / maxPull);

  return (
    <div className="relative mt-4 flex flex-col items-center select-none">
      {/* Confetti Burst on Unlock */}
      {showBurst && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-30">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((idx) => {
            const angle = (idx / 12) * Math.PI * 2;
            const tx = Math.round(Math.cos(angle) * 100);
            const ty = Math.round(Math.sin(angle) * 100);
            return (
              <span
                key={idx}
                className="animate-burst absolute w-2.5 h-2.5 rounded-full"
                style={{
                  background: p.petalColors[idx % 3],
                  ['--tx' as string]: `${tx}px`,
                  ['--ty' as string]: `${ty}px`,
                  ['--rot' as string]: `${idx * 45}deg`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Top Ornate Golden Rod */}
      <div className="w-full flex items-center justify-center">
        <span className="w-3.5 h-3.5 rounded-full shadow-xs" style={{ background: `radial-gradient(circle at 35% 35%, #FFF2CC, ${p.accent})` }} />
        <div
          className="flex-1 h-2.5 rounded-full shadow-sm"
          style={{
            background: `linear-gradient(180deg, #F7E1A8 0%, ${p.accent} 55%, #8C6626 100%)`,
          }}
        />
        <span className="w-3.5 h-3.5 rounded-full shadow-xs" style={{ background: `radial-gradient(circle at 35% 35%, #FFF2CC, ${p.accent})` }} />
      </div>

      {/* Unrolling Parchment Scroll Body */}
      <div
        className="w-[90%] border-x overflow-hidden transition-[max-height] duration-300 ease-out"
        style={{
          borderColor: p.accent,
          background: p.surface,
          maxHeight: isRevealed ? '360px' : `${36 + openRatio * 180}px`,
        }}
      >
        <div className="px-4 py-5 text-center flex flex-col items-center">
          <MotifEmblem type={theme.headerEmblem} color={p.accent} size={34} />
          <span className="text-[9px] uppercase tracking-[0.18em] mt-2" style={{ color: p.accent }}>
            {couple.ceremonyLabel}
          </span>
          <p className="font-display text-2xl font-semibold mt-1" style={{ color: p.primary }}>
            {couple.ceremonyDateDisplay}
          </p>
          <p className="text-xs mt-1" style={{ color: p.textMuted }}>
            {couple.ceremonyTime} · {couple.venueName}
          </p>

          {isRevealed && (
            <>
              <div className="mt-4 flex items-center justify-center gap-3 tabular-nums">
                {(
                  [
                    { val: countdown.d, lbl: copy.days },
                    { val: countdown.h, lbl: copy.hrs },
                    { val: countdown.m, lbl: copy.min },
                    { val: countdown.s, lbl: copy.sec },
                  ] as const
                ).map((unit) => (
                  <div key={unit.lbl} className="text-center min-w-[44px]">
                    <span className="block font-display text-lg font-bold" style={{ color: p.primary }}>
                      {unit.val}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider" style={{ color: p.textMuted }}>
                      {unit.lbl}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDownloadIcs();
                }}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-[11px] font-medium cursor-pointer"
                style={{ borderColor: p.accent, color: p.text }}
              >
                <CalendarPlus className="w-3.5 h-3.5" style={{ color: p.accent }} />
                {copy.addToCalendar}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bottom Golden Rod */}
      <div className="w-full flex items-center justify-center">
        <span className="w-3.5 h-3.5 rounded-full shadow-xs" style={{ background: `radial-gradient(circle at 35% 35%, #FFF2CC, ${p.accent})` }} />
        <div
          className="flex-1 h-2.5 rounded-full shadow-sm"
          style={{
            background: `linear-gradient(180deg, #F7E1A8 0%, ${p.accent} 55%, #8C6626 100%)`,
          }}
        />
        <span className="w-3.5 h-3.5 rounded-full shadow-xs" style={{ background: `radial-gradient(circle at 35% 35%, #FFF2CC, ${p.accent})` }} />
      </div>

      {/* Draggable Silk Tassel Handle */}
      {!isRevealed && (
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onComplete();
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            draggingRef.current = true;
            startYRef.current = e.clientY;
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            const delta = Math.max(0, Math.min(maxPull, e.clientY - startYRef.current));
            setPullPx(delta);
            if (delta >= maxPull * 0.44) {
              draggingRef.current = false;
              onComplete();
            }
          }}
          onPointerUp={() => {
            if (!draggingRef.current) return;
            draggingRef.current = false;
            if (pullPx < 10) {
              // Crisp tap fallback
              onComplete();
            } else if (pullPx >= maxPull * 0.35) {
              onComplete();
            } else {
              setPullPx(0);
            }
          }}
          className="flex flex-col items-center cursor-grab active:cursor-grabbing touch-none pt-0.5 pb-2"
          aria-label="Pull golden tassel down to unroll scroll"
        >
          {/* Golden Silk Cord */}
          <div
            className="w-[2px] transition-all"
            style={{ height: `${26 + pullPx * 0.25}px`, background: p.accent }}
          />
          {/* Tassel Knot & Fringes */}
          <div
            className="w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-md"
            style={{
              background: `linear-gradient(145deg, #FBE4A8, ${p.accent})`,
              borderColor: p.primary,
            }}
          >
            <Hand className="w-3 h-3 text-[#3A2406]" />
          </div>
          <div className="flex items-start gap-[2px] -mt-0.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="w-[2px] rounded-b-full"
                style={{
                  height: i === 2 ? '18px' : i === 1 || i === 3 ? '15px' : '12px',
                  background: p.accent,
                }}
              />
            ))}
          </div>
          <span
            className="mt-2 px-3 py-1 rounded-full text-[10px] font-semibold tracking-wide"
            style={{
              background: `${p.primary}18`,
              color: p.primary,
            }}
          >
            Pull tassel down or tap to unroll
          </span>
        </div>
      )}
    </div>
  );
};
