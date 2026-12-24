# Julspelet – tolv julspel för hela familjen

Tolv svenska julspel i webbläsaren för barn från 7 år och vuxna. Allt sparas automatiskt och flera kan spela tillsammans i samma lag på olika skärmar.

| # | Spel | Typ | Samspel |
|---|------|-----|---------|
| 1 | Tomtens verkstad | Escape room, 3 rum | Laget delar rum, ryggsäck och ledtrådar |
| 2 | Jakten på julstjärnan | Välj-din-väg-äventyr | Gemensam berättelse |
| 3 | Julkalendern | 24 gåtor, öppnas dag för dag | Visar vem som löste varje lucka |
| 4 | Nissarnas skattjakt | 5 chiffer och en karta | Vuxen anger var en riktig skatt är gömd |
| 5 | Pepparkakslabyrinten | Logik, 5 banor | Lagrekord för färst drag |
| 6 | Luciatågets hemlighet | Detektivspel | Delad detektivbok |
| 7 | Snöbollsfabriken | Programmering för barn, 6 nivåer | Lagets kortaste program visas |
| 8 | Julklappsrimmen | Ordlek | Skriv rim, gissa och gilla varandras |
| 9 | Tomtebyns mysterium | Escape room, 5 rum, två roller | En ser ledtråden, en ser låset |
| 10 | Julquizet | Live-quiz, 12 frågor | En värd, alla svarar på sin telefon, barn- och vuxenfrågor |
| 11 | Lyktfärden | Frågespel, 128 kort med 256 frågor | 2–6 spelare eller grupper vid samma skärm |
| 12 | Lund till Kebnekaise | Enhörningsäventyr, 8 banor | Lagrekord per bana och svårighetsgrad |

## Så fungerar tekniken

- **Statiska sidor:** en HTML-fil per spel i `games/<spel>/`, med gemensam kod i `shared/` (`core.js`, `escape.js`, `story.js`, `style.css`).
- **Lag:** alla som skriver samma lagnamn hamnar i samma lag. Lagnamnet blir en kod, till exempel ”Familjen Jul” → `familjen-jul`.
- **Autosparning:** varje ändring sparas direkt i webbläsaren (localStorage) och skickas till servern. Utan nätverk fortsätter spelet, och allt synkas när nätet är tillbaka.
- **Synk:** `netlify/functions/state.mjs` lagrar ett JSON-dokument per lag och spel i **Netlify Blobs**. Ändringar slås ihop nyckel för nyckel med villkorliga skrivningar (etag), så två spelare kan agera samtidigt utan att skriva över varandra. Spelen hämtar uppdateringar var 3:e sekund, quizet varje sekund.
- **Du behöver inga andra konton** än Netlify.

## Publicera på Netlify

> Obs! Att dra och släppa en mapp i Netlify Drop publicerar **inte** funktioner. Använd Git eller Netlify CLI, annars sparas spelen bara lokalt i varje webbläsare.

### Alternativ A: via Git (rekommenderas)

1. Lägg mappen i ett nytt repo på GitHub, GitLab eller Bitbucket.
2. I Netlify: **Add new site → Import an existing project** och välj repot.
3. Inställningar: *Build command* lämnas tomt, *Publish directory* är `.` (läses också från `netlify.toml`).
4. Klicka på **Deploy**. Netlify installerar `@netlify/blobs` från `package.json` och bygger funktionen automatiskt.

### Alternativ B: Netlify CLI

```bash
npm install            # installerar @netlify/blobs
npm install -g netlify-cli
netlify login
netlify init           # skapa eller koppla en sajt
netlify deploy --prod
```

### Testa lokalt

```bash
npm install
netlify dev            # startar sidan och /api/state med lokala Blobs på http://localhost:8888
```

Öppnar du `index.html` direkt i webbläsaren eller via en vanlig webbserver fungerar spelen ändå. Då visas ”Offline – sparas på enheten” och allt sparas lokalt.

## Kontrollera efter publicering

1. Öppna sajten på två enheter och gå med i samma lag med olika namn.
2. Lös lucka 1 i Julkalendern på den ena. Inom några sekunder ska stjärnan synas på den andra.
3. Statusen uppe till höger ska visa **Sparat i laget**.

## Lägga till eller ändra innehåll

- **Gåtor** i Julkalendern: listan `G` i `games/kalender/index.html` ([fråga, [godkända svar …]]).
- **Quizfrågor:** listan `F` i `games/julquiz/index.html` (rätt svar först, ordningen blandas automatiskt).
- **Frågekort i Lyktfärden:** `games/lyktfarden/kort.js`. Varje kort har `b` (barn) och `v` (vuxen), båda skrivna `[fråga, rätt svar, fel svar, fel svar]`. Lägg nya kort sist i sin kategori och kör `npm test`.
- **Labyrintbanor:** `games/labyrint/levels.js` (`#` vägg, `S` start, `M` mål, `K` nyckel, `D` dörr, `F` räv).
- **Banor i Lund till Kebnekaise:** `games/enhorning/banor.js`. Varje bana är en rad tecken, och listan överst i filen förklarar dem. Låtarna ligger i `LATAR` i `musik.js`. Kör `npm test` efteråt.
- **Nytt spel:** kopiera ett spel med samma motor (escape room → `verkstad`, äventyr → `stjarnan`) och lägg till ett kort i `SPEL`-listan i `index.html`.

Svar jämförs utan hänsyn till stora och små bokstäver, skiljetecken och inledande ”en/ett”.

## Lyktfärden

Ett eget frågespel för hela familjen vid en skärm. Byns julgran har slocknat, och spelarna bär ljuset längs en snöig stig för att tända den.

- **Två nivåer på varje kort:** varje spelare eller grupp väljer Barn (cirka 7–12 år) eller Vuxen före start. Båda frågorna på kortet hör till samma kategori.
- **Turen:** välj ett av två kort. Svara direkt för 2 steg, eller se tre alternativ för 1 steg. Fel svar kostar inget.
- **Stigen:** lägereld ger ett extra steg vid nästa rätta svar, kälkbacken två steg direkt, och stugan hjälper den som ligger sist.
- **Slutet:** när någon når granen spelas omgången klart. Flera kan dela på segern.
- **Kategorier:** Kartan & kompassen, Förr i tiden, Skog & hav, Mat & högtider, Lek & sport, Böcker, konst & musik, Snillen & stjärnor, Jul & vinter. 16 kort i varje.
- **Inga upprepningar:** leken sparas även mellan spelomgångar. Ett kort kommer tillbaka först när alla har använts.

## Lund till Kebnekaise

Ett äventyrsspel för cirka 7–16 år. Norrskenet har tappat sina färger, och enhörningen Silva galopperar genom Sverige för att hämta tillbaka dem.

- **Åtta banor:** Lund, Öland, Småland, Bohuslän, Stockholm, Dalarna, Höga kusten och Kebnekaise. Varje bana har eget landskap, egna hinder och en egen nyskriven låt i folkmusikstil. Musiken växer efter varje norrskensvalv.
- **Tre svårighetsgrader:** Föl (cirka 7–9 år), Äventyr (cirka 10–12) och Mästare (cirka 13–16). De svårare går fortare, har fler hinder och ger färre hjärtan.
- **Styrning:** mellanslag hoppar (två gånger för dubbelhopp, håll in för att sväva), pil höger eller X stöter med hornet, P pausar. På pekskärm hoppar högra halvan och vänstra halvan stöter.
- **Samla:** tre stjärnor per bana och 24 kristaller, som låser upp nya manar till Silva.
- **Sparas:** banor, kristaller och man sparas på enheten. Lagets högsta poäng delas med laget.
- **Grafik och ljud:** allt ritas och spelas direkt i webbläsaren, i skärmens fulla upplösning. Det finns inga bild- eller ljudfiler.

## Tester

```bash
npm test
```

Testet kräver bara Node. Det kontrollerar att varje kort i Lyktfärden har kategori, båda nivåerna, fråga, svar och alternativ, och att ingen fråga förekommer två gånger. Det kontrollerar inte att svaren är sanna, så faktakolla nya frågor.

Testet spelar också igenom varje bana i Lund till Kebnekaise i alla tre svårighetsgrader. Det kontrollerar att banan går att klara utan skada, att alla kristaller går att nå och att takterna i musiken går jämnt ut.

## Integritet och säkerhet

- Det finns ingen inloggning. Den som känner till ett lagnamn kan gå med i laget, så välj ett lagnamn som inte är lätt att gissa (till exempel ”jul-andersson-kalmar-2026”).
- Bara förnamn eller smeknamn och spelframsteg sparas. Skriv inga personuppgifter i rim eller gömställen.
- Servern begränsar storleken (200 kB och 400 nycklar per lag och spel) och tar bara emot lagnamn med bokstäverna a–z, siffror och bindestreck.
- Vill du rensa all data: öppna Blobs i Netlify-panelen för sajten, välj store `julspel` och ta bort nycklarna (de heter `<lag>/<spel>`).

## Filstruktur

```
index.html                 Hubb med alla spel och lagets stjärnor
shared/core.js             Lag, autosparning, synk, hjälpfunktioner
shared/escape.js           Motor för escape rooms (rum, föremål, lås, roller)
shared/story.js            Motor för äventyr och detektivspel
shared/style.css           Gemensam julstil
games/<spel>/index.html    De tolv spelen
games/lyktfarden/kort.js    Frågekorten till Lyktfärden
games/enhorning/           Lund till Kebnekaise: banor.js, motor.js, grafik.js, musik.js
tests/                     Automatisk kontroll av frågekort, banor och musik
netlify/functions/state.mjs  API för delad speldata (Netlify Blobs)
netlify.toml, package.json Netlify-inställningar
```

God jul! 🎄
