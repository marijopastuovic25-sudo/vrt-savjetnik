import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Video,
  ImagePlus,
  X,
  Mic,
  MicOff,
  Sparkles,
  RefreshCw,
  SunMedium,
  Home,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  SPACE_OPTIONS,
  CLIMATE_OPTIONS,
  QUICK_GOAL_CHIPS,
  DEMO_SCENES,
} from '../data/demoEngine.js';
import { compressImageFile, extractVideoFrames } from '../utils/media.js';

export default function CameraEntry({
  mediaMode,
  setMediaMode,
  photos,
  setPhotos,
  videoData,
  setVideoData,
  activeDemoScene,
  setActiveDemoScene,
  spaceHint,
  setSpaceHint,
  climate,
  setClimate,
  voiceNote,
  setVoiceNote,
  onAnalyze,
  loadingStage,
  errorMsg,
  setErrorMsg,
}) {
  const recognitionRef = useRef(null);

  const [loadingMedia, setLoadingMedia] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechHint, setSpeechHint] = useState('');

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const processVideoBlob = async (blob) => {
    setLoadingMedia('Izdvajam ključne kadrove iz videa...');
    setMediaError('');
    setErrorMsg('');
    try {
      const extracted = await extractVideoFrames(blob, 3);
      setActiveDemoScene(null);
      setPhotos([]);
      setVideoData(extracted);
    } catch (err) {
      setMediaError(
        err?.message ||
          'Nije moguće obraditi video. Pokušajte s kraćim videom ili slikama.'
      );
    } finally {
      setLoadingMedia('');
    }
  };

  const handlePhotoFiles = async (e) => {
    const input = e.target;
    const rawFiles = Array.from(input.files || []);
    if (!rawFiles.length) return;

    setErrorMsg('');
    setMediaError('');
    const remaining = Math.max(0, 3 - photos.length);
    if (remaining === 0) {
      setMediaError('Možete dodati najviše 3 fotografije.');
      input.value = '';
      return;
    }

    // Immediately snapshot file bytes BEFORE any state change or DOM update
    const toProcess = rawFiles.slice(0, remaining);
    const copiedBlobs = await Promise.all(
      toProcess.map(async (f) => {
        if (typeof f.arrayBuffer === 'function') {
          try {
            const buf = await f.arrayBuffer();
            if (buf && buf.byteLength > 0) {
              return new Blob([buf], { type: f.type || 'image/jpeg' });
            }
          } catch {}
        }
        return f;
      })
    );

    setLoadingMedia('Učitavam sliku...');
    try {
      const loaded = await Promise.all(
        copiedBlobs.map((blob) => compressImageFile(blob))
      );
      setActiveDemoScene(null);
      setVideoData(null);
      setPhotos((prev) => [...prev, ...loaded].slice(0, 3));
    } catch (err) {
      setMediaError(
        err?.message || 'Nije moguće učitati odabranu fotografiju. Pokušajte ponovno.'
      );
    } finally {
      setLoadingMedia('');
      input.value = '';
    }
  };

  const handleVideoFile = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    // Immediately snapshot bytes BEFORE state updates
    let safeBlob = file;
    if (typeof file.arrayBuffer === 'function') {
      try {
        const buf = await file.arrayBuffer();
        if (buf && buf.byteLength > 0) {
          safeBlob = new Blob([buf], { type: file.type || 'video/mp4' });
        }
      } catch {}
    }

    try {
      await processVideoBlob(safeBlob);
    } finally {
      input.value = '';
    }
  };

  const handleSelectDemo = (sceneKey) => {
    setErrorMsg('');
    setMediaError('');
    setPhotos([]);
    setVideoData(null);
    setActiveDemoScene(sceneKey);
    const scene = DEMO_SCENES[sceneKey];
    setSpaceHint(scene.spaceHint);
    setClimate(scene.climate);
  };

  const toggleVoiceInput = () => {
    setSpeechHint('');
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechHint(
        'Glasovni unos nije podržan u ovom pregledniku — slobodno upišite želje u polje ispod.'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'hr-HR';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognitionRef.current = recognition;

      const baseText = voiceNote ? `${voiceNote.trim()} ` : '';
      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((r) => r[0].transcript)
          .join(' ')
          .trim();
        setVoiceNote(baseText + transcript);
      };
      recognition.onerror = () => {
        setSpeechHint(
          'Nije uspjelo prepoznavanje glasa. Provjerite mikrofon ili upišite tekst.'
        );
        setIsListening(false);
      };
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setSpeechHint(
        'Mikrofon trenutno nije dostupan. Upišite želje u polje ispod.'
      );
      setIsListening(false);
    }
  };

  const appendGoalChip = (chip) => {
    setVoiceNote((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return chip;
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) return prev;
      return `${trimmed}. ${chip}`;
    });
  };

  const hasMedia =
    Boolean(activeDemoScene) ||
    photos.length > 0 ||
    Boolean(videoData?.frames?.length);
  const photoLimitReached = photos.length >= 3;
  const isBusy = Boolean(loadingStage || loadingMedia);

  return (
    <div className="space-y-4">
      {/* Permanently mounted file inputs — NEVER unmount mid-read on mobile */}
      <div className="sr-only" aria-hidden="true">
        <input
          id="planty-camera-photo"
          type="file"
          accept="image/*"
          capture="environment"
          disabled={photoLimitReached}
          onChange={handlePhotoFiles}
        />
        <input
          id="planty-gallery-photo"
          type="file"
          accept="image/*"
          multiple
          disabled={photoLimitReached}
          onChange={handlePhotoFiles}
        />
        <input
          id="planty-camera-video"
          type="file"
          accept="video/*"
          capture="environment"
          onChange={handleVideoFile}
        />
        <input
          id="planty-gallery-video"
          type="file"
          accept="video/*"
          onChange={handleVideoFile}
        />
      </div>

      {/* Camera-first hero card */}
      <section className="bg-white/95 rounded-3xl border border-sage-mid shadow-soft overflow-hidden">
        <div className="p-4 pb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-forest leading-tight">
              Snimite prostor
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Dvorište, balkon ili soba — do 3 slike ili kratki video
            </p>
          </div>
          <div className="inline-flex rounded-full bg-sage p-1 shrink-0">
            <button
              type="button"
              onClick={() => setMediaMode('photo')}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                mediaMode === 'photo'
                  ? 'bg-forest text-cream shadow-sm'
                  : 'text-sage-dark hover:text-forest'
              }`}
            >
              Slike (1–3)
            </button>
            <button
              type="button"
              onClick={() => setMediaMode('video')}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                mediaMode === 'video'
                  ? 'bg-forest text-cream shadow-sm'
                  : 'text-sage-dark hover:text-forest'
              }`}
            >
              Video
            </button>
          </div>
        </div>

        {/* Main camera hero area */}
        <div className="px-4 pb-4">
          <div className="relative rounded-2xl overflow-hidden bg-forest-dark aspect-[4/3] flex flex-col items-center justify-center border border-sage-mid/60">
            {loadingMedia ? (
              <div className="text-white flex flex-col items-center gap-2 px-6 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-sage-mid" />
                <p className="text-sm font-medium">{loadingMedia}</p>
              </div>
            ) : activeDemoScene ? (
              <div className="relative w-full h-full">
                <img
                  src={DEMO_SCENES[activeDemoScene].beforeUrl}
                  alt={DEMO_SCENES[activeDemoScene].label}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveDemoScene(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center"
                  aria-label="Makni primjer"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3 inset-x-3 bg-ink/75 text-white rounded-xl px-3 py-2 text-xs backdrop-blur-sm">
                  Odabran je primjer (
                  {DEMO_SCENES[activeDemoScene].label.toLowerCase()}). Slobodno
                  odaberite klimu i kliknite prijedlog.
                </div>
              </div>
            ) : videoData ? (
              <div className="relative w-full h-full">
                <video
                  src={videoData.videoUrl}
                  controls
                  playsInline
                  className="w-full h-full object-cover bg-black"
                />
                <button
                  type="button"
                  onClick={() => setVideoData(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center"
                  aria-label="Makni video"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute top-3 left-3 bg-forest/90 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
                  Izdvojena {videoData.frames.length} kadra ({videoData.duration}s)
                </div>
              </div>
            ) : photos.length > 0 ? (
              <div className="relative w-full h-full">
                <img
                  src={photos[photos.length - 1].dataUrl}
                  alt="Snimljeni prostor"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-forest/92 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sage-mid" />
                  <span>Slika {photos.length}/3 spremna</span>
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-center px-5 bg-gradient-to-br from-forest to-[#266341] text-white">
                <div className="w-14 h-14 rounded-2xl bg-white/12 border border-white/20 flex items-center justify-center mb-2.5">
                  {mediaMode === 'photo' ? (
                    <Camera className="w-7 h-7 text-sage" />
                  ) : (
                    <Video className="w-7 h-7 text-sage" />
                  )}
                </div>
                <p className="font-display text-lg font-medium leading-snug">
                  {mediaMode === 'photo'
                    ? 'Slikajte dvorište ili sobu'
                    : 'Snimite kratki video (do 10 s)'}
                </p>
                <p className="text-xs text-sage-mid mt-1 max-w-[260px]">
                  {mediaMode === 'photo'
                    ? 'Pokažite ogradu, kuću, stazu ili kut sobe iz jednog do tri kuta.'
                    : 'Polako pomaknite mobitel po prostoru kako bi se vidjeli svi dijelovi.'}
                </p>

                {mediaMode === 'photo' ? (
                  <label
                    htmlFor="planty-camera-photo"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-cream text-forest font-semibold text-sm px-6 py-2.5 shadow-md hover:bg-white active:scale-95 transition cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Slikaj prostor</span>
                  </label>
                ) : (
                  <label
                    htmlFor="planty-camera-video"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-cream text-forest font-semibold text-sm px-6 py-2.5 shadow-md hover:bg-white active:scale-95 transition cursor-pointer"
                  >
                    <Video className="w-4 h-4" />
                    <span>Snimi kratki video</span>
                  </label>
                )}
              </div>
            )}
          </div>

          {mediaError && (
            <div
              role="alert"
              className="mt-2.5 rounded-2xl bg-terracotta-soft border border-terracotta/40 px-3.5 py-2.5 text-xs text-terracotta-dark flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{mediaError}</span>
            </div>
          )}

          {/* Clean secondary action row linked to permanently mounted inputs */}
          <div className="mt-3">
            {mediaMode === 'photo' ? (
              photos.length === 0 ? (
                <label
                  htmlFor="planty-gallery-photo"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sage text-forest font-semibold text-xs py-3 px-3 hover:bg-sage-mid/80 active:scale-[0.99] transition cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Odaberi iz galerije (do 3 slike)</span>
                </label>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <label
                    htmlFor="planty-camera-photo"
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-sage text-forest font-semibold text-xs py-2.5 px-3 transition ${
                      photoLimitReached
                        ? 'opacity-50 pointer-events-none'
                        : 'hover:bg-sage-mid/80 active:scale-95 cursor-pointer'
                    }`}
                  >
                    <Camera className="w-4 h-4" />
                    <span>Dodaj još sliku</span>
                  </label>
                  <label
                    htmlFor="planty-gallery-photo"
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-cream border border-sage-mid text-ink font-semibold text-xs py-2.5 px-3 transition ${
                      photoLimitReached
                        ? 'opacity-50 pointer-events-none'
                        : 'hover:bg-sage/60 active:scale-95 cursor-pointer'
                    }`}
                  >
                    <ImagePlus className="w-4 h-4 text-forest" />
                    <span>Iz galerije ({photos.length}/3)</span>
                  </label>
                </div>
              )
            ) : !videoData ? (
              <label
                htmlFor="planty-gallery-video"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sage text-forest font-semibold text-xs py-3 px-3 hover:bg-sage-mid/80 active:scale-[0.99] transition cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Odaberi video iz galerije</span>
              </label>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <label
                  htmlFor="planty-camera-video"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sage text-forest font-semibold text-xs py-2.5 px-3 hover:bg-sage-mid/80 active:scale-95 transition cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  <span>Snimi novi video</span>
                </label>
                <label
                  htmlFor="planty-gallery-video"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cream border border-sage-mid text-ink font-semibold text-xs py-2.5 px-3 hover:bg-sage/60 active:scale-95 transition cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-forest" />
                  <span>Iz galerije</span>
                </label>
              </div>
            )}
          </div>

          {/* Photo thumbnails strip */}
          {photos.length > 0 && (
            <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {photos.map((p, idx) => (
                <div
                  key={p.id}
                  className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 border-forest/30 shadow-sm"
                >
                  <img
                    src={p.dataUrl}
                    alt={`Fotografija ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPhotos((prev) => prev.filter((item) => item.id !== p.id))
                    }
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-ink/75 text-white flex items-center justify-center"
                    aria-label="Obriši sliku"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Extracted video frames preview */}
          {videoData?.frames?.length > 0 && (
            <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {videoData.frames.map((frame, idx) => (
                <div
                  key={frame.id}
                  className="relative w-24 h-16 rounded-lg overflow-hidden shrink-0 border border-sage-mid"
                >
                  <img
                    src={frame.dataUrl}
                    alt={`Kadar ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 left-1 bg-ink/70 text-white text-[10px] px-1.5 rounded">
                    {frame.timestamp}s
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Quick try without camera */}
          <div className="mt-3 pt-3 border-t border-sage-mid/70 flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-medium text-muted">
              Isprobaj odmah:
            </span>
            <button
              type="button"
              onClick={() => handleSelectDemo('yard')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition ${
                activeDemoScene === 'yard'
                  ? 'bg-forest text-white border-forest'
                  : 'bg-cream text-forest border-sage-mid hover:bg-sage'
              }`}
            >
              <SunMedium className="w-3 h-3" />
              <span>Primjer dvorišta</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectDemo('indoor')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition ${
                activeDemoScene === 'indoor'
                  ? 'bg-forest text-white border-forest'
                  : 'bg-cream text-forest border-sage-mid hover:bg-sage'
              }`}
            >
              <Home className="w-3 h-3" />
              <span>Primjer sobe</span>
            </button>
          </div>
        </div>
      </section>

      {/* Space type & climate context card */}
      <section className="bg-white/95 rounded-3xl border border-sage-mid shadow-card p-4 space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-sage-dark mb-2">
            Kakav je prostor?
          </label>
          <div className="flex flex-wrap gap-2">
            {SPACE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSpaceHint(opt.id)}
                className={`px-3 py-2 rounded-full text-xs font-semibold border transition active:scale-95 ${
                  spaceHint === opt.id
                    ? 'bg-forest text-white border-forest shadow-sm'
                    : 'bg-cream text-ink border-sage-mid hover:bg-sage/60'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-sage-dark mb-1">
            Kakva je klima kod vas?
          </label>
          <p className="text-[11px] text-muted mb-2">
            Važno da vam ne predložimo maslinu u hladnom kraju ili kaktus u vlazi.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CLIMATE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setClimate(opt.id)}
                className={`text-left px-3 py-2 rounded-2xl border transition active:scale-[0.98] ${
                  climate === opt.id
                    ? 'bg-sage border-forest text-forest shadow-sm'
                    : 'bg-cream/60 border-sage-mid text-ink hover:bg-sage/40'
                }`}
              >
                <div className="text-xs font-semibold leading-tight">
                  {opt.short}
                </div>
                <div className="text-[10px] text-muted leading-tight mt-0.5">
                  {opt.hint}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Voice note & goal card */}
      <section className="bg-white/95 rounded-3xl border border-sage-mid shadow-card p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-forest">
              Glasovni unos i vaše želje
            </h3>
            <p className="text-xs text-muted mt-0.5 leading-relaxed">
              U 2–3 kratke rečenice recite u kakvoj ste klimi i što otprilike
              želite postići s uređenjem prostora.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm transition active:scale-95 ${
              isListening
                ? 'bg-terracotta text-white recording-pulse'
                : 'bg-sage text-forest border border-sage-mid hover:bg-sage-mid'
            }`}
            aria-label={
              isListening ? 'Zaustavi glasovni unos' : 'Snimi glas'
            }
          >
            {isListening ? (
              <MicOff className="w-5 h-5" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>
        </div>

        {isListening && (
          <div className="text-xs font-semibold text-terracotta-dark bg-terracotta-soft rounded-xl px-3 py-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-terracotta animate-pulse" />
            <span>
              Slušam... recite u par rečenica kakvu klimu imate i što želite.
            </span>
          </div>
        )}

        {speechHint && (
          <p className="text-xs text-muted bg-cream rounded-xl px-3 py-2 border border-sage-mid">
            {speechHint}
          </p>
        )}

        <textarea
          rows={3}
          value={voiceNote}
          onChange={(e) => setVoiceNote(e.target.value)}
          placeholder="Npr. Nalazimo se na kontinentu s hladnijim zimama. Želim više privatnosti uz ogradu, malo cvijeća uz stazu i da ne moram previše zalijevati."
          className="w-full rounded-2xl border border-sage-mid bg-cream/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/75 focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest resize-none"
        />

        <div className="flex flex-wrap gap-1.5">
          {QUICK_GOAL_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => appendGoalChip(chip)}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-sage/60 text-forest hover:bg-sage-mid transition"
            >
              + {chip}
            </button>
          ))}
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl bg-terracotta-soft border border-terracotta/40 px-4 py-3 text-xs text-terracotta-dark flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="leading-relaxed">{errorMsg}</div>
        </div>
      )}

      {/* Primary submit button */}
      <button
        type="button"
        onClick={onAnalyze}
        disabled={isBusy}
        className="w-full rounded-2xl bg-forest text-white font-semibold text-base py-4 px-5 shadow-soft hover:bg-forest-light active:scale-[0.99] transition flex items-center justify-center gap-2.5 disabled:opacity-70"
      >
        {isBusy ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{loadingMedia || loadingStage}</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            <span>Predloži uređenje i biljke</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      {hasMedia && !isBusy && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              setPhotos([]);
              setVideoData(null);
              setActiveDemoScene(null);
              setErrorMsg('');
              setMediaError('');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-forest transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Očisti odabrane slike</span>
          </button>
        </div>
      )}
    </div>
  );
}
