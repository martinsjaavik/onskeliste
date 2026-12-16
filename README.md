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

### Bilde-autohenting (valgfri bonus)

Når du limer inn en produktlenke, prøver appen å hente bilde automatisk (og:image). Det krever en liten edge function:

```bash
npx supabase login
npx supabase link --project-ref DITT-PROSJEKT-REF   # finnes i Project Settings → General
npx supabase functions deploy fetch-image --no-verify-jwt
```

Funksjonen ([supabase/functions/fetch-image](supabase/functions/fetch-image/index.ts)) henter siden server-side og plukker ut `og:image`/`twitter:image`/første `<img>`. Uten den fungerer appen som før — du legger inn bilde-URL eller laster opp manuelt.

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

- **Innlogging uten passord:** velg navnet ditt på forsiden (lagres i nettleseren). Du kan kun legge til/redigere/fjerne på **egen** liste, men lese alles.
- **«Merk som kjøpt» på andres ting** — overstreket og falmet, men statusen er **skjult for eieren** av ønsket (overraskelsen bevares). Hvilke knapper du ser styres av hvem du er logget inn som.
- Legg til / rediger / fjern ønsker (tittel, lenke, pris, beskrivelse, bilde-URL eller opplasting)
- Fjerning krever bekreftelse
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
    Login.tsx         # velg navn (passordløs innlogging)
    ItemForm.tsx      # legg til / rediger (modal)
    ItemCard.tsx      # kort med kjøp/rediger/slett (rollestyrt)
supabase/schema.sql   # tabell + RLS policies
```
