# soc-lite-dashboard

SOC Lite is a lightweight Security Operations Center dashboard built with Next.js. It gives an analyst a single view of security activity:

- **KPIs**: total alerts, open critical alerts, blocked IPs, and mean time to respond (MTTR), each compared with the previous period.
- **Activity chart**: alert volume by severity over the last 24 hours, 7 days, or 30 days.
- **Alerts table**: search by IP, host, rule, or ID, and filter by severity and status.
- **Alert detail drawer**: source and destination, geolocation, MITRE ATT&CK mapping, raw payload, and timeline. From the drawer, an analyst can mark an alert as investigating or mitigated, or block its source IP.

The interface is in Spanish.

## Simulated data

SOC Lite is not connected to a SIEM or any other backend. All alerts, activity series, and metrics are generated in [`lib/mock-data.ts`](lib/mock-data.ts) from a seeded pseudo-random generator anchored to a fixed reference time, so the same data appears on every load. Actions such as blocking an IP or changing an alert's status only update in-memory state and reset when you reload the page.

## Running locally

Requirements: Node.js 20.9 or later and [pnpm](https://pnpm.io) (the version is pinned in `package.json` under `packageManager`).

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

Other scripts:

| Command      | Description                       |
| ------------ | --------------------------------- |
| `pnpm build` | Create a production build         |
| `pnpm start` | Serve the production build        |
| `pnpm lint`  | Run ESLint                        |

## Project structure

```
app/              Next.js App Router entry (layout, page, global styles)
components/soc/   Dashboard components (header, KPI cards, chart, table, drawer)
lib/mock-data.ts  Types and simulated data
lib/format.ts     Number and date formatting helpers
```

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Recharts, and lucide-react.
