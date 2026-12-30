# soc-lite-dashboard

![SOC Lite dashboard on desktop: four KPI cards, an alert activity chart by severity over the last 24 hours, and the alerts table, with a "Datos simulados" badge in the header](docs/dashboard.png)

SOC Lite is a lightweight Security Operations Center dashboard built with Next.js. It gives an analyst a single view of security activity:

- **KPIs**: total alerts, open critical alerts, blocked IPs, and mean time to respond (MTTR), each compared with the previous period.
- **Activity chart**: alert volume by severity over the last 24 hours, 7 days, or 30 days.
- **Alerts table**: search by IP, host, rule, or ID, and filter by severity and status.
- **Alert detail drawer**: source and destination, geolocation, MITRE ATT&CK mapping, raw payload, and timeline. From the drawer, an analyst can mark an alert as investigating or mitigated, or block its source IP, and can undo those actions by reopening the alert or unblocking the IP.

The interface is in Spanish.

## Simulated data

SOC Lite is not connected to a SIEM or any other backend. All alerts, activity series, and metrics are generated in [`lib/mock-data.ts`](lib/mock-data.ts) from a seeded pseudo-random generator anchored to a fixed reference time, so the same data appears on every load.

## Analyst actions and persistence

Analyst actions are the only state that changes. They are saved in your browser's `localStorage` (under the key `soc-lite:analyst-actions:v1`) by [`lib/analyst-actions.ts`](lib/analyst-actions.ts), so they survive a page reload and stay in sync across tabs of the same browser. Three kinds of action are stored:

- Alert status changes (investigating or mitigated).
- Blocked source IPs.
- The timeline entries those actions add to an alert.

Saved actions are applied on top of the simulated data, which is never modified. In the alert drawer, **Reabrir alerta** sets a mitigated alert back to investigating and **Desbloquear IP** removes the block; each adds its own timeline entry.

Because the data lives only in `localStorage`, it is per browser and per device: it is not shared with other analysts or sent to any server. Clearing the site's data in your browser resets everything to the simulated baseline. If `localStorage` is unavailable or full (for example in some private browsing modes), actions still work but are only kept until you reload the page.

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
app/                    Next.js App Router entry (layout, page, global styles)
components/soc/         Dashboard components (header, KPI cards, chart, table, drawer)
lib/mock-data.ts        Types and simulated data
lib/analyst-actions.ts  Analyst actions persisted in localStorage
lib/format.ts           Number and date formatting helpers
```

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Recharts, and lucide-react.
