# nasa-thing

A small Fastify API for browsing exoplanet data from the NASA exoplanet archive. The service fetches a public CSV dataset, caches it in memory, and exposes endpoints for listing planets, looking up a planet by name, filtering by common fields, and getting dropdown-friendly filter options.

## Features

- Fastify server with OpenAPI docs at `/docs`
- CSV-backed exoplanet dataset loaded from a public upstream source
- In-memory cache with automatic refresh every 60 seconds
- Search endpoints for exact-match filtering and year-only `rowupdate` filtering
- Vitest test suite for the CSV helpers and HTTP routes

## Requirements

- Node.js 20 or newer is recommended
- npm

## Installation

```bash
npm install
```

## Development

Start the API in watch mode:

```bash
npm run dev
```

The server listens on `http://localhost:3000` and binds to `0.0.0.0`.

## Build and Run

Compile the TypeScript sources:

```bash
npm run build
```

Run the compiled server:

```bash
npm start
```

## Test

Run the test suite:

```bash
npm test
```

Watch tests during development:

```bash
npm run test:watch
```

Generate coverage:

```bash
npm run test:coverage
```

## API

The API documentation is available at `http://localhost:3000/docs`.

### `GET /exoplanets`

Returns the full cached dataset as an array of planets.

Example:

```bash
curl http://localhost:3000/exoplanets
```

### `GET /exoplanets/:name`

Returns a single planet by exact name match, case-insensitive.

Example:

```bash
curl "http://localhost:3000/exoplanets/Kepler-22%20b"
```

### `GET /exoplanets/filter`

Filters the dataset by one or more of the supported query fields:

- `pl_facility`
- `pl_discmethod`
- `pl_hostname`
- `rowupdate` for year-only matching, for example `2024`

At least one query parameter is required.

Example:

```bash
curl "http://localhost:3000/exoplanets/filter?pl_hostname=Kepler-22&rowupdate=2024"
```

### `GET /exoplanets/filter-options`

Returns unique values for each supported filter field. This is useful for populating UI dropdowns without fetching the entire dataset first.

Example:

```bash
curl http://localhost:3000/exoplanets/filter-options
```

## Configuration

- `LOG_LEVEL` sets the Fastify logger level. It defaults to `info`.

## Data Source

The service loads CSV data from the public NASA exoplanet archive dataset mirrored at:

`https://raw.githubusercontent.com/InterImm/nasa-exoplanet-archive/master/dataset/confirmed_exoplanets.csv`

## Deployment Notes

- [Docker setup](README.docker.md)
- [Kubernetes setup](k8s/README.k8s.md)

## Project Structure

```text
src/
  app.ts          Fastify app setup, Swagger registration, route wiring
  server.ts       Server entrypoint
  plugins/
    load-csv.ts   CSV loading, caching, filtering, and filter options
    schema.ts     JSON schemas used by Fastify routes
  routes/
    routes.ts     HTTP route definitions
  types/
    planet.ts     Planet type definitions
test/
  load-csv.test.ts
  routes.test.ts
```

## License

ISC