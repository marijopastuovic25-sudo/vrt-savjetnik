import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.use(express.json({ limit: '25mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const SPACE_LABELS = {
  auto: 'Prepoznaj sam iz slike/videa',
  yard: 'Dvorište / okućnica (vanjski prostor)',
  balcony: 'Balkon ili terasa (vanjski prostor)',
  indoor: 'Unutarnji prostor (soba, hodnik, ured)',
};

const CLIMATE_LABELS = {
  unknown: 'Nije odabrano — prepoznaj koliko možeš i pitaj korisnika za potvrdu',
  continental: 'Kontinentalna (hladnije zime, topla ljeta)',
  mediterranean: 'Mediteranska / priobalna (blage zime, vruća i suha ljeta)',
  cold_mountain: 'Hladna / planinska (duge zime, mraz, snijeg)',
  humid_shady: 'Vlažna / sjenovita (česta vlaga, manje sunca)',
  dry_sunny: 'Suha / jako sunčana (malo kiše, puno sunca)',
  indoor: 'Unutarnji prostor (sobna temperatura kroz cijelu godinu)',
};

function friendlyGeminiError(status, rawMessage = '') {
  const lower = String(rawMessage || '').toLowerCase();
  if (status === 400 && (lower.includes('api key') || lower.includes('api_key'))) {
    return 'API ključ nije ispravan. Provjerite jeste li kopirali cijeli ključ iz Google AI Studija.';
  }
  if (status === 401 || status === 403) {
    return 'API ključ nema dopuštenje ili je nevažeći. Provjerite ključ na svom uređaju.';
  }
  if (status === 429 || lower.includes('quota') || lower.includes('resource_exhausted')) {
    return 'Dosegnut je trenutni besplatni limit na vašem API ključu. Pričekajte minutu ili koristite Demo način.';
  }
  return 'Trenutno nije moguće dobiti odgovor od AI servisa. Pokušajte ponovo ili prebacite na Demo način.';
}

async function callGeminiModel({ model, apiKey, payload }) {
  const url = `${GEMINI_BASE}/${model}:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

function buildAnalysisPrompt({ spaceHint, climate, voiceNote, sourceType }) {
  const spaceLabel = SPACE_LABELS[spaceHint] || SPACE_LABELS.auto;
  const climateLabel = CLIMATE_LABELS[climate] || CLIMATE_LABELS.unknown;
  const userGoal = voiceNote?.trim()
    ? `"${voiceNote.trim()}"`
    : 'Nije upisano — predloži praktično i lijepo uređenje koje se lako održava.';

  return `
Ti si prijateljski i iskusan savjetnik za uređenje dvorišta, balkona i unutarnjih prostora.
Pišeš ISKLJUČIVO na jednostavnom, toplom hrvatskom jeziku razumljivom potpunim laicima.
Nemoj koristiti komplicirane latinske nazive biljaka ni težak botanički žargon (samo domaći, svima poznati nazivi biljaka i kratke rečenice).

Ulaz korisnika:
- Izvor: ${sourceType === 'video' ? 'Izdvojeni kadrovi iz kratkog videa prostora' : 'Fotografije prostora'}
- Korisnikov odabir vrste prostora: ${spaceLabel}
- Korisnikov odabir klime: ${climateLabel}
- Glasovna/tekstualna želja korisnika: ${userGoal}

STROGA PRAVILA KONTEKSTA I KLIME (moraš ih poštovati bez iznimke):
1. Ako na slici vidiš OGRADU: uz ogradu predloži više biljke, penjačice ili puzavice koje rastu okomito.
2. Ako na slici vidiš KUĆU / ZID / TEMELJE: odmah uz kuću NIKAD ne sadi veliko drvo — samo niže grmove ili cvijeće koje neće oštetiti fasadu ni temelje.
3. Ako na slici vidiš STAZU: uz stazu idu niske biljke, cvijeće ili mirisni niski rubnjaci koji ne smetaju prolazu.
4. Ako je VELIKA otvorena površina vani: predloži travnjak ili jednu odgovarajuću voćku na sigurnoj udaljenosti od kuće.
5. Ako je UNUTARNJI prostor (soba, hodnik, dnevni boravak, ured): NIKAD ne predlaži travnjak, voćke ni vanjska stabla — samo sobne biljke (npr. fikus, paprat, svekrvin jezik, zamija, kaktusići uz sunčan prozor, spatifilum).
6. Ako je klima HLADNA / PLANINSKA ili kontinentalna s mrazom: NIKAD ne predlaži vani kaktuse, masline, naranče, limune ni druge osjetljive mediteranske/tropske biljke.
7. Ako je prostor VLAŽAN / SJENOVIT: nemoj predlagati biljke koje vole samo sušu i jako sunce.
8. Ako je prostor SUH / JAKO SUNČAN: predloži biljke koje dobro podnose sušu i malo zalijevanja.
9. Ako klima nije odabrana ili nije jasna iz slike, postavi korisniku kratko pitanje u polju "climateQuestion" (npr. je li klima kod vas hladnija, suha, primorska ili vlažna?).

Vrati ISKLJUČIVO valjani JSON objekt bez markdown oznaka, točno ove strukture:
{
  "spaceType": "vanjski" | "balkon" | "unutarnji",
  "spaceSummary": "1–2 kratke rečenice što se vidi na slici",
  "detectedFeatures": ["ograda", "kuća", "staza", "velika površina", ...],
  "climateDetected": "kratki opis klime koju si uzeo u obzir",
  "climateQuestion": "kratko pitanje za korisnika o klimi ako nije 100% jasna, inače prazan string",
  "designSummary": "2 kratke rečenice u kojem smjeru urediti prostor",
  "zones": [
    {
      "zoneName": "npr. Uz ogradu",
      "xPercent": 22,
      "yPercent": 38,
      "strategy": "1 kratka rečenica zašto baš ovakav tip biljaka na ovo mjesto",
      "plants": [
        {
          "name": "Domaće ime biljke",
          "why": "Kratko objašnjenje zašto tu dobro uspijeva",
          "water": "Malo / Umjereno / Redovito",
          "sun": "Sunce / Polusjena / Sjena",
          "height": "npr. 30–50 cm ili penjačica",
          "tip": "1 jednostavan savjet za sadnju ili njegu"
        }
      ]
    }
  ],
  "avoidInClimate": ["3–4 kratke stavke što u ovom prostoru ili klimi NE saditi i zašto"],
  "horticultureGuide": [
    {
      "step": 1,
      "title": "Kratki naslov koraka",
      "details": "1–2 jednostavne, laičke rečenice kako to napraviti"
    }
  ],
  "imageEditPrompt": "Detailed English instruction to realistically add the recommended plants into the exact same photo while keeping existing house, walls, fence, paths, lighting, and camera angle unchanged."
}

Ograničenja za čitljivost:
- 2 do 4 zone (xPercent i yPercent između 15 i 85, raspoređene po glavnim dijelovima slike).
- Po 2 do 3 biljke u svakoj zoni.
- 4 do 6 jasnih koraka u horticultureGuide.
`.trim();
}

function safeParseJson(text) {
  if (!text) return null;
  const cleaned = String(text)
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Neispravan JSON format odgovora.');
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/analyze', async (req, res) => {
  const apiKey = (req.get('x-gemini-api-key') || '').trim();
  if (!apiKey) {
    return res.status(400).json({
      error: 'Nije unesen osobni API ključ. Koristite Demo način ili unesite svoj ključ u postavkama.',
    });
  }

  const { images, sourceType, spaceHint, climate, voiceNote } = req.body || {};
  if (!Array.isArray(images) || images.length === 0) {
    return res.status(400).json({
      error: 'Molimo prvo dodajte barem jednu sliku ili kratki video prostora.',
    });
  }

  const safeImages = images.slice(0, 3).filter((img) => img && img.data && img.mimeType);
  if (safeImages.length === 0) {
    return res.status(400).json({
      error: 'Slike nisu ispravno učitane. Pokušajte ih ponovno dodati.',
    });
  }

  const parts = [
    { text: buildAnalysisPrompt({ spaceHint, climate, voiceNote, sourceType }) },
    ...safeImages.map((img) => ({
      inlineData: {
        mimeType: img.mimeType,
        data: img.data,
      },
    })),
  ];

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.4,
    },
  };

  try {
    let result = await callGeminiModel({ model: 'gemini-2.5-flash', apiKey, payload });
    if (result.response.status === 404) {
      result = await callGeminiModel({ model: 'gemini-2.0-flash', apiKey, payload });
    }

    if (!result.response.ok) {
      const msg = result.data?.error?.message || '';
      return res.status(result.response.status >= 400 && result.response.status < 500 ? result.response.status : 502).json({
        error: friendlyGeminiError(result.response.status, msg),
      });
    }

    const text = result.data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('')
      .trim();

    const plan = safeParseJson(text);
    if (!plan || !Array.isArray(plan.zones)) {
      return res.status(502).json({
        error: 'AI odgovor nije bio u očekivanom obliku. Pokušajte ponovno.',
      });
    }

    return res.json({ plan, mode: 'live' });
  } catch {
    return res.status(502).json({
      error: 'Došlo je do greške pri obradi slike. Provjerite internetsku vezu i pokušajte ponovo.',
    });
  }
});

app.post('/api/visualize', async (req, res) => {
  const apiKey = (req.get('x-gemini-api-key') || '').trim();
  if (!apiKey) {
    return res.json({
      unavailable: true,
      reason: 'Za generiranje nove slike potreban je vaš osobni API ključ. Prikazujemo interaktivni plan zona na vašoj slici.',
    });
  }

  const { image, prompt, designSummary } = req.body || {};
  if (!image?.data || !image?.mimeType) {
    return res.json({
      unavailable: true,
      reason: 'Nedostaje polazna fotografija za vizualizaciju.',
    });
  }

  const editInstruction = [
    'Edit this exact photograph to show a realistic, tasteful horticultural makeover.',
    'Keep the existing house, walls, roof, fence, path, windows, furniture, lighting, and camera perspective unchanged.',
    prompt || designSummary || 'Add context-appropriate plants neatly along existing borders and corners.',
    'Photorealistic, natural daylight, realistic plant proportions and shadows. No text labels, no watermarks.',
  ].join(' ');

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: editInstruction },
          {
            inlineData: {
              mimeType: image.mimeType,
              data: image.data,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['IMAGE', 'TEXT'],
    },
  };

  try {
    let result = await callGeminiModel({ model: 'gemini-2.5-flash-image', apiKey, payload });
    if (result.response.status === 404) {
      result = await callGeminiModel({
        model: 'gemini-2.0-flash-preview-image-generation',
        apiKey,
        payload,
      });
    }

    if (!result.response.ok) {
      const msg = result.data?.error?.message || '';
      return res.json({
        unavailable: true,
        reason: friendlyGeminiError(result.response.status, msg),
      });
    }

    const parts = result.data?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((p) => p.inlineData?.data);
    if (!imagePart) {
      return res.json({
        unavailable: true,
        reason: 'Vaš ključ trenutno nije vratio uređenu sliku. Prikazujemo interaktivni plan s oznakama zona na vašoj fotografiji.',
      });
    }

    const outMime = imagePart.inlineData.mimeType || 'image/png';
    return res.json({
      imageDataUrl: `data:${outMime};base64,${imagePart.inlineData.data}`,
    });
  } catch {
    return res.json({
      unavailable: true,
      reason: 'Generiranje slike trenutno nije dostupno. Prikazujemo plan sadnje izravno na vašoj slici.',
    });
  }
});

const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Vrt Savjetnik server running at http://localhost:${PORT}`);
});
