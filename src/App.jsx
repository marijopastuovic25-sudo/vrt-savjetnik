import React, { useEffect, useState } from 'react';
import {
  X,
  Copy,
  Check,
  Share2,
  Github,
  Smartphone,
  ExternalLink,
} from 'lucide-react';
import TopBar, { GITHUB_REPO_URL } from './components/TopBar.jsx';
import CameraEntry from './components/CameraEntry.jsx';
import ResultsView from './components/ResultsView.jsx';
import HistoryDrawer from './components/HistoryDrawer.jsx';
import { DEMO_SCENES, generateDemoPlan } from './data/demoEngine.js';
import { createThumbnail } from './utils/media.js';
import { createFreeAfterPreview } from './utils/visualSketch.js';

const HISTORY_STORAGE = 'vrt_savjetnik_history_v1';
const DRAFT_STORAGE = 'planty_draft_v1';

function loadDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [initialDraft] = useState(loadDraft);
  const [mediaMode, setMediaMode] = useState('photo');
  const [photos, setPhotos] = useState(() =>
    Array.isArray(initialDraft.photos) ? initialDraft.photos.slice(0, 3) : []
  );
  const [videoData, setVideoData] = useState(null);
  const [activeDemoScene, setActiveDemoScene] = useState(null);
  const [spaceHint, setSpaceHint] = useState(() => initialDraft.spaceHint || 'auto');
  const [climate, setClimate] = useState(() => initialDraft.climate || 'unknown');
  const [voiceNote, setVoiceNote] = useState(() => initialDraft.voiceNote || '');

  const [loadingStage, setLoadingStage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);

  const [history, setHistory] = useState(loadHistory);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [modalType, setModalType] = useState(null); // 'share' | 'install'
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        DRAFT_STORAGE,
        JSON.stringify({
          photos: photos.slice(0, 3),
          spaceHint,
          climate,
          voiceNote,
        })
      );
    } catch {
      // Ignore quota errors on very large images; try saving text fields only
      try {
        sessionStorage.setItem(
          DRAFT_STORAGE,
          JSON.stringify({ photos: [], spaceHint, climate, voiceNote })
        );
      } catch {}
    }
  }, [photos, spaceHint, climate, voiceNote]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(''), 2800);
  };

  const persistHistory = async (entry) => {
    const isSvgBefore = entry.beforeUrl?.startsWith('data:image/svg');
    const isSvgAfter = entry.afterUrl?.startsWith('data:image/svg');
    const thumb = isSvgBefore
      ? entry.beforeUrl
      : await createThumbnail(entry.beforeUrl, 360);
    const afterThumb = !entry.afterUrl
      ? null
      : isSvgAfter
        ? entry.afterUrl
        : await createThumbnail(entry.afterUrl, 480);

    const savedItem = {
      id: entry.id,
      createdAt: entry.createdAt,
      sourceType: entry.sourceType,
      plan: entry.plan,
      beforeUrl: isSvgBefore ? entry.beforeUrl : thumb,
      afterUrl: afterThumb,
      imageNotice: entry.imageNotice || '',
      thumb,
    };
    setHistory((prev) => {
      const next = [savedItem, ...prev.filter((i) => i.id !== savedItem.id)].slice(0, 8);
      try {
        localStorage.setItem(HISTORY_STORAGE, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleAnalyze = async () => {
    setErrorMsg('');

    const uploadedImages = videoData?.frames?.length
      ? videoData.frames.map((f) => ({ mimeType: f.mimeType, data: f.base64, dataUrl: f.dataUrl }))
      : photos.map((p) => ({ mimeType: p.mimeType, data: p.base64, dataUrl: p.dataUrl }));

    const sourceType = videoData?.frames?.length ? 'video' : 'photo';

    if (!uploadedImages.length && !activeDemoScene) {
      setErrorMsg(
        'Prvo snimite ili dodajte fotografiju/video prostora — ili odaberite "Primjer dvorišta" / "Primjer sobe".'
      );
      return;
    }

    const createdAt = new Date().toLocaleString('hr-HR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    setLoadingStage('Pripremam prijedlog uređenja...');
    await new Promise((r) => setTimeout(r, 350));

    const demoKey =
      activeDemoScene || (spaceHint === 'indoor' || climate === 'indoor' ? 'indoor' : 'yard');
    const demoScene = DEMO_SCENES[demoKey];
    const plan = generateDemoPlan({
      spaceHint,
      climate,
      voiceNote,
      demoSceneId: activeDemoScene,
    });

    const beforeUrl = uploadedImages[0]?.dataUrl || demoScene.beforeUrl;
    let afterUrl = activeDemoScene ? demoScene.afterUrl : null;
    if (!activeDemoScene && uploadedImages[0]?.dataUrl) {
      setLoadingStage('Crtam skicu uređenja na vašoj slici...');
      afterUrl = await createFreeAfterPreview(beforeUrl, plan);
    }

    const imageNotice = afterUrl
      ? 'Povucite liniju na slici za usporedbu Prije/Poslije ili dodirnite brojeve zona.'
      : 'Dodirnite brojeve zona na slici za prikaz predloženih biljaka.';

    const entry = {
      id: `${Date.now()}`,
      createdAt,
      sourceType,
      plan,
      beforeUrl,
      afterUrl,
      imageNotice,
    };

    setResult(entry);
    await persistHistory(entry);
    setLoadingStage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast('Poveznica je kopirana!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Kopirajte adresu iz trake preglednika.');
    }
  };

  const handleNativeShare = async (customText) => {
    const shareData = {
      title: 'Planty',
      text:
        customText ||
        'Pogledaj mobilnu aplikaciju za uređenje dvorišta i unutarnjeg prostora:',
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {}
    }
    handleCopyUrl();
  };

  const handleTriggerInstall = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice.catch(() => {});
      setInstallPrompt(null);
      setModalType(null);
    } else {
      setModalType('install');
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE);
    } catch {}
    setHistoryOpen(false);
    showToast('Povijest je obrisana.');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-botanical">
      <TopBar
        onOpenShare={() => setModalType('share')}
        onOpenInstall={handleTriggerInstall}
        onOpenHistory={() => setHistoryOpen(true)}
        historyCount={history.length}
        canInstallPrompt={Boolean(installPrompt)}
      />

      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-10 safe-bottom">
        {result ? (
          <ResultsView
            result={result}
            onBack={() => setResult(null)}
            onShareResult={() =>
              handleNativeShare(
                `Moj prijedlog za uređenje (${result.plan.spaceType}): ${result.plan.designSummary}`
              )
            }
          />
        ) : (
          <CameraEntry
            mediaMode={mediaMode}
            setMediaMode={setMediaMode}
            photos={photos}
            setPhotos={setPhotos}
            videoData={videoData}
            setVideoData={setVideoData}
            activeDemoScene={activeDemoScene}
            setActiveDemoScene={setActiveDemoScene}
            spaceHint={spaceHint}
            setSpaceHint={setSpaceHint}
            climate={climate}
            setClimate={setClimate}
            voiceNote={voiceNote}
            setVoiceNote={setVoiceNote}
            onAnalyze={handleAnalyze}
            loadingStage={loadingStage}
            errorMsg={errorMsg}
            setErrorMsg={setErrorMsg}
          />
        )}
      </main>

      {/* Modals */}
      {modalType && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/50 backdrop-blur-sm p-3"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalType(null);
          }}
        >
          <div className="w-full max-w-md bg-cream rounded-3xl border border-sage-mid shadow-soft overflow-hidden">
            <div className="px-4 py-3.5 bg-white border-b border-sage-mid flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-forest">
                {modalType === 'share' && 'Podijeli aplikaciju'}
                {modalType === 'install' && 'Instaliraj na mobitel'}
              </h2>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="w-8 h-8 rounded-full bg-sage text-forest flex items-center justify-center"
                aria-label="Zatvori"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-sm">
              {modalType === 'share' && (
                <>
                  <p className="text-xs text-muted leading-relaxed">
                    Aplikaciju možete podijeliti s obitelji i prijateljima jednim linkom — ne moraju ništa tražiti u trgovini aplikacija.
                  </p>
                  <div className="rounded-2xl bg-white border border-sage-mid px-3 py-2.5 text-xs font-mono text-ink break-all">
                    {window.location.href}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleNativeShare()}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest text-cream text-xs font-semibold py-3 px-3"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Pošalji (WhatsApp...)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-sage-mid text-ink text-xs font-semibold py-3 px-3"
                    >
                      {copied ? <Check className="w-4 h-4 text-forest" /> : <Copy className="w-4 h-4 text-forest" />}
                      <span>{copied ? 'Kopirano!' : 'Kopiraj link'}</span>
                    </button>
                  </div>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-2xl bg-sage/70 border border-sage-mid px-3.5 py-2.5 text-xs font-semibold text-forest hover:bg-sage"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Github className="w-4 h-4" />
                      <span>Izvorni kod i upute na GitHubu</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              )}

              {modalType === 'install' && (
                <>
                  <p className="text-xs text-muted leading-relaxed">
                    Dodajte <strong className="text-forest">Planty</strong> na početni ekran mobitela kako bi se otvarao kao prava aplikacija.
                  </p>
                  <div className="rounded-2xl bg-white border border-sage-mid p-3 space-y-2 text-xs">
                    <div className="font-bold text-forest flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4" />
                      <span>Android (Chrome)</span>
                    </div>
                    <ol className="list-decimal pl-4 space-y-1 text-ink/90">
                      <li>Dodirnite tri točkice (⋮) u gornjem desnom kutu.</li>
                      <li>Odaberite <strong>„Dodaj na početni zaslon“</strong> ili <strong>„Instaliraj aplikaciju“</strong>.</li>
                      <li>Potvrdite — ikona će se pojaviti uz ostale aplikacije.</li>
                    </ol>
                  </div>
                  <div className="rounded-2xl bg-white border border-sage-mid p-3 space-y-2 text-xs">
                    <div className="font-bold text-forest flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4" />
                      <span>iPhone (Safari)</span>
                    </div>
                    <ol className="list-decimal pl-4 space-y-1 text-ink/90">
                      <li>Dodirnite ikonu <strong>Podijeli</strong> (kvadratić sa strelicom gore).</li>
                      <li>Pomaknite prema dolje i dodirnite <strong>„Dodaj na početni zaslon“</strong>.</li>
                      <li>Dodirnite <strong>Dodaj</strong> u gornjem kutu.</li>
                    </ol>
                  </div>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>Pogledaj upute i kod na GitHubu</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <HistoryDrawer
        open={historyOpen}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onSelect={(item) => {
          setResult(item);
          setHistoryOpen(false);
        }}
        onClear={handleClearHistory}
      />

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-ink text-cream text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}
