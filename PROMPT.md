# Prompt: Familieønskeliste

Bruk denne prompten i en ny Claude Code-sesjon (eller et annet AI-verktøy) for å bygge appen.

---

## Prompten

Bygg en ønskeliste-app (nettside) for familien vår. Dette er en felles liste der vi legger inn ting vi ønsker oss, sånn at alle kan se hva de andre vil ha til bursdager, jul og andre anledninger.

### Personer

Appen må kunne filtrere/skifte mellom disse syv personene, hver med sin egen fane eller side:

- Martin
- Marie
- Henrik
- Kjell Arne
- Kjersti
- Heidi
- Ida

Hver person skal ha en **unik fargekombinasjon** (f.eks. egen aksentfarge, gradient eller fargetema) som gjør det tydelig og hyggelig hvem man ser på. Velg farger som fungerer godt sammen og ser gjennomtenkte ut, ikke tilfeldige.

### Seksjoner

Under hver persons fane skal det være tre faste seksjoner:

1. **Alltid fint å få** — forbruksvarer og småting man alltid kan bruker (f.eks. kaffe, godteri, såpe, gavekort).
2. **Ønsker seg** — spesifikke ting personen ønsker seg.
3. **Sparer til** — dyrere ting personen sparer til.

### Items

Hvert element i en seksjon skal kunne ha:

- **Tittel** (påkrevd)
- **URL** til produktet (valgfri)
- **Pris** (valgfri — man vet det ikke alltid)
- **Kort beskrivelse** (valgfri)
- **Bilde** (valgfri — enten bilde-URL eller opplasting)

Det skal være **enkelt å legge til og fjerne elementer**, både på mobil og desktop. Fjerning bør ha en liten bekreftelse så man ikke sletter ved et uhell.

### Data og lagring

- Dataene må lagres sentralt slik at alle i familien ser den samme listen fra enhver enhet. Bruk **Supabase** (gratisnivå) med en enkel tabell for items — prosjektet skal fungere med en gratis konto.
- Supabase-nøkler som er trygge å ha i frontend (anon key + Row Level Security slått på, tabellen kan være offentlig les/skriv for denne bruken).
- Oppsettet av Supabase-prosjektet dokumenteres i README (hvordan man lager tabellen), så det er lett å gjenskape.

### Design og teknologi

- Nettsiden skal være **pen og gjennomarbeidet** — bruk gjerne moderne design med kort/grid-layout, myke skygger, gode mellomrom og fint typografi. Ikke kjedelig standard-UI. Bruk gjerne designverktøy/plugins (f.eks. shadcn/ui, Tailwind CSS, eller lignende) for å få et profesjonelt uttrykk.
- **Mobilvennlig** — dette brukes mest på telefon.
- Norsk språk i grensesnittet.
- Stack: enkel, statisk frontend (React + Vite + TypeScript eller noe tilsvarende greit). Ingen tung serverkode.
- Mulighet til å "krysse av" / markere et ønske som kjøpt er et pluss (slik at andre ser det er tatt), men ikke påkrevd i første versjon.

### Publisering

- Appen skal hostes gratis på internett. Bruk **Cloudflare Pages**, **Netlify** eller **Vercel** (alle støtter private GitHub-repoer og har gratisnivå) — velg den som er enklest.
- URL-en skal inneholde «ønskeliste» på en eller annen måte, f.eks. `onskeliste.pages.dev`, `onskeliste.netlify.app` eller `onskeliste.vercel.app`.
- Sett opp automatisk deploy fra `main`-branchen i repoet.
- Dokumenter i README hvordan man kobler repoet til hosting-leverandøren, steg for steg.

### Kvalitet

- Ryddig kode og mappestruktur.
- README med kjøre-instruksjoner lokalt (`npm install`, `npm run dev`) og hvordan man setter opp Supabase + hosting.
- Test at alt fungerer: legge til, redigere, fjerne og filtrere mellom personer.
