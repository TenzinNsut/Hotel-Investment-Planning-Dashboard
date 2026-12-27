# DdL | Hospitality Investment Planner

An early-stage hospitality development and investment-planning web application built for **Dorje Design Lab (Manali, India)**.

Built with **Vite + React 19 + TypeScript** for clean developer ergonomics, responsive layouts across mobile/tablet/desktop, zero-popup printable A4 reports, and zero-config deployment on **Vercel**.

## Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (defaults to `http://localhost:5173`).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot module replacement |
| `npm run build` | Type-check and compile production assets into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run TypeScript type checking without emitting files |
| `npm test` | Run unit tests for the calculation engine and draft migration |

## Project Structure

```text
├── index.html                  # Document entry point
├── public/ddl-logo.jpg         # Dorje Design Lab brand mark
├── vercel.json                 # Vercel SPA rewrites and caching/security headers
├── vite.config.ts              # Vite + Vitest configuration
└── src/
    ├── main.tsx                # Font imports, CSS layers, React mount
    ├── App.tsx                 # Top-level planner shell & report toggle
    ├── types/project.ts        # Shared TypeScript interfaces
    ├── data/
    │   ├── constants.ts        # Steps, cost catalog, quality bands, palette, FAR
    │   └── defaults.ts         # blankProject() and sampleProject() factories
    ├── lib/
    │   ├── calculations.ts     # Pure financial calculation engine
    │   ├── calculations.test.ts# Vitest suite (14 tests)
    │   ├── format.ts           # INR currency / compact (Cr, L) / locale formatters
    │   ├── storage.ts          # localStorage draft persistence & JSON migration
    │   └── export.ts           # CSV (UTF-8 BOM) and JSON export helpers
    ├── hooks/useProject.ts     # Central state management & toast feedback
    ├── components/
    │   ├── layout/             # Topbar, Sidebar, MobileStepDrawer, StepFooter
    │   ├── ui/                 # Field, CurrencyInput, Panel, SummaryStrip, Notice, ToggleGroup, Toast
    │   ├── charts/             # Interactive responsive SVG DonutChart & BarChart
    │   └── report/             # In-app printable A4 ReportView
    ├── steps/                  # 7 planning step components
    └── styles/                 # Modular CSS (tokens, base, layout, components, report, responsive)
```

## Customizing

- **Brand palette & typography**: Edit CSS custom properties in `src/styles/tokens.css`.
- **Cost catalog, quality bands, FAR (1.75)**: Edit `src/data/constants.ts`.
- **Default sample project**: Edit `src/data/defaults.ts`.
- **Formulas & financial indicators**: Edit `src/lib/calculations.ts` and verify with `npm test`.

## Deploying to Vercel

1. Push this directory to a GitHub, GitLab, or Bitbucket repository (or use the Vercel CLI).
2. Import the project in Vercel — `vercel.json` is already configured with:
   - Framework: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
   - SPA fallback rewrite and security headers
3. Or deploy directly from your terminal:
   ```bash
   npx vercel
   ```
   and promote to production with `npx vercel --prod`.
