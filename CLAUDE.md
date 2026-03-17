# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development

```bash
npm run dev       # Start Vite dev server (localhost:5173)
npm run build     # TypeScript check + Vite production build
npm run preview   # Preview production build locally
npx tsc --noEmit  # Type-check only (no output)
```

No test runner or linter is configured.

## Deployment

Push to `main` triggers GitHub Actions (`.github/workflows/deploy.yml`) which builds and deploys to GitHub Pages at a `/ux-studio-proto-vision/` subdirectory. The Vite config sets `base` to `/ux-studio-proto-vision/` for production and `/` for dev.

## Product Definition

The authoritative product spec is at `docs/product_definition.md`. It covers the vision, terminology, stakeholder roles, success metrics, and feature requirements for SAP Engagement Cloud / Orchestration Studio. Consult it when making feature or KPI decisions.

## Architecture

**SAP Orchestration Studio** — a prototype for designing, simulating, and testing multi-channel engagement flows. Built with React 19 + TypeScript + Vite.

- **UI components**: SAP UI5 Web Components via `@ui5/webcomponents-react`. Icons must be imported individually: `import '@ui5/webcomponents-icons/dist/{icon-name}.js'`
- **Styling**: Plain CSS files per page/component, using SAP Horizon design tokens (CSS custom properties like `--sapBrandColor`, `--sapTextColor`, `--sapTile_Background`). Theme tokens defined in `src/theme/horizon-tokens.css`.
- **State**: Zustand stores in `src/store/` — `appStore` (global: flows, templates, brand, Joule panel), `flowStore` (flow editor: nodes/edges), `simulationStore` (simulation state)
- **Routing**: React Router DOM v7 in `src/routes/index.tsx`. Side navigation in `App.tsx` uses `data-path` attributes on `SideNavigationItem` components.
- **Flow editor**: `@xyflow/react` powers the visual flow builder. Custom node types in `src/pages/FlowEditor/nodes/`, custom edges in `src/pages/FlowEditor/edges/`.
- **Path alias**: `@/` maps to `src/` (configured in both `tsconfig.json` and `vite.config.ts`)

## Key Patterns

- **Page structure**: Each page is a directory under `src/pages/` with a main component, CSS file, and `components/` subdirectory. Each page owns its styles (CSS classes are not shared across pages; LOB badge classes like `.lobSales` are duplicated where needed).
- **Mock data**: All data is mock — no backend. Mock files in `src/mock/`. State is in-memory only with no persistence layer.
- **Types**: Shared interfaces in `src/types/`. Core types: `EngagementFlow`, `FlowNode`, `LineOfBusiness` (`'Sales' | 'Service' | 'Commerce' | 'Marketing'`), `FlowStatus`, `TrendData`.
- **Custom visualizations**: Charts and graphs are hand-built with SVG (polylines, circles, stroke-dasharray gauges) and CSS bars — no chart library is used.
- **LOB color scheme**: Sales=#0057a3, Service=#a45e00, Commerce=#256f3a, Marketing=#7800a3 (used consistently for badges, dots, and accents).
- **KpiCard**: Reusable component at `src/pages/Dashboard/components/KpiCard.tsx` — takes icon, label, value, trend, tintColor props.

## Line of Business (LOB)

The platform is organized around 4 SAP Lines of Business: Sales, Service, Commerce, Marketing. These appear as filter badges, tab selectors, and color-coded indicators throughout the UI.

## Guidelines for UI5

Use the `get_guidelines` tool of the UI5 MCP server to retrieve the latest coding standards and best practices for UI5 development.