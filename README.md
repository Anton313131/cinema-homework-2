# Cinema booking API

GoIT Homework 1. Use the NestJS API to manage films and halls, schedule showings, and book or cancel seats. Data lives in memory and clears when the process restarts.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run start:dev
```

The API defaults to port 3000. To change the port, create a local `.env` in the repository root with a value such as:

```dotenv
PORT=3000
```

Open [Swagger UI](http://localhost:3000/docs) for the route and request schemas. Start with a fresh process and run `requests.http` from top to bottom with VS Code REST Client. Read the expected statuses and state checks above each request.

## Date and price conventions

Showing start times are stored and returned in UTC. A start time without an offset is interpreted as UTC. The optional `date` query parameter uses `YYYY-MM-DD` and matches the UTC day of the showing. For example, a start time of `2099-01-02T00:30:00+02:00` matches `date=2099-01-01`.

Prices and totals are integer kopecks. A ticket priced at `12500` costs 125 UAH. Seat coordinates start at 1.
