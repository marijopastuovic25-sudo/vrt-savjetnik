# Vrt Savjetnik

Mobilna web aplikacija (PWA) za jednostavne prijedloge uređenja dvorišta, balkona i unutarnjeg prostora.

## Kako radi
- **Kamera na prvom ekranu:** snimite 1–3 fotografije ili kratki video (do 10 s), ili odmah isprobajte ugrađene primjere (*Demo dvorište* i *Demo soba*).
- **Kontekst prostora i klime:** prijedlozi poštuju ogradu (penjačice), zid kuće (niži grmovi, nikad veliko drvo), stazu (nisko cvijeće), otvorenu površinu (travnjak ili voćka), unutarnji prostor (samo sobne biljke) i klimu (bez osjetljivih biljaka na hladnoći).
- **Glasovni unos:** u 2–3 rečenice recite kakva je klima i što želite postići.
- **Tri kartice rezultata:** *Vizualizacija* (prije/poslije klizač + oznake zona), *Biljke* (jednostavni domaći nazivi i upozorenja) i *Upute za uređenje* (korak po korak za laike).

## Bez troškova i tuđih kvota
- Aplikacija **nema ugrađen API ključ vlasnika** i ne troši ničije kvote.
- Po defaultu radi u besplatnom **Demo načinu**.
- Svaki korisnik po želji može unijeti **svoj** besplatni Gemini API ključ s [Google AI Studija](https://aistudio.google.com/apikey) — ključ ostaje spremljen isključivo u memoriji njegova uređaja.

## Instalacija na mobitel (PWA)
- **Android (Chrome):** ⋮ → *Dodaj na početni zaslon* / *Instaliraj aplikaciju*
- **iPhone (Safari):** *Podijeli* → *Dodaj na početni zaslon*

## Pokretanje lokalno
```bash
npm install
npm run build
npm start
```
Aplikacija je dostupna na `http://localhost:8080`.
