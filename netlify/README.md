# TypeDB on Netlify

A minimal Netlify site that lists people and their interests, stored in TypeDB Cloud and queried over TypeDB's HTTP
API with [`@typedb/driver-http`](https://typedb.com/docs/reference/typedb-http-drivers/typescript/). It uses
Netlify's defaults: static pages in `public/` and [Netlify Functions](https://docs.netlify.com/build/functions/overview/)
in `netlify/functions/`. There is no framework and no build step.

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/typedb/typedb-examples&create_from_path=netlify)

## Prerequisites

- Node.js 22+
- A Netlify account
- TypeDB >= 3.15
  - You can deploy a free TypeDB Cloud cluster ([sign up](https://cloud.typedb.com)). From the cluster page you need:
    - its HTTP address, e.g. `https://<cluster>.cloud.typedb.com:8000`
    - a username and password

## Setup

```sh
cp .env.example .env.local   # fill in the four TYPEDB_* values
npm i
npm run db:setup             # creates the database, applies the schema, loads the seed data
npm run dev                  # http://localhost:8888
```

`db:setup` is idempotent: it creates the database only if it is missing, re-applies the schema (a no-op when it is
unchanged) and loads `typedb/seed.tql` only when there are no people yet.

`npm run dev` runs `netlify dev` from the Netlify CLI, a dev dependency of this project. It serves `public/`, runs the
functions and applies `netlify.toml` the same way Netlify does, and it reads the `TYPEDB_*` values from `.env.local`.
Use `npm run dev -- --offline` to skip signing in to Netlify.

## How it works

- **`lib/typedb.ts`** creates one driver per function instance and exposes `read`, `write` and `writeAll` helpers.
  It is shared by the functions and the setup script.
- **`netlify/functions/people.mts`** handles `/api/people`. `GET` lists people with one nested `match … fetch`.
  `POST` inserts a person and links their topics in one transaction, and returns 409 if the name is taken.
- **`netlify/functions/person.mts`** handles `/api/people/:name`, a read whose parameter comes from the URL.
- **`netlify/functions/health.mts`** handles `/api/health`, a connectivity check.
- **`public/`** holds the pages. `index.js` and `person.js` call the functions with `fetch` and build the page.
  `netlify.toml` rewrites `/people/<name>` to `person.html`.

Each function sets its own URL with `export const config = { path: … }`. If TypeDB returns an error, for example
because the database hasn't been set up yet, the function passes its message on and the page shows it.

### Why Functions and not Edge Functions

Netlify also has [Edge Functions](https://docs.netlify.com/build/edge-functions/overview/), which run on Deno at the
network location closest to each visitor. They don't suit this example:

- **Every request talks to TypeDB.** Your cluster is in one region, so each query is a round trip to it wherever the
  code runs. Running next to the visitor doesn't shorten that trip. Running next to the cluster does, and Functions
  let you choose their region.
- **Functions run on Node.js**, the same runtime as the setup script, so `lib/typedb.ts` serves both unchanged.
- **Limits.** An Edge Function gets 50 ms of CPU time per request. Waiting on TypeDB doesn't count towards that, but
  Functions leave far more room as the app grows.

Edge Functions fit work that doesn't need the database, such as redirects, headers or personalising cached pages.

### Configuration

`netlify.toml` sets the publish directory and the rewrite. Its `[template.environment]` section lists the variables
that the Deploy button asks for.

## Deploy to Netlify

**With the button:** click **Deploy to Netlify** above. Netlify copies this directory into a new repo in your
GitHub account, asks for the four `TYPEDB_*` values, and deploys. Each later push redeploys.

**From an existing repo:** import the repo in Netlify. If it's the whole `typedb-examples` repo, set the
**Base directory** to `netlify`. Then add the four variables under **Site configuration → Environment
variables**, and mark `TYPEDB_PASSWORD` as containing a secret.

Then run `npm run db:setup` once against the same cluster, and open `/api/health` on your `*.netlify.app` URL. It
should return `{"ok":true,"typedb":{…}}`.

## Notes

- **Environment variables.** Set them in the Netlify UI, the CLI (`netlify env:set`) or through the Deploy button,
  not in `netlify.toml`. Values in `netlify.toml` reach the build but not the functions. If your plan supports scoped
  variables, include the **Functions** scope.
- **Credentials stay in the functions.** The browser only calls `/api/*`. Nothing in `public/` touches TypeDB.
- **Runtime.** Netlify Functions run on Node.js. The driver only needs `fetch`.
- **Cold starts.** Each new function instance signs in once, on its first query. Warm invocations reuse the token.
- **Region.** Functions run in a single region. In the site's Functions settings, pick the region closest to your
  TypeDB Cloud cluster.
- **No string-built queries.** User input reaches TypeQL only through `given` rows (requires TypeDB 3.15+).

## Links

- [Netlify Functions](https://docs.netlify.com/build/functions/overview/)
- [TypeQL reference](https://typedb.com/docs/typeql-reference/)
- [TypeDB HTTP API reference](https://typedb.com/docs/reference/typedb-http-api/)
- [TypeScript HTTP driver](https://typedb.com/docs/reference/typedb-http-drivers/typescript/)
