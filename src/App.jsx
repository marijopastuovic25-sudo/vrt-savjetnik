import React, { useEffect, useState } from 'react';
import {
  X,
  Copy,
  Check,
  Share2,
  Download,
  Github,
  KeyRound,
  ShieldCheck,
  Smartphone,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import TopBar, { GITHUB_REPO_URL } from './components/TopBar.jsx';
import CameraEntry from './components/CameraEntry.jsx';
import ResultsView from './components/ResultsView.jsx';
import HistoryDrawer from './components/HistoryDrawer.jsx';
import { DEMO_SCENES, generateDemoPlan } from './data/demoEngine.js';
import { createThumbnail } from './utils/media.js';

const KEY_STORAGE = 'vrt_savjetnik_gemini_key';
const HISTORY_STORAGE = 'vrt_savjetnik_history_v1';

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
  const [mediaMode, setMediaMode] = useState('photo');
  const [photos, setPhotos] = useState([]);
  const [videoData, setVideoData] = useState(null);
  const [activeDemoScene, setActiveDemoScene] = useState(null);
  const [spaceHint, setSpaceHint] = useState('auto');
  const [climate, setClimate] = useState('unknown');
  const [voiceNote, setVoiceNote] = useState('');

  const [loadingStage, setLoadingStage] = useState('');
  const [generatingImage, setGeneratingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);

  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem(KEY_STORAGE) || '';
    } catch {
      return '';
    }
  });
  const [keyDraft, setKeyDraft] = useState(apiKey);

  const [history, setHistory] = useState(loadHistory);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [modalType, setModalType] = useState(null); // 'share' | 'install' | 'settings'
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);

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
    const thumb = entry.beforeUrl?.startsWith('data:image/svg')
      ? entry.beforeUrl
      : await createThumbnail(entry.beforeUrl);
    const savedItem = {
      id: entry.id,
      createdAt: entry.createdAt,
      mode: entry.mode,
      sourceType: entry.sourceType,
      plan: entry.plan,
      beforeUrl: entry.beforeUrl?.startsWith('data:image/svg') ? entry.beforeUrl : thumb,
      afterUrl: entry.afterUrl?.startsWith('data:image/svg') ? entry.afterUrl : null,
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
      setErrorMsg('Prvo snimite ili dodajte fotografiju/video prostora — ili kliknite "Demo dvorište" / "Demo soba" za brzu probu.');
      return;
    }

    const createdAt = new Date().toLocaleString('hr-HR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    // If no personal API key OR user chose a demo scene -> run 100% free local demo
    if (!apiKey.trim() || activeDemoScene) {
      setLoadingStage('Pripremam prijedlog uređenja...');
      await new Promise((r) => setTimeout(r, 450));

      const demoKey = activeDemoScene || (spaceHint === 'indoor' || climate === 'indoor' ? 'indoor' : 'yard');
      const demoScene = DEMO_SCENES[demoKey];
      const plan = generateDemoPlan({
        spaceHint,
        climate,
        voiceNote,
        demoSceneId: activeDemoScene,
      });

      const beforeUrl = uploadedImages[0]?.dataUrl || demoScene.beforeUrl;
      const afterUrl = activeDemoScene ? demoScene.afterUrl : null;
      const imageNotice = activeDemoScene
        ? 'Ovo je ilustrirani demo prikaz prije i poslije. Povucite liniju na slici ili dodirnite brojeve zona.'
        : 'U besplatnom Demo načinu prikazujemo interaktivne oznake zona izravno na vašoj fotografiji. Ako želite AI crtanje biljaka na vašoj slici, unesite svoj besplatni ključ u gornjoj traci.';

      const entry = {
        id: `${Date.now()}`,
        createdAt,
        mode: 'demo',
        sourceType,
        plan,
        beforeUrl,
        afterUrl,
        imageNotice,
        sourceImage: uploadedImages[0] || null,
      };
      setResult(entry);
      await persistHistory(entry);
      setLoadingStage('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Live analysis using ONLY the visitor's own Gemini API key
    try {
      setLoadingStage('Analiziram vaš prostor...');
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Gemini-Api-Key': apiKey.trim(),
        },
        body: JSON.stringify({
          images: uploadedImages.map(({ mimeType, data }) => ({ mimeType, data })),
          sourceType,
          spaceHint,
          climate,
          voiceNote,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || 'Nije uspjela analiza. Provjerite ključ ili prebacite na Demo način.');
        setLoadingStage('');
        return;
      }

      const plan = data.plan;
      const firstImage = uploadedImages[0];
      let afterUrl = null;
      let imageNotice = '';

      setLoadingStage('Pripremam vizualizaciju prostora...');
      const visRes = await fetch('/api/visualize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Gemini-Api-Key': apiKey.trim(),
        },
        body: JSON.stringify({
          image: { mimeType: firstImage.mimeType, data: firstImage.data },
          prompt: plan.imageEditPrompt,
          designSummary: plan.designSummary,
        }),
      });
      const visData = await visRes.json().catch(() => ({}));
      if (visData.imageDataUrl) {
        afterUrl = visData.imageDataUrl;
      } else {
        imageNotice =
          visData.reason ||
          'Prikazujemo interaktivni plan zona izravno na vašoj slici.';
      }

      const entry = {
        id: `${Date.now()}`,
        createdAt,
        mode: 'live',
        sourceType,
        plan,
        beforeUrl: firstImage.dataUrl,
        afterUrl,
        imageNotice,
        sourceImage: firstImage,
      };
      setResult(entry);
      await persistHistory(entry);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMsg('Greška u vezi s poslužiteljem. Pokušajte ponovno ili privremeno maknite ključ za Demo način.');
    } finally {
      setLoadingStage('');
    }
  };

  const handleGenerateImageAgain = async () => {
    if (!result?.sourceImage || !apiKey.trim()) return;
    setGeneratingImage(true);
    try {
      const visRes = await fetch('/api/visualize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Gemini-Api-Key': apiKey.trim(),
        },
        body: JSON.stringify({
          image: {
            mimeType: result.sourceImage.mimeType,
            data: result.sourceImage.data,
          },
          prompt: result.plan.imageEditPrompt,
          designSummary: result.plan.designSummary,
        }),
      });
      const visData = await visRes.json().catch(() => ({}));
      if (visData.imageDataUrl) {
        setResult((prev) => ({
          ...prev,
          afterUrl: visData.imageDataUrl,
          imageNotice: 'Generirana je nova vizualizacija prostora.',
        }));
      } else {
        showToast(visData.reason || 'Generiranje slike trenutno nije dostupno.');
      }
    } catch {
      showToast('Nije moguće generirati sliku. Provjerite vezu.');
    } finally {
      setGeneratingImage(false);
    }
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
      title: 'Vrt Savjetnik',
      text:
        customText ||
        'Pogledaj besplatnu mobilnu aplikaciju za uređenje dvorišta i unutarnjeg prostora:',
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

  const handleSaveKey = () => {
    const clean = keyDraft.trim();
    setApiKey(clean);
    try {
      if (clean) localStorage.setItem(KEY_STORAGE, clean);
      else localStorage.removeItem(KEY_STORAGE);
    } catch {}
    setModalType(null);
    showToast(clean ? 'Osobni ključ je spremljen samo na ovom uređaju.' : 'Uključen je besplatni Demo način.');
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
    <div className="min-h-[100dvh] flex flex-col bg-cream">
      <TopBar
        onOpenShare={() => setModalType('share')}
        onOpenInstall={handleTriggerInstall}
        onOpenSettings={() => {
          setKeyDraft(apiKey);
          setModalType('settings');
        }}
        onOpenHistory={() => setHistoryOpen(true)}
        historyCount={history.length}
        hasApiKey={Boolean(apiKey.trim())}
        canInstallPrompt={Boolean(installPrompt)}
      />

      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-10 safe-bottom">
        {result ? (
          <ResultsView
            result={result}
            onBack={() => setResult(null)}
            onGenerateImage={handleGenerateImageAgain}
            generatingImage={generatingImage}
            hasApiKey={Boolean(apiKey.trim())}
            onOpenSettings={() => {
              setKeyDraft(apiKey);
              setModalType('settings');
            }}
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
            hasApiKey={Boolean(apiKey.trim())}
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
                {modalType === 'settings' && 'Besplatni način i osobni ključ'}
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
                    Dodajte <strong className="text-forest">Vrt Savjetnik</strong> na početni ekran mobitela kako bi se otvarao kao prava aplikacija.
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

              {modalType === 'settings' && (
                <>
                  <div className="rounded-2xl bg-sage/75 border border-forest/20 p-3 text-xs text-forest space-y-1.5 leading-relaxed">
                    <div className="flex items-center gap-1.5 font-bold">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>0 € troška i 0 utjecaja na tuđe kvote</span>
                    </div>
                    <p>
                      Aplikacija nema ugrađen ključ vlasnika. Svaki korisnik može koristiti besplatni <strong>Demo način</strong> ili po želji unijeti <strong>svoj</strong> besplatni Gemini API ključ. Ključ se čuva isključivo u memoriji ovog mobitela i nikad se ne sprema na poslužitelj.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Osobni Gemini API ključ (neobavezno)
                    </label>
                    <input
                      type="password"
                      value={keyDraft}
                      onChange={(e) => setKeyDraft(e.target.value)}
                      placeholder="Zalijepite svoj ključ (ostavite prazno za Demo)"
                      className="w-full rounded-xl border border-sage-mid bg-white px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                    />
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-forest hover:underline"
                    >
                      <span>Preuzmi svoj besplatni ključ na Google AI Studiju</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleSaveKey}
                      className="flex-1 rounded-xl bg-forest text-cream text-xs font-semibold py-3 px-4 inline-flex items-center justify-center gap-1.5"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Spremi odabir</span>
                    </button>
                    {apiKey && (
                      <button
                        type="button"
                        onClick={() => {
                          setKeyDraft('');
                          setApiKey('');
                          try {
                            localStorage.removeItem(KEY_STORAGE);
                          } catch {}
                          setModalType(null);
                          showToast('Ključ je obrisan. Aktivan je Demo način.');
                        }}
                        className="rounded-xl bg-terracotta-soft text-terracotta-dark text-xs font-semibold py-3 px-3 inline-flex items-center gap-1"
                        aria-label="Obriši ključ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Obriši</span>
                      </button>
                    )}
                  </div>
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
