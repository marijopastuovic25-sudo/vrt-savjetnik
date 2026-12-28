export const SPACE_OPTIONS = [
  { id: 'auto', label: 'Prepoznaj sam' },
  { id: 'yard', label: 'Dvorište' },
  { id: 'balcony', label: 'Balkon / terasa' },
  { id: 'indoor', label: 'Unutarnji prostor' },
];

export const CLIMATE_OPTIONS = [
  { id: 'unknown', label: 'Nisam siguran', short: 'Nisam siguran', hint: 'Pitaj me nakon pregleda' },
  { id: 'continental', label: 'Kontinentalna', short: 'Kontinentalna', hint: 'Hladnije zime, topla ljeta' },
  { id: 'mediterranean', label: 'Primorska / topla', short: 'Primorska', hint: 'Blage zime, vruća ljeta' },
  { id: 'cold_mountain', label: 'Hladna / planinska', short: 'Hladna', hint: 'Jak mraz i duže zime' },
  { id: 'dry_sunny', label: 'Suha i sunčana', short: 'Suha', hint: 'Puno sunca, malo kiše' },
  { id: 'humid_shady', label: 'Vlažna / sjenovita', short: 'Vlažna / sjena', hint: 'Više vlage i manje sunca' },
  { id: 'indoor', label: 'Sobna (unutra)', short: 'Sobna', hint: 'Ujednačena temperatura' },
];

export const QUICK_GOAL_CHIPS = [
  'Što manje održavanja',
  'Više privatnosti uz ogradu',
  'Sigurno za djecu i pse',
  'Mirisi i cvijeće uz stazu',
  'Želim jednu voćku i travnjak',
  'Sobne biljke koje trpe manje svjetla',
];

function svgToDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const YARD_BEFORE_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c9e0ee"/>
      <stop offset="100%" stop-color="#edf5f7"/>
    </linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c8b89b"/>
      <stop offset="100%" stop-color="#b4a07e"/>
    </linearGradient>
  </defs>
  <rect width="800" height="270" fill="url(#sky)"/>
  <circle cx="670" cy="86" r="42" fill="#fff4d1" opacity="0.9"/>
  <rect y="268" width="800" height="272" fill="url(#ground)"/>
  <!-- Bare soil patches -->
  <ellipse cx="220" cy="360" rx="140" ry="38" fill="#a89270" opacity="0.6"/>
  <ellipse cx="620" cy="400" rx="135" ry="44" fill="#a89270" opacity="0.5"/>
  <!-- Wooden fence left -->
  <g fill="#9e7f63" stroke="#7c6047" stroke-width="2">
    <rect x="0" y="185" width="380" height="14"/>
    <rect x="0" y="235" width="380" height="14"/>
    <rect x="18" y="160" width="26" height="135"/>
    <rect x="58" y="160" width="26" height="135"/>
    <rect x="98" y="160" width="26" height="135"/>
    <rect x="138" y="160" width="26" height="135"/>
    <rect x="178" y="160" width="26" height="135"/>
    <rect x="218" y="160" width="26" height="135"/>
    <rect x="258" y="160" width="26" height="135"/>
    <rect x="298" y="160" width="26" height="135"/>
    <rect x="338" y="160" width="26" height="135"/>
  </g>
  <!-- House right -->
  <polygon points="410,150 585,68 785,150" fill="#a96045"/>
  <rect x="425" y="148" width="355" height="190" fill="#efe9dc" stroke="#d5cbb7" stroke-width="2"/>
  <rect x="425" y="316" width="355" height="24" fill="#bfb7a6"/>
  <rect x="470" y="200" width="68" height="68" rx="4" fill="#89afc2" stroke="#faf7f0" stroke-width="5"/>
  <rect x="580" y="218" width="66" height="120" rx="3" fill="#7c5640" stroke="#faf7f0" stroke-width="4"/>
  <rect x="682" y="200" width="64" height="68" rx="4" fill="#89afc2" stroke="#faf7f0" stroke-width="5"/>
  <!-- Stone path -->
  <polygon points="565,338 660,338 470,540 315,540" fill="#d3cec3" stroke="#b6b0a2" stroke-width="2"/>
  <g fill="#c2bcb0" opacity="0.8">
    <rect x="530" y="358" width="90" height="16" rx="4"/>
    <rect x="490" y="395" width="98" height="20" rx="5"/>
    <rect x="435" y="440" width="112" height="24" rx="5"/>
    <rect x="365" y="492" width="128" height="28" rx="6"/>
  </g>
  <rect x="20" y="18" width="154" height="32" rx="16" fill="rgba(31,43,36,0.72)"/>
  <text x="97" y="39" font-family="sans-serif" font-size="13" font-weight="700" fill="#f7f6f1" text-anchor="middle">PRIMJER DVORIŠTA</text>
</svg>
`);

const YARD_AFTER_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
  <defs>
    <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c0dce9"/>
      <stop offset="100%" stop-color="#ebf6f2"/>
    </linearGradient>
    <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6fa361"/>
      <stop offset="100%" stop-color="#4e8246"/>
    </linearGradient>
  </defs>
  <rect width="800" height="270" fill="url(#sky2)"/>
  <circle cx="670" cy="86" r="42" fill="#fff4d1" opacity="0.92"/>
  <rect y="268" width="800" height="272" fill="url(#lawn)"/>
  <!-- Subtle lawn stripes -->
  <polygon points="0,330 800,310 800,360 0,390" fill="#7cb06c" opacity="0.28"/>
  <polygon points="0,430 800,405 800,455 0,485" fill="#7cb06c" opacity="0.25"/>
  <!-- Wooden fence left -->
  <g fill="#9e7f63" stroke="#7c6047" stroke-width="2">
    <rect x="0" y="185" width="380" height="14"/>
    <rect x="0" y="235" width="380" height="14"/>
    <rect x="18" y="160" width="26" height="135"/>
    <rect x="58" y="160" width="26" height="135"/>
    <rect x="98" y="160" width="26" height="135"/>
    <rect x="138" y="160" width="26" height="135"/>
    <rect x="178" y="160" width="26" height="135"/>
    <rect x="218" y="160" width="26" height="135"/>
    <rect x="258" y="160" width="26" height="135"/>
    <rect x="298" y="160" width="26" height="135"/>
    <rect x="338" y="160" width="26" height="135"/>
  </g>
  <!-- Climbing plants along fence -->
  <g>
    <circle cx="54" cy="215" r="38" fill="#2e6b3f"/>
    <circle cx="96" cy="182" r="40" fill="#3b7e4c"/>
    <circle cx="144" cy="204" r="44" fill="#285f37"/>
    <circle cx="195" cy="178" r="36" fill="#468e54"/>
    <circle cx="242" cy="206" r="42" fill="#2e6b3f"/>
    <circle cx="294" cy="185" r="38" fill="#3b7e4c"/>
    <circle cx="342" cy="218" r="34" fill="#2d683d"/>
    <!-- White/pink blossoms on climbers -->
    <circle cx="88" cy="175" r="7" fill="#fff7e8"/>
    <circle cx="138" cy="196" r="6" fill="#f2b8b5"/>
    <circle cx="196" cy="172" r="7" fill="#fff7e8"/>
    <circle cx="250" cy="198" r="6" fill="#f2b8b5"/>
    <circle cx="300" cy="180" r="7" fill="#fff7e8"/>
  </g>
  <!-- Fruit tree in open space left-foreground -->
  <rect x="136" y="318" width="22" height="106" rx="8" fill="#6e4b32"/>
  <ellipse cx="147" cy="296" rx="76" ry="56" fill="#357242"/>
  <ellipse cx="122" cy="276" rx="44" ry="34" fill="#4c9152"/>
  <ellipse cx="176" cy="288" rx="42" ry="32" fill="#2c6137"/>
  <circle cx="116" cy="304" r="7" fill="#d45d42"/>
  <circle cx="158" cy="286" r="7" fill="#d45d42"/>
  <circle cx="182" cy="308" r="6" fill="#d45d42"/>
  <circle cx="136" cy="264" r="6" fill="#d45d42"/>
  <!-- House right -->
  <polygon points="410,150 585,68 785,150" fill="#a96045"/>
  <rect x="425" y="148" width="355" height="190" fill="#efe9dc" stroke="#d5cbb7" stroke-width="2"/>
  <rect x="425" y="316" width="355" height="24" fill="#bfb7a6"/>
  <rect x="470" y="200" width="68" height="68" rx="4" fill="#89afc2" stroke="#faf7f0" stroke-width="5"/>
  <rect x="580" y="218" width="66" height="120" rx="3" fill="#7c5640" stroke="#faf7f0" stroke-width="4"/>
  <rect x="682" y="200" width="64" height="68" rx="4" fill="#89afc2" stroke="#faf7f0" stroke-width="5"/>
  <!-- Low shrubs next to house (NO giant tree!) -->
  <g>
    <ellipse cx="468" cy="330" rx="34" ry="22" fill="#417a4d"/>
    <ellipse cx="516" cy="334" rx="28" ry="18" fill="#5b8e5e"/>
    <ellipse cx="696" cy="330" rx="36" ry="22" fill="#417a4d"/>
    <ellipse cx="746" cy="334" rx="30" ry="19" fill="#528459"/>
    <circle cx="462" cy="322" r="5" fill="#9b7fd1"/>
    <circle cx="478" cy="318" r="5" fill="#9b7fd1"/>
    <circle cx="514" cy="324" r="5" fill="#f3d26b"/>
    <circle cx="694" cy="322" r="5" fill="#9b7fd1"/>
    <circle cx="712" cy="319" r="5" fill="#f3d26b"/>
    <circle cx="746" cy="324" r="5" fill="#9b7fd1"/>
  </g>
  <!-- Stone path -->
  <polygon points="565,338 660,338 470,540 315,540" fill="#d8d3c8" stroke="#b6b0a2" stroke-width="2"/>
  <g fill="#c6c0b4" opacity="0.85">
    <rect x="530" y="358" width="90" height="16" rx="4"/>
    <rect x="490" y="395" width="98" height="20" rx="5"/>
    <rect x="435" y="440" width="112" height="24" rx="5"/>
    <rect x="365" y="492" width="128" height="28" rx="6"/>
  </g>
  <!-- Low flowers edging path -->
  <g>
    <ellipse cx="514" cy="378" rx="24" ry="12" fill="#4d8553"/>
    <ellipse cx="470" cy="422" rx="28" ry="14" fill="#558d58"/>
    <ellipse cx="408" cy="472" rx="32" ry="16" fill="#4d8553"/>
    <circle cx="506" cy="374" r="5" fill="#9f81d4"/>
    <circle cx="520" cy="372" r="4" fill="#f6c768"/>
    <circle cx="464" cy="416" r="5" fill="#9f81d4"/>
    <circle cx="480" cy="418" r="4" fill="#e97e61"/>
    <circle cx="402" cy="466" r="6" fill="#f6c768"/>
    <circle cx="418" cy="468" r="5" fill="#9f81d4"/>

    <ellipse cx="642" cy="382" rx="26" ry="13" fill="#4d8553"/>
    <ellipse cx="602" cy="432" rx="30" ry="15" fill="#558d58"/>
    <ellipse cx="552" cy="488" rx="34" ry="17" fill="#4d8553"/>
    <circle cx="634" cy="377" r="5" fill="#e97e61"/>
    <circle cx="648" cy="376" r="5" fill="#f6c768"/>
    <circle cx="596" cy="426" r="5" fill="#9f81d4"/>
    <circle cx="614" cy="428" r="5" fill="#e97e61"/>
    <circle cx="546" cy="482" r="6" fill="#9f81d4"/>
    <circle cx="564" cy="484" r="5" fill="#f6c768"/>
  </g>
  <rect x="20" y="18" width="146" height="32" rx="16" fill="rgba(28,77,50,0.88)"/>
  <text x="93" y="39" font-family="sans-serif" font-size="13" font-weight="700" fill="#f7f6f1" text-anchor="middle">PRIJEDLOG UREĐENJA</text>
</svg>
`);

const INDOOR_BEFORE_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
  <rect width="800" height="370" fill="#f1ece2"/>
  <rect y="370" width="800" height="170" fill="#c9ae8b"/>
  <!-- Wall corner -->
  <line x1="210" y1="0" x2="210" y2="370" stroke="#dfd7c8" stroke-width="4"/>
  <!-- Floorboards -->
  <line x1="0" y1="420" x2="800" y2="420" stroke="#b69873" stroke-width="2"/>
  <line x1="0" y1="480" x2="800" y2="480" stroke="#b69873" stroke-width="2"/>
  <!-- Large sunny window -->
  <rect x="330" y="62" width="330" height="215" rx="6" fill="#d8edf5" stroke="#ffffff" stroke-width="12"/>
  <line x1="495" y1="62" x2="495" y2="277" stroke="#ffffff" stroke-width="8"/>
  <rect x="315" y="275" width="360" height="16" rx="3" fill="#e5dfd3"/>
  <!-- Sunbeam -->
  <polygon points="340,291 650,291 740,540 240,540" fill="#fff7d9" opacity="0.28"/>
  <!-- Sofa -->
  <rect x="255" y="325" width="295" height="90" rx="14" fill="#d2cdc4"/>
  <rect x="242" y="365" width="320" height="55" rx="10" fill="#bdb6ab"/>
  <rect x="265" y="420" width="12" height="22" fill="#6f5843"/>
  <rect x="530" y="420" width="12" height="22" fill="#6f5843"/>
  <!-- Side table -->
  <rect x="580" y="368" width="90" height="10" rx="3" fill="#8b6b4d"/>
  <rect x="595" y="378" width="8" height="48" fill="#6f5843"/>
  <rect x="647" y="378" width="8" height="48" fill="#6f5843"/>
  <rect x="20" y="18" width="128" height="32" rx="16" fill="rgba(31,43,36,0.72)"/>
  <text x="84" y="39" font-family="sans-serif" font-size="13" font-weight="700" fill="#f7f6f1" text-anchor="middle">PRIMJER SOBE</text>
</svg>
`);

const INDOOR_AFTER_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
  <rect width="800" height="370" fill="#f1ece2"/>
  <rect y="370" width="800" height="170" fill="#c9ae8b"/>
  <line x1="210" y1="0" x2="210" y2="370" stroke="#dfd7c8" stroke-width="4"/>
  <line x1="0" y1="420" x2="800" y2="420" stroke="#b69873" stroke-width="2"/>
  <line x1="0" y1="480" x2="800" y2="480" stroke="#b69873" stroke-width="2"/>
  <!-- Large sunny window -->
  <rect x="330" y="62" width="330" height="215" rx="6" fill="#d8edf5" stroke="#ffffff" stroke-width="12"/>
  <line x1="495" y1="62" x2="495" y2="277" stroke="#ffffff" stroke-width="8"/>
  <rect x="315" y="275" width="360" height="16" rx="3" fill="#e5dfd3"/>
  <polygon points="340,291 650,291 740,540 240,540" fill="#fff7d9" opacity="0.28"/>
  <!-- Small cacti on sunny windowsill -->
  <g>
    <rect x="366" y="247" width="34" height="28" rx="4" fill="#c66b3d"/>
    <ellipse cx="383" cy="233" rx="10" ry="18" fill="#4f8953"/>
    <rect x="418" y="250" width="32" height="25" rx="4" fill="#d8a17a"/>
    <circle cx="434" cy="240" r="12" fill="#5e965d"/>
    <rect x="570" y="246" width="36" height="29" rx="4" fill="#c66b3d"/>
    <path d="M588 246c-8-14-16-18-24-22 10 0 18 4 24 14 6-10 14-14 24-14-8 4-16 8-24 22z" fill="#4d8452"/>
  </g>
  <!-- Tall indoor ficus in bright corner -->
  <g>
    <polygon points="102,380 176,380 166,442 112,442" fill="#c66b3d"/>
    <rect x="135" y="270" width="9" height="112" fill="#725036"/>
    <ellipse cx="138" cy="222" rx="54" ry="48" fill="#2c673b"/>
    <ellipse cx="108" cy="252" rx="36" ry="26" fill="#3a7a47"/>
    <ellipse cx="168" cy="244" rx="34" ry="24" fill="#4a8e53"/>
    <ellipse cx="138" cy="188" rx="34" ry="26" fill="#3f854b"/>
  </g>
  <!-- Sofa -->
  <rect x="255" y="325" width="295" height="90" rx="14" fill="#d2cdc4"/>
  <rect x="242" y="365" width="320" height="55" rx="10" fill="#bdb6ab"/>
  <rect x="265" y="420" width="12" height="22" fill="#6f5843"/>
  <rect x="530" y="420" width="12" height="22" fill="#6f5843"/>
  <!-- Side table + Fern -->
  <rect x="580" y="368" width="90" height="10" rx="3" fill="#8b6b4d"/>
  <rect x="595" y="378" width="8" height="48" fill="#6f5843"/>
  <rect x="647" y="378" width="8" height="48" fill="#6f5843"/>
  <polygon points="602,326 648,326 640,368 610,368" fill="#e9f0ea" stroke="#c8d6ca" stroke-width="2"/>
  <g fill="#3a7f4a">
    <path d="M625 328c-22-18-38-20-52-14 14 8 28 18 52 14z"/>
    <path d="M625 328c22-18 38-20 52-14-14 8-28 18-52 14z"/>
    <path d="M625 326c-14-26-26-38-36-46 12 10 22 24 36 46z"/>
    <path d="M625 326c14-26 26-38 36-46-12 10-22 24-36 46z"/>
    <path d="M625 324c-6-30-6-48-2-60 6 14 6 34 2 60z"/>
  </g>
  <rect x="20" y="18" width="146" height="32" rx="16" fill="rgba(28,77,50,0.88)"/>
  <text x="93" y="39" font-family="sans-serif" font-size="13" font-weight="700" fill="#f7f6f1" text-anchor="middle">PRIJEDLOG UREĐENJA</text>
</svg>
`);

export const DEMO_SCENES = {
  yard: {
    id: 'yard',
    label: 'Primjer dvorišta',
    spaceHint: 'yard',
    climate: 'continental',
    beforeUrl: YARD_BEFORE_SVG,
    afterUrl: YARD_AFTER_SVG,
  },
  indoor: {
    id: 'indoor',
    label: 'Primjer sobe',
    spaceHint: 'indoor',
    climate: 'indoor',
    beforeUrl: INDOOR_BEFORE_SVG,
    afterUrl: INDOOR_AFTER_SVG,
  },
};

export function generateDemoPlan({
  spaceHint = 'auto',
  climate = 'unknown',
  voiceNote = '',
  demoSceneId = null,
}) {
  const note = (voiceNote || '').toLowerCase();
  const isIndoor =
    demoSceneId === 'indoor' ||
    spaceHint === 'indoor' ||
    climate === 'indoor' ||
    /soba|unutra|dnevni|hodnik|stan|ured|fikus|kaktus/.test(note);

  const isBalcony = !isIndoor && (spaceHint === 'balcony' || /balkon|terasa/.test(note));

  const isCold =
    climate === 'cold_mountain' || /hladn|snijeg|mraz|lika|gorsk|planin/.test(note);
  const isMed =
    !isCold && (climate === 'mediterranean' || /more|primor|dalmac|istr|maslin|blaga zima/.test(note));
  const isDry =
    climate === 'dry_sunny' || /suh|puno sunca|malo kiš|vruć/.test(note);
  const isHumid =
    climate === 'humid_shady' || /vlaž|močvar|sjena|hladovin|malo sunca/.test(note);

  const wantsPetsOrKids = /djec|djet|pas|mačk|ljubim/.test(note);

  if (isIndoor) {
    return {
      spaceType: 'unutarnji',
      spaceSummary:
        'Prepoznat je svijetli unutarnji prostor s prozorom, kutom za višu biljku i slobodnim mjestima za manje tegle.',
      detectedFeatures: ['prozor sa svjetlom', 'kut sobe', 'stolić ili polica'],
      climateDetected: 'Sobna temperatura kroz cijelu godinu (unutarnji prostor)',
      climateQuestion: '',
      designSummary:
        'Prostor ćemo osvježiti s jednom višom sobnom biljkom u kutu, bujnom paprati u polusjeni i malim biljkama koje vole sunce na prozorskoj dasci.',
      zones: [
        {
          zoneName: 'Svijetli kut sobe',
          xPercent: 18,
          yPercent: 48,
          strategy: 'U kut ide viša, uspravna sobna biljka koja ne zauzima puno poda, a vizualno podiže cijelu sobu.',
          plants: [
            {
              name: 'Sobni fikus',
              why: 'Lijepo popunjava prazan kut i daje prirodnu zelenu visinu prostoru.',
              water: 'Umjereno',
              sun: 'Svijetlo bez jakog sunca',
              height: '120–180 cm',
              tip: 'Zalijte tek kad se gornji sloj zemlje osuši i povremeno obrišite prašinu s listova.',
            },
            {
              name: 'Zamija',
              why: 'Gotovo neuništiva sobna biljka za početnike koja voli mir i rjeđe zalijevanje.',
              water: 'Malo',
              sun: 'Polusjena ili svjetlo',
              height: '60–90 cm',
              tip: 'Bolje podnosi manjak vode nego previše zalijevanja.',
            },
          ],
        },
        {
          zoneName: 'Prozorska daska',
          xPercent: 52,
          yPercent: 42,
          strategy: 'Uz sam prozor, gdje ima najviše direktnog sunca, stavljamo male biljke kojima takva toplina odgovara.',
          plants: [
            {
              name: 'Mali sobni kaktusići i čuvarkuće',
              why: 'Obožavaju sunčano mjesto uz staklo i trebaju minimalno vode.',
              water: 'Malo',
              sun: 'Puno sunca',
              height: '10–25 cm',
              tip: 'Tegla mora imati rupicu na dnu da višak vode može izaći.',
            },
            {
              name: 'Zeleni ljiljan (pauk biljka)',
              why: 'Niska, vesela biljka koja lijepo visi s ruba daske ili police.',
              water: 'Umjereno',
              sun: 'Svijetlo / polusjena',
              height: '20–35 cm',
              tip: wantsPetsOrKids
                ? 'Odličan izbor jer je sigurna i za djecu i za kućne ljubimce.'
                : 'Lako se razmnožava iz malih izdanaka koje sama pušta.',
            },
          ],
        },
        {
          zoneName: 'Stolić ili polica dalja od prozora',
          xPercent: 78,
          yPercent: 64,
          strategy: 'U mirniji dio sobe bez direktnog sunca idu nježne lisnate biljke koje vole blagu vlagu.',
          plants: [
            {
              name: 'Sobna paprat',
              why: 'Daje mekan, svjež izgled i ne traži jako sunce uz prozor.',
              water: 'Redovito',
              sun: 'Polusjena / sjena',
              height: '30–50 cm',
              tip: 'Zemlja neka bude lagano vlažna, ali ne potopljena u vodi.',
            },
            {
              name: 'Spatifilum (ženska sreća)',
              why: 'Elegantan s bijelim cvijetom i odlično uspijeva na uobičajenom sobnom svjetlu.',
              water: 'Umjereno',
              sun: 'Polusjena',
              height: '35–55 cm',
              tip: 'Kad mu se listovi lagano spuste, to je siguran znak da je vrijeme za zalijevanje.',
            },
          ],
        },
      ],
      avoidInClimate: [
        'Ne sadite vanjska stabla, voćke ni travnjak — nemaju dovoljno svjetla ni mjesta za korijen.',
        'Izbjegavajte kaktuse u tamnim kutevima sobe jer se bez sunca izdužuju i slabe.',
        wantsPetsOrKids
          ? 'Pripazite: neke sobne biljke (npr. difenbahija) su otrovne ako ih djeca ili ljubimci gricnu.'
          : 'Ne stavljajte biljke tik uz vrući radijator ili klima uređaj.',
      ],
      horticultureGuide: [
        {
          step: 1,
          title: 'Odaberite tegle s rupicom na dnu',
          details: 'Na dno svake tegle stavite šaku sitnih kamenčića ili kuglica gline da korijen ne trune u vodi.',
        },
        {
          step: 2,
          title: 'Koristite svježu zemlju za sobno bilje',
          details: 'Za kaktuse dodajte malo pijeska da voda brže prolazi, a za paprat i fikus običnu rahlu zemlju za sobne biljke.',
        },
        {
          step: 3,
          title: 'Rasporedite biljke prema svjetlu',
          details: 'Kaktusići idu najbliže staklu, fikus sa strane uz svjetlo, a paprat na stol ili policu malo dalje od sunca.',
        },
        {
          step: 4,
          title: 'Pravilo prsta za zalijevanje',
          details: 'Prije svakog zalijevanja gurnite prst 2 cm u zemlju. Ako je još vlažna, pričekajte još par dana.',
        },
      ],
    };
  }

  if (isBalcony) {
    const balconyPlants = isCold
      ? {
          edge: {
            name: 'Zimzelene niske tuje i bršljan u žardinjerama',
            why: 'Odlično podnose hladnu zimu i daju zaklon cijelu godinu.',
            water: 'Umjereno',
            sun: 'Sunce / polusjena',
            height: '60–120 cm',
            tip: 'Tegle zimi omotajte kartonom ili vrećom da zemlja ne smrzne.',
          },
          flower: {
            name: 'Maćuhice i vrijesak',
            why: 'Ne boje se mraza i daju boju balkonu i u hladnijim mjesecima.',
            water: 'Umjereno',
            sun: 'Sunce / polusjena',
            height: '15–25 cm',
            tip: 'Redovito uklanjajte ocvale cvjetove za dulje cvjetanje.',
          },
        }
      : isMed || isDry
        ? {
            edge: {
              name: 'Ružmarin i lavanda u većim teglama',
              why: 'Vole sunce, vjetar i sušu, a pritom divno mirišu.',
              water: 'Malo',
              sun: 'Puno sunca',
              height: '40–70 cm',
              tip: 'Zalijte obilno tek kad se zemlja dobro osuši.',
            },
            flower: {
              name: 'Pelargonije (đirani) i prkos',
              why: 'Podnose ljetnu žegu na balkonu i bogato cvatu cijelo ljeto.',
              water: 'Umjereno',
              sun: 'Puno sunca',
              height: '25–40 cm',
              tip: 'Uklanjajte suhe cvjetove jednom tjedno.',
            },
          }
        : {
            edge: {
              name: 'Ljetni jorgovan (patuljasti) ili lovor',
              why: 'Stvaraju ugodan zeleni zid za privatnost na balkonu.',
              water: 'Umjereno',
              sun: 'Sunce / polusjena',
              height: '70–130 cm',
              tip: 'Odaberite dublju teglu s dobrom odvodnjom vode.',
            },
            flower: {
              name: 'Vodenike i begonia (ili lavanda na sunčanom dijelu)',
              why: 'Kompaktne biljke za rub ograde koje ne zauzimaju pod.',
              water: 'Redovito',
              sun: 'Polusjena',
              height: '20–35 cm',
              tip: 'Po ljeti zalijevajte ujutro ili navečer kad nije jako sunce.',
            },
          };

    return {
      spaceType: 'balkon',
      spaceSummary:
        'Uočeni su ograda balkona, ograničena podna površina i prostor za žardinjere uz rub.',
      detectedFeatures: ['balkonska ograda', 'tegla/žardinjera', 'zid kuće'],
      climateDetected: isCold
        ? 'Hladnija klima s zimskim mrazovima'
        : isMed
          ? 'Primorska / topla klima'
          : isDry
            ? 'Suho i sunčano mjesto'
            : isHumid
              ? 'Vlažnije i sjenovitije mjesto'
              : 'Umjerena kontinentalna klima',
      climateQuestion:
        climate === 'unknown'
          ? 'Jeste li na hladnijem području sa snijegom ili na toplom i sunčanom mjestu uz more?'
          : '',
      designSummary:
        'Pod balkona ostat će slobodan za sjedenje, dok ćemo zelenilo podići uz ogradu i u viseće ili rubne žardinjere.',
      zones: [
        {
          zoneName: 'Uz rub i ogradu',
          xPercent: 28,
          yPercent: 45,
          strategy: 'Na ogradi i u kutovima idu uske, ali više biljke za privatnost bez gubitka mjesta.',
          plants: [balconyPlants.edge],
        },
        {
          zoneName: 'Žardinjere s cvijećem',
          xPercent: 64,
          yPercent: 56,
          strategy: 'Niske cvatuće biljke unose boju i miris, a ne smetaju prolazu ni stolu.',
          plants: [balconyPlants.flower],
        },
      ],
      avoidInClimate: isCold
        ? ['Ne ostavljajte vani osjetljive mediteranske biljke poput limuna, naranče ili kaktusa.', 'Izbjegavajte plitke keramičke tegle koje zimi lako pucaju od mraza.']
        : ['Ne stavljajte prevelike tegle koje zatvaraju prolaz na balkonu.', 'Izbjegavajte biljke koje traže hladovinu ako je balkon cijeli dan na jakom suncu.'],
      horticultureGuide: [
        {
          step: 1,
          title: 'Provjerite nosivost i podmetače',
          details: 'Koristite laganije plastične ili kompozitne tegle s podmetačima da voda ne curi susjedima.',
        },
        {
          step: 2,
          title: 'Drenaža na dno',
          details: 'Stavite 3–4 cm šljunka ili glinenih kuglica prije nego uspete zemlju.',
        },
        {
          step: 3,
          title: 'Sadnja u slojevima',
          details: 'Više biljke idu u kutove, a niže cvijeće i začini u žardinjere na ogradi.',
        },
        {
          step: 4,
          title: 'Pametno zalijevanje',
          details: 'Na balkonu se zemlja brže suši nego u vrtu pa ljeti provjerite vlagu svaka 1–2 dana.',
        },
      ],
    };
  }

  // Outdoor yard / garden
  const fencePlants = isCold
    ? [
        {
          name: 'Bršljan (puzavica)',
          why: 'Otporan na snijeg i jake zime, lijepo zazeleni ogradu tijekom cijele godine.',
          water: 'Umjereno',
          sun: 'Polusjena / sjena',
          height: 'Penjačica 2–4 m',
          tip: 'Samo ga jednom do dvaput godišnje podrežite škarama da ostane uredan.',
        },
        {
          name: 'Ukrasna lozica (petolisna)',
          why: 'Odlično podnosi hladnoću i u jesen oboji ogradu u crvene tonove.',
          water: 'Umjereno',
          sun: 'Sunce / polusjena',
          height: 'Penjačica 3+ m',
          tip: 'Prve godine je povremeno usmjerite uz ogradu dok se sama ne uhvati.',
        },
      ]
    : isMed || isDry
      ? [
          {
            name: 'Zvjezdani jasmin (penjačica)',
            why: 'Voli sunce i toplinu, brzo prekriva ogradu i predivno miriše.',
            water: 'Malo',
            sun: 'Puno sunca',
            height: 'Penjačica 2–4 m',
            tip: 'Posadite ga 30 cm od ograde i lagano povežite prve grane.',
          },
          {
            name: 'Ruža penjačica',
            why: 'Daje raskošne cvjetove uz ogradu i voli puno svjetla.',
            water: 'Umjereno',
            sun: 'Puno sunca',
            height: 'Penjačica 2–3 m',
            tip: 'Redovito režite uvele cvjetove kako bi stalno tjerala nove.',
          },
        ]
      : [
          {
            name: 'Orlovi nokti (mirisna penjačica)',
            why: 'Brzo raste uz ogradu, ne traži puno brige i privlači pčele i leptire.',
            water: 'Umjereno',
            sun: 'Sunce / polusjena',
            height: 'Penjačica 2–4 m',
            tip: 'Osigurajte joj lagani oslonac ili rešetku na ogradi.',
          },
          {
            name: 'Klematsis ili bršljan',
            why: 'Penju se okomito i daju privatnost bez oduzimanja širine dvorišta.',
            water: 'Umjereno',
            sun: 'Polusjena',
            height: 'Penjačica 2–3 m',
            tip: 'Držite korijen u blagoj sjeni tako da pred njega stavite niži grm.',
          },
        ];

  const housePlants = isCold
    ? [
        {
          name: 'Niska hortenzija',
          why: 'Otporna na zimu, ostaje nisko uz zid i dugo cvate bez opasnosti za temelje.',
          water: 'Redovito',
          sun: 'Polusjena',
          height: '80–120 cm',
          tip: 'Sadite je barem 70 cm od zida kuće da zrak slobodno kruži.',
        },
        {
          name: 'Šimšir ili niski bor (patuljasti)',
          why: 'Zimzelen je i uredan cijele godine, ne raste prevelik.',
          water: 'Umjereno',
          sun: 'Sunce / polusjena',
          height: '50–80 cm',
          tip: 'Blagim šišanjem jednom godišnje držat ćete lijep zaobljen oblik.',
        },
      ]
    : isMed || isDry
      ? [
          {
            name: 'Lavanda (grm)',
            why: 'Ostaje nisko uz kuću, odbija komarce i voli sušu.',
            water: 'Malo',
            sun: 'Puno sunca',
            height: '45–60 cm',
            tip: 'Nakon cvatnje skratite gornju trećinu grančica da ostane gusta.',
          },
          {
            name: 'Ružmarin (niski)',
            why: 'Otporan na vrućinu, mirisan i koristan u kuhinji.',
            water: 'Malo',
            sun: 'Puno sunca',
            height: '50–80 cm',
            tip: 'Nemojte ga prečesto zalijevati — ne voli mokru zemlju oko korijena.',
          },
        ]
      : [
          {
            name: 'Spireja (niski cvatući grm)',
            why: 'Lijepo ublažava rub kuće, a korijen joj nije jak ni opasan za temelje.',
            water: 'Umjereno',
            sun: 'Sunce / polusjena',
            height: '60–90 cm',
            tip: 'Idealna za rub uz fasadu na udaljenosti oko 70 cm.',
          },
          {
            name: 'Hosta (za sjenovitiju stranu)',
            why: 'Bogato zeleno lišće za dio uz kuću koji nema puno sunca.',
            water: 'Umjereno',
            sun: 'Polusjena / sjena',
            height: '35–55 cm',
            tip: 'Na jesen joj listovi nestanu, ali na proljeće sama ponovo nikne.',
          },
        ];

  const pathPlants = isHumid
    ? [
        {
          name: 'Niska paprat i zvončići',
          why: 'Vole vlažnije tlo i ne smetaju prolazu uz stazu.',
          water: 'Redovito',
          sun: 'Polusjena / sjena',
          height: '20–40 cm',
          tip: 'Sadite ih 25 cm od ruba staze kako ne bi prelazili preko kamenja.',
        },
        {
          name: 'Šumska jagoda (rubnjak)',
          why: 'Niska, pokriva tlo uz stazu i veseli i odrasle i djecu.',
          water: 'Umjereno',
          sun: 'Polusjena',
          height: '15–20 cm',
          tip: 'Uredno popunjava praznine uz rub staze.',
        },
      ]
    : isDry || isMed
      ? [
          {
            name: 'Smilje ili niska lavanda',
            why: 'Mirisni niski rubnjak koji voli sunce i gotovo ne traži zalijevanje.',
            water: 'Malo',
            sun: 'Puno sunca',
            height: '25–40 cm',
            tip: 'Kad ih okrznete u prolazu, lijepo zamirišu.',
          },
          {
            name: 'Majčina dušica (niska)',
            why: 'Raste nisko poput tepiha uz stazu i odlično trpi sušu.',
            water: 'Malo',
            sun: 'Puno sunca',
            height: '10–15 cm',
            tip: 'Odlična za popunjavanje rubova uz kamen ili beton.',
          },
        ]
      : [
          {
            name: 'Kadulja ili lavanda',
            why: 'Nisko mirisno bilje koje ne zaklanja pogled ni hodanje po stazi.',
            water: 'Malo',
            sun: 'Sunce',
            height: '30–45 cm',
            tip: 'Ostavite oko 25 cm razmaka od samog kamena staze.',
          },
          {
            name: 'Neven ili kadifica',
            why: 'Veselo cvijeće jednostavnog održavanja koje cvate mjesecima.',
            water: 'Umjereno',
            sun: 'Sunce / polusjena',
            height: '20–35 cm',
            tip: 'Idealno za brzi učinak već prve sezone.',
          },
        ];

  const openAreaPlants = isCold
    ? [
        {
          name: 'Otporna trava za travnjak',
          why: 'Najpraktičniji pokrivač za veliku površinu i igru.',
          water: 'Umjereno',
          sun: 'Sunce / polusjena',
          height: '5–8 cm (košnja)',
          tip: 'Posijte na proljeće ili ranu jesen kad nema jakih mrazeva.',
        },
        {
          name: 'Jabuka ili šljiva (voćka)',
          why: 'Odlično podnose hladnije zime, daju hlad i domaće plodove.',
          water: 'Umjereno',
          sun: 'Sunce',
          height: '3–4 m (poluvisoko)',
          tip: 'Posadite je barem 4 metra dalje od kuće i ograde.',
        },
      ]
    : isMed
      ? [
          {
            name: 'Sušniji travnjak ili djetelina',
            why: 'Zelenilo koje troši manje vode ljeti.',
            water: 'Malo do umjereno',
            sun: 'Sunce',
            height: '5–10 cm',
            tip: 'Ne kosite prenisko usred ljeta da zemlja ostane vlažnija.',
          },
          {
            name: 'Maslina ili smokva (voćka)',
            why: 'U toploj primorskoj klimi ove voćke uspijevaju izvrsno.',
            water: 'Malo',
            sun: 'Puno sunca',
            height: '3–4 m',
            tip: 'Držite je na otvorenom dijelu, dalje od temelja kuće.',
          },
        ]
      : [
          {
            name: 'Mješavina trave za dvorište',
            why: 'Ugodna za hodanje, igru i uredan izgled velike površine.',
            water: 'Umjereno',
            sun: 'Sunce / polusjena',
            height: '5–8 cm',
            tip: 'U prvim tjednima poslije sjetve držite tlo lagano vlažnim.',
          },
          {
            name: 'Trešnja (patuljasta) ili jabuka',
            why: 'Daje prirodni hlad i domaće voće bez da preraste dvorište.',
            water: 'Umjereno',
            sun: 'Sunce',
            height: '3–4 m',
            tip: 'Uvijek sadite najmanje 4 metra od zidova kuće.',
          },
        ];

  const climateLabel = isCold
    ? 'Hladnija / planinska klima (s jakim mrazom)'
    : isMed
      ? 'Primorska / topla klima'
      : isDry
        ? 'Suha i jako sunčana klima'
        : isHumid
          ? 'Vlažna / sjenovita mikroklima'
          : 'Umjerena kontinentalna klima';

  const avoidList = isCold
    ? [
        'Nikako ne sadite vani kaktuse, masline, limune ni naranče — smrznut će se prve zime.',
        'Ne sadite veliko drvo tik uz kuću da korijen i grane ne oštete fasadu i temelje.',
        'Izbjegavajte visoko grmlje odmah uz stazu da ne zatvara prolaz.',
      ]
    : isHumid
      ? [
        'Izbjegavajte kaktuse, smilje i druge biljke koje vole samo sušu — u vlazi će istrunuti.',
        'Ne sadite veliko drvo tik uz kuću jer zadržava vlagu na fasadi.',
        'Uz stazu nemojte stavljati biljke koje vole previše bujati po podu.',
      ]
      : isDry
        ? [
            'Ne sadite paprati ni biljke koje traže stalnu vlagu na jakom suncu — brzo će požutjeti.',
            'Veliko drvo nikako ne ide uz zid kuće.',
            'Za travnjak birajte otporniju smjesu koja podnosi vruće ljeto bez stalnog zalijevanja.',
          ]
        : [
            'Ne sadite veliko drvo odmah uz kuću — držite barem 4 metra razmaka.',
            'Nemojte stavljati osjetljive tropske biljke ni citruse (naranče, limune) direktno u zemlju vani.',
            'Ne pretjerujte s gustoćom sadnje uz stazu da ostane dovoljno mjesta za hodanje.',
          ];

  return {
    spaceType: 'vanjski',
    spaceSummary:
      'Na prostoru se prepoznaju ograda, kuća sa zidom, staza za prolaz i šira otvorena površina za zelenilo.',
    detectedFeatures: ['ograda', 'kuća / zid', 'staza', 'otvorena površina'],
    climateDetected: climateLabel,
    climateQuestion:
      climate === 'unknown'
        ? 'Je li kod vas klima hladnija sa snijegom, suha i sunčana, vlažna ili primorska? Odaberite iznad pa ćemo prilagoditi biljke.'
        : '',
    designSummary:
      'Uz ogradu dižemo zelenilo u visinu, uz kuću držimo niske i sigurne grmove, stazu obrubljujemo niskim cvijećem, a na širokom dijelu postavljamo travnjak s jednom voćkom.',
    zones: [
      {
        zoneName: 'Uz ogradu',
        xPercent: 22,
        yPercent: 36,
        strategy: 'Uz ogradu idu više biljke penjačice/puzavice koje rastu okomito i daju privatnost.',
        plants: fencePlants,
      },
      {
        zoneName: 'Otvorena površina',
        xPercent: 18,
        yPercent: 60,
        strategy: 'Širi prostor je idealan za travnjak i jednu voćku na sigurnoj udaljenosti od kuće.',
        plants: openAreaPlants,
      },
      {
        zoneName: 'Uz kuću',
        xPercent: 76,
        yPercent: 54,
        strategy: 'Odmah uz zid idu isključivo niži grmovi i cvijeće — nikada veliko drvo blizu temelja.',
        plants: housePlants,
      },
      {
        zoneName: 'Uz stazu',
        xPercent: 56,
        yPercent: 76,
        strategy: 'Nisko cvijeće i mirisni rubnjaci ukrašavaju prolaz bez smetanja dok hodate.',
        plants: pathPlants,
      },
    ],
    avoidInClimate: avoidList,
    horticultureGuide: [
      {
        step: 1,
        title: 'Očistite teren i označite zone',
        details: 'Uklonite korov i kamenje te konopcem ili štapovima označite gdje ide staza, gredica uz kuću i mjesto za voćku.',
      },
      {
        step: 2,
        title: 'Prvo posadite najveće — ogradu i voćku',
        details: 'Iskopajte rupu duplo širu od lonca voćke, najmanje 4 metra od kuće. Penjačice sadite oko 30 cm od ograde.',
      },
      {
        step: 3,
        title: 'Zatim grmove uz kuću i cvijeće uz stazu',
        details: 'Grmove odmaknite 60–70 cm od fasade, a niske biljke 25 cm od ruba staze kako biste ih lako održavali.',
      },
      {
        step: 4,
        title: 'Pripremite travnjak i zaštitite zemlju',
        details: 'Poravnajte otvorenu površinu, posijte travu ili postavite travni tepih. Oko novih biljaka stavite koru ili slamu (malč) da čuva vlagu.',
      },
      {
        step: 5,
        title: 'Zalijevanje prvih mjesec dana',
        details: 'Mlade biljke zalijevajte ujutro ili predvečer svaka 2–3 dana (po suši češće), direktno uz korijen, ne po lišću.',
      },
    ],
  };
}
