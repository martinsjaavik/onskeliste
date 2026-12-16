# 🎁 Familieønskeliste

Felles ønskeliste for familien — én fane per person, tre seksjoner: **Alltid fint å få**, **Ønsker seg** og **Sparer til**. Bygget med React + Vite + TypeScript, data i Cloudflare D1, deploy på Cloudflare Pages — alt samlet i én gratis Cloudflare-konto.

Personer: Martin, Marie, Henrik, Kjell Arne, Kjersti, Heidi og Ida — hver med eget fargetema.

## Kjøre lokalt

```bash
npm install
npm run dev
```

Uten Supabase-konfigurasjon kjører appen i **lokal modus** (data lagres kun i nettleseren, og det vises et gult varsel).

## Data: Cloudflare D1

Dataene ligger i **Cloudflare D1** (gratis SQLite-database) og API-et kjører som Pages Functions på samme domene som appen — ingen nøkler i frontend, ingen eksterne tjenester.

Databasen `gaveliste` er allerede opprettet og koblet til via [wrangler.toml](wrangler.toml). Trenger du å gjenskape den fra bunnen (ny konto el.):

```bash
npx wrangler login
npx wrangler d1 create gaveliste          # oppdater database_id i wrangler.toml
npx wrangler d1 execute gaveliste --remote --file db/schema.sql -y
npx wrangler pages deploy --project-name gaveliste --branch main
```

### Kjøre lokalt

```bash
npm install
npm run dev
```

Vite proxyer `/api` til produksjons-API-et (se [vite.config.ts](vite.config.ts)) — samme data overalt. Vil du kjøre hele stacken lokalt med egen database:

```bash
npm run build
npx wrangler d1 execute gaveliste --local --file db/schema.sql
npx wrangler pages dev dist --port 8788
```

## Deploy på Cloudflare Pages

Appen kjører live på **https://gaveliste.pages.dev** (Cloudflare Pages, gratis).

### Automatisk deploy fra `main` (GitHub Actions)

Workflowen [.github/workflows/deploy.yml](.github/workflows/deploy.yml) er på plass. Aktiver den med to secrets i repoet (GitHub → Settings → Secrets and variables → Actions):

1. `CLOUDFLARE_API_TOKEN` — lag en token på [dash.cloudflare.com/profile/api-tokens](https://dash.cloudflare.com/profile/api-tokens) med malen **«Cloudflare Pages — Edit»**
2. `CLOUDFLARE_ACCOUNT_ID` — `ac6e845b25a7b8ddb698d4e47e01a3c3`
3. (Valgfri) `VITE_SUPABASE_URL` og `VITE_SUPABASE_ANON_KEY` hvis Supabase er satt opp, så bygget inneholder nøklene

Deretter deployer hver push til `main` automatisk.

### Manuell deploy

```bash
npm run build
npx wrangler pages deploy dist --project-name gaveliste --branch main
```

(krever `npx wrangler login` én gang)

> Appen ligger også på https://martinsjaavik.github.io/onskeliste/ (gh-pages-branchen) som backup.

## Funksjoner

- **Innlogging uten passord:** velg navnet ditt på forsiden (lagres i nettleseren). Du kan kun legge til/redigere/fjerne på **egen** liste, men lese alles.
- **«Merk som kjøpt» på andres ting** — overstreket og falmet, men statusen er **skjult for eieren** av ønsket (overraskelsen bevares). Hvilke knapper du ser styres av hvem du er logget inn som.
- Legg til / rediger / fjern ønsker (tittel, lenke, pris, beskrivelse, bilde-URL eller opplasting)
- Fjerning krever bekreftelse
- Mobilvennlig bottom-sheet-skjema, person-farger gjennom hele UI-et
- Per-person deep link via hash (`#henrik`), listen oppdateres når appen tas frem igjen
- Bilde-autohenting: lim inn produktlenke, så hentes `og:image`-bildet automatisk (skjer server-side i API-et)
- Opplastede bilder skaleres ned til maks 640 px og lagres som data-URL i `image_url`-kolonnen

## Mappestruktur

```
index.html            # entry, fonter (Fraunces + Inter)
src/
  main.tsx            # oppstart
  App.tsx             # faner, seksjoner, state
  people.ts           # personer, farger, seksjoner
  api.ts              # datalag mot /api (Pages Functions)
  image.ts            # bildeskalering, prisformatering
  types.ts
  styles.css
  components/
    Login.tsx         # velg navn (passordløs innlogging)
    ItemForm.tsx      # legg til / rediger (modal)
    ItemCard.tsx      # kort med kjøp/rediger/slett (rollestyrt)
functions/api/        # API (Pages Functions): CRUD + bildehenting
db/schema.sql          # D1-schema
wrangler.toml         # Cloudflare-konfig (D1-binding)
```
