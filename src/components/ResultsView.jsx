import React, { useState } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Leaf,
  ClipboardList,
  AlertTriangle,
  Droplets,
  Sun,
  Ruler,
  Wand2,
  Loader2,
  Share2,
  Download,
  Video,
  KeyRound,
  HelpCircle,
} from 'lucide-react';
import BeforeAfterSlider from './BeforeAfterSlider.jsx';

export default function ResultsView({
  result,
  onBack,
  onGenerateImage,
  generatingImage,
  hasApiKey,
  onOpenSettings,
  onShareResult,
}) {
  const [tab, setTab] = useState('visual');
  const { plan, beforeUrl, afterUrl, imageNotice, mode, sourceType, createdAt } = result;

  const tabs = [
    { id: 'visual', label: 'Vizualizacija', icon: Sparkles },
    { id: 'plants', label: 'Biljke', icon: Leaf },
    { id: 'guide', label: 'Upute za uređenje', icon: ClipboardList },
  ];

  const downloadAfterImage = () => {
    if (!afterUrl) return;
    const a = document.createElement('a');
    a.href = afterUrl;
    a.download = 'vrt-savjetnik-prijedlog.png';
    a.click();
  };

  return (
    <div className="space-y-4">
      {/* Header action row */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full bg-white border border-sage-mid px-3.5 py-2 text-xs font-semibold text-forest hover:bg-sage active:scale-95 transition shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Novo snimanje</span>
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full ${
              mode === 'live'
                ? 'bg-forest text-cream'
                : 'bg-sage text-forest border border-sage-mid'
            }`}
          >
            {mode === 'live' ? 'AI analiza' : 'Demo prijedlog'}
          </span>
          <button
            type="button"
            onClick={onShareResult}
            className="inline-flex items-center gap-1 rounded-full bg-white border border-sage-mid px-3 py-2 text-xs font-semibold text-ink hover:bg-sage active:scale-95 transition shadow-sm"
            aria-label="Podijeli prijedlog"
          >
            <Share2 className="w-3.5 h-3.5 text-forest" />
          </button>
        </div>
      </div>

      {/* Summary card */}
      <section className="bg-white rounded-3xl border border-sage-mid shadow-card p-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-sage-dark uppercase tracking-wide">
          <span>
            {plan.spaceType === 'unutarnji'
              ? 'Unutarnji prostor'
              : plan.spaceType === 'balkon'
                ? 'Balkon / terasa'
                : 'Vanjski prostor'}
          </span>
          <span>•</span>
          <span>{sourceType === 'video' ? 'Iz videa' : 'Iz slika'}</span>
          {createdAt && (
            <>
              <span>•</span>
              <span>{createdAt}</span>
            </>
          )}
        </div>
        <h2 className="font-display text-xl font-semibold text-forest mt-1 leading-snug">
          Prijedlog uređenja
        </h2>
        <p className="text-sm text-ink/90 mt-1.5 leading-relaxed">{plan.designSummary}</p>

        {Array.isArray(plan.detectedFeatures) && plan.detectedFeatures.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {plan.detectedFeatures.map((f) => (
              <span
                key={f}
                className="px-2.5 py-1 rounded-full bg-sage/80 text-forest text-[11px] font-semibold"
              >
                {f}
              </span>
            ))}
          </div>
        )}

        {plan.climateQuestion && (
          <div className="mt-3 rounded-2xl bg-terracotta-soft border border-terracotta/30 p-3 text-xs text-terracotta-dark flex items-start gap-2">
            <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold">Pitanje o klimi: </strong>
              {plan.climateQuestion}
            </div>
          </div>
        )}
      </section>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-sage/80 p-1.5 rounded-2xl border border-sage-mid">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition ${
                active
                  ? 'bg-forest text-cream shadow-sm'
                  : 'text-forest/80 hover:bg-white/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="text-center leading-tight">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Visualization */}
      {tab === 'visual' && (
        <section className="bg-white rounded-3xl border border-sage-mid shadow-card p-4 space-y-3">
          <BeforeAfterSlider
            beforeUrl={beforeUrl}
            afterUrl={afterUrl}
            zones={plan.zones}
            showPinsDefault={true}
          />

          {imageNotice && (
            <div className="rounded-2xl bg-cream border border-sage-mid px-3.5 py-2.5 text-xs text-muted leading-relaxed">
              {imageNotice}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {mode === 'live' && (
              <button
                type="button"
                onClick={onGenerateImage}
                disabled={generatingImage}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-forest text-cream text-xs font-semibold py-3 px-4 hover:bg-forest-light active:scale-95 transition disabled:opacity-60"
              >
                {generatingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generiram sliku...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>{afterUrl ? 'Generiraj novu verziju' : 'Generiraj "poslije" sliku'}</span>
                  </>
                )}
              </button>
            )}

            {mode === 'demo' && !hasApiKey && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-sage text-forest border border-forest/25 text-xs font-semibold py-3 px-4 hover:bg-sage-mid active:scale-95 transition"
              >
                <KeyRound className="w-4 h-4" />
                <span>Dodaj svoj besplatni ključ za sliku vašeg prostora</span>
              </button>
            )}

            {afterUrl && (
              <button
                type="button"
                onClick={downloadAfterImage}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cream border border-sage-mid text-forest text-xs font-semibold py-3 px-4 hover:bg-sage/60 active:scale-95 transition"
              >
                <Download className="w-4 h-4" />
                <span>Spremi sliku</span>
              </button>
            )}
          </div>

          <div className="rounded-2xl bg-sage/50 border border-sage-mid/80 p-3 flex items-start gap-2.5 text-xs text-muted">
            <Video className="w-4 h-4 text-forest shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-forest">Napomena za video rezultat:</strong> Kratki video krajnjeg izgleda namjerno nije uključen u besplatnoj verziji jer zahtijeva plaćeni AI račun. Zato iz videa izvlačimo ključne kadrove i nudimo besplatni plan po zonama i usporednu sliku prije/poslije.
            </p>
          </div>
        </section>
      )}

      {/* TAB 2: Plants by zone */}
      {tab === 'plants' && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-sage/75 border border-sage-mid px-4 py-3 text-xs text-forest">
            <strong>Klima koju smo uzeli u obzir:</strong> {plan.climateDetected}
            <p className="text-muted mt-1">{plan.spaceSummary}</p>
          </div>

          {(plan.zones || []).map((zone, idx) => (
            <section
              key={`${zone.zoneName}-${idx}`}
              className="bg-white rounded-3xl border border-sage-mid shadow-card p-4 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-full bg-forest text-cream text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-forest leading-tight">
                    {zone.zoneName}
                  </h3>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed">{zone.strategy}</p>
                </div>
              </div>

              <div className="space-y-2.5">
                {(zone.plants || []).map((plant) => (
                  <div
                    key={plant.name}
                    className="rounded-2xl bg-cream border border-sage-mid/90 p-3.5"
                  >
                    <h4 className="font-semibold text-sm text-forest">{plant.name}</h4>
                    <p className="text-xs text-ink/90 mt-1 leading-relaxed">{plant.why}</p>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white border border-sage-mid px-2.5 py-1 text-[11px] font-medium text-ink">
                        <Droplets className="w-3 h-3 text-forest" />
                        {plant.water}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white border border-sage-mid px-2.5 py-1 text-[11px] font-medium text-ink">
                        <Sun className="w-3 h-3 text-terracotta" />
                        {plant.sun}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white border border-sage-mid px-2.5 py-1 text-[11px] font-medium text-ink">
                        <Ruler className="w-3 h-3 text-sage-dark" />
                        {plant.height}
                      </span>
                    </div>

                    {plant.tip && (
                      <p className="mt-2 text-[11px] text-sage-dark leading-relaxed">
                        <strong className="text-forest">Savjet:</strong> {plant.tip}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}

          {Array.isArray(plan.avoidInClimate) && plan.avoidInClimate.length > 0 && (
            <section className="rounded-3xl bg-terracotta-soft border border-terracotta/35 p-4 space-y-2">
              <div className="flex items-center gap-2 text-terracotta-dark font-semibold text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Što izbjegavati u ovom prostoru i klimi</span>
              </div>
              <ul className="space-y-1.5 text-xs text-ink/90 list-disc pl-5">
                {plan.avoidInClimate.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: Dedicated Horticultural Guide */}
      {tab === 'guide' && (
        <section className="bg-white rounded-3xl border border-sage-mid shadow-card p-4 space-y-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-forest">
              Kratke upute za uređenje
            </h3>
            <p className="text-xs text-muted mt-0.5">
              Jednostavan redoslijed radova korak po korak — prilagođeno početnicima.
            </p>
          </div>

          <ol className="space-y-3">
            {(plan.horticultureGuide || []).map((g, idx) => (
              <li
                key={`${g.title}-${idx}`}
                className="flex items-start gap-3 rounded-2xl bg-cream border border-sage-mid/80 p-3.5"
              >
                <div className="w-8 h-8 rounded-xl bg-forest text-cream font-bold text-sm flex items-center justify-center shrink-0">
                  {g.step || idx + 1}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-forest leading-snug">{g.title}</h4>
                  <p className="text-xs text-ink/90 mt-1 leading-relaxed">{g.details}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="rounded-2xl bg-sage/60 border border-sage-mid p-3.5 text-xs text-forest leading-relaxed">
            <strong>Mali trik za kraj:</strong> Ne morate sve napraviti isti vikend. Počnite od najvećih elemenata (ograda ili jedna voćka), a cvijeće uz stazu dodajte kad stignete.
          </div>
        </section>
      )}
    </div>
  );
}
