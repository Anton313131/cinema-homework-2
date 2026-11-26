# Cinema booking API

GoIT Homework 2. Use the NestJS API to manage films and halls, browse showings, and book or cancel seats. PostgreSQL stores the data across API restarts.

## Run locally

Use Node.js 22 or later and Docker with Docker Compose. Run these commands from the repository root:

```sh
npm ci
cp .env.example .env
docker compose up -d --wait
npm run migration:run
npm run start:dev
```

The example `.env` uses the following local values:

```dotenv
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=5433
DB_USERNAME=cinema
DB_PASSWORD=cinema
DB_DATABASE=cinema
```

Open the route and request schemas for the running API. [Swagger UI](http://localhost:3000/docs)

## Verify the API

Choose either of these starting points:

- Start with an empty, migrated database. In VS Code REST Client, run [requests.http](requests.http) from top to bottom. The comments give the expected status and state after each request. Use a fresh database to repeat the walkthrough because the requests leave films, halls, and showings in PostgreSQL.
- To browse sample data, run `npm run seed` after applying the migrations. Run it in another terminal if the API is already running. The seed adds two films, two halls, four showings on different dates, and one booking. Running the seed again skips existing sample rows.

## Roll back the schema

On a disposable development database, run `npm run migration:revert` to undo the last migration. Reverting the initial migration drops the cinema tables and their data.

## Browse showings

`GET /showings` returns `items`, `total`, `page`, and `limit`. The default is page 1 with up to 20 items in ascending start-time order. Filter by `filmId` or `date`, set `limit` to a value from 1 to 100, or use `sort=desc` to see the latest showings first. Showings that start at the same time appear in ascending ID order. The `total` counts all showings that match the filters.

## Date and price conventions

Showing start times are stored and returned in UTC. A start time without an offset is interpreted as UTC. The optional `date` query parameter uses `YYYY-MM-DD` and matches the UTC day of the showing. For example, a start time of `2099-01-02T00:30:00+02:00` matches `date=2099-01-01`.

Prices and totals are integer kopecks. A ticket priced at `12500` costs 125 UAH. Seat coordinates start at 1.
