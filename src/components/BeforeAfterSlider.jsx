import React, { useEffect, useRef, useState } from 'react';
import { MoveHorizontal, MapPin, X } from 'lucide-react';

export default function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  zones = [],
  showPinsDefault = true,
}) {
  const containerRef = useRef(null);
  const [split, setSplit] = useState(afterUrl ? 50 : 100);
  const [showPins, setShowPins] = useState(showPinsDefault);
  const [activeZoneIdx, setActiveZoneIdx] = useState(null);

  useEffect(() => {
    setSplit(afterUrl ? 50 : 100);
    setActiveZoneIdx(null);
  }, [beforeUrl, afterUrl]);

  const updateSplit = (clientX) => {
    if (!containerRef.current || !afterUrl) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.min(100, Math.max(0, pct)));
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button') || !afterUrl) return;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {}
    updateSplit(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (e.target.closest('button') || !afterUrl) return;
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    updateSplit(e.clientX);
  };

  const handleTouchMove = (e) => {
    if (!afterUrl || !e.touches?.[0]) return;
    if (e.target.closest('button')) return;
    updateSplit(e.touches[0].clientX);
  };

  const activeZone = activeZoneIdx !== null ? zones[activeZoneIdx] : null;

  return (
    <div className="space-y-2.5">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onTouchMove={handleTouchMove}
        className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-sage border border-sage-mid select-none touch-none shadow-card"
      >
        {/* Base BEFORE image */}
        <img
          src={beforeUrl}
          alt="Prije uređenja"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          draggable={false}
        />

        {/* Clipped AFTER image */}
        {afterUrl && (
          <>
            <img
              src={afterUrl}
              alt="Poslije uređenja"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              style={{ clipPath: `inset(0 0 0 ${split}%)` }}
              draggable={false}
            />

            {/* Slider handle */}
            <div
              className="absolute inset-y-0 w-0.5 bg-white shadow-lg pointer-events-none"
              style={{ left: `${split}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-cream text-forest border-2 border-forest shadow-md flex items-center justify-center">
                <MoveHorizontal className="w-5 h-5" />
              </div>
            </div>

            <span className="absolute top-2.5 left-2.5 bg-ink/70 text-cream text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full pointer-events-none">
              Prije
            </span>
            <span className="absolute top-2.5 right-2.5 bg-forest/90 text-cream text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full pointer-events-none">
              Poslije
            </span>
          </>
        )}

        {/* Interactive zone pins */}
        {showPins &&
          zones.map((zone, idx) => {
            const left = Math.min(90, Math.max(10, Number(zone.xPercent) || 25 + idx * 20));
            const top = Math.min(86, Math.max(16, Number(zone.yPercent) || 40 + (idx % 2) * 20));
            const selected = activeZoneIdx === idx;
            return (
              <button
                key={`${zone.zoneName}-${idx}`}
                type="button"
                onClick={() => setActiveZoneIdx(selected ? null : idx)}
                style={{ left: `${left}%`, top: `${top}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shadow-lg border-2 transition active:scale-90 ${
                  selected
                    ? 'bg-terracotta text-white border-white scale-110 z-20'
                    : 'bg-forest text-cream border-white/95 z-10 hover:scale-105'
                }`}
                aria-label={`Zona ${idx + 1}: ${zone.zoneName}`}
              >
                {idx + 1}
              </button>
            );
          })}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2">
        {zones.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setShowPins((v) => !v);
              setActiveZoneIdx(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
              showPins
                ? 'bg-sage text-forest border-forest/40'
                : 'bg-white text-muted border-sage-mid'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{showPins ? 'Sakrij oznake zona' : 'Prikaži oznake zona'}</span>
          </button>
        )}
        {afterUrl && (
          <span className="text-[11px] text-muted ml-auto">
            Povucite liniju lijevo–desno
          </span>
        )}
      </div>

      {/* Selected pin popover */}
      {activeZone && (
        <div className="rounded-2xl bg-sage/85 border border-forest/25 p-3.5 text-sm shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-terracotta-dark uppercase tracking-wide">
                Zona {activeZoneIdx + 1}
              </div>
              <div className="font-display font-semibold text-forest text-base">
                {activeZone.zoneName}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveZoneIdx(null)}
              className="w-7 h-7 rounded-full bg-white/80 text-muted flex items-center justify-center"
              aria-label="Zatvori"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-ink/90 mt-1 leading-relaxed">{activeZone.strategy}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(activeZone.plants || []).map((pl) => (
              <span
                key={pl.name}
                className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-forest border border-sage-mid"
              >
                {pl.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
