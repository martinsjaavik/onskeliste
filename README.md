# 🎁 Familieønskeliste

Felles ønskeliste for familien — én fane per person, tre seksjoner: **Alltid fint å få**, **Ønsker seg** og **Sparer til**. Bygget med React + Vite + TypeScript, data i Supabase (gratisnivå), deploy på Cloudflare Pages.

Personer: Martin, Marie, Henrik, Kjell Arne, Kjersti, Heidi og Ida — hver med eget fargetema.

## Kjøre lokalt

```bash
npm install
npm run dev
```

Uten Supabase-konfigurasjon kjører appen i **lokal modus** (data lagres kun i nettleseren, og det vises et gult varsel).

## Sette opp Supabase (5 min)

1. Lag en konto på [supabase.com](https://supabase.com) (gratis) og opprett et nytt prosjekt.
2. Åpne **SQL Editor** i prosjektet og lim inn innholdet i [`supabase/schema.sql`](supabase/schema.sql). Dette lager `items`-tabellen med Row Level Security og åpne policies for anon-nøkkelen (familiebruk uten innlogging).
3. Gå til **Project Settings → API** og kopier **Project URL** og **anon public key**.
4. Lag `.env.local` i repoets rot (bruk [.env.example](.env.example) som mal):

   ```
   VITE_SUPABASE_URL=https://DITT-PROSJEKT.supabase.co
   VITE_SUPABASE_ANON_KEY=din-anon-public-key
   ```

5. Start `npm run dev` på nytt — det gule varslet skal være borte.

Disse to nøklene er trygge å ha i frontend (anon key + RLS). Service role-key skal **aldri** brukes i frontend.

## Deploy på Cloudflare Pages

Cloudflare Pages er anbefalt her: gratis, støtter private GitHub-repoer via GitHub-appen, og gir `onskeliste.pages.dev`-URL rett ut av boksen.

1. Push dette repoet til GitHub (privat repo er greit).
2. Gå til [pages.cloudflare.com](https://pages.cloudflare.com) → **Create a project → Connect to Git**.
3. Velg repoet og autoriser GitHub-appen.
4. Build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variables:** legg inn `VITE_SUPABASE_URL` og `VITE_SUPABASE_ANON_KEY` (samme verdier som i `.env.local`).
5. **Save and Deploy** — første deploy tar et par minutter.
6. Gå til **Custom domains** og endre navnet til f.eks. `onskeliste`, så URL-en blir `https://onskeliste.pages.dev`. Hvis navnet er tatt, prøv `onskeliste-familien` el.l.
7. Videre pushes til `main` deployes automatisk.

> Alternativ: Netlify og Vercel fungerer like greit med samme build-kommando og miljøvariabler.

## Funksjoner

- Legg til / rediger / fjern ønsker (tittel, lenke, pris, beskrivelse, bilde-URL eller opplasting)
- Fjerning krever bekreftelse
- «Merk som kjøpt» — strikethrough + falmet kort, synlig for alle
- Mobilvennlig bottom-sheet-skjema, person-farger gjennom hele UI-et
- Per-person deep link via hash (`#henrik`), listen oppdateres når appen tas frem igjen
- Opplastede bilder skaleres ned til maks 640 px og lagres som data-URL i `image_url`-kolonnen (ingen Storage trengs)

## Mappestruktur

```
index.html            # entry, fonter (Fraunces + Inter)
src/
  main.tsx            # oppstart
  App.tsx             # faner, seksjoner, state
  people.ts           # personer, farger, seksjoner
  supabase.ts         # datalag (Supabase + lokal fallback)
  image.ts            # bildeskalering, prisformatering
  types.ts
  styles.css
  components/
    ItemForm.tsx      # legg til / rediger (modal)
    ItemCard.tsx      # kort med kjøp/rediger/slett
supabase/schema.sql   # tabell + RLS policies
```
