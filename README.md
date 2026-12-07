# Exhibi

Art-directed mockups for independent designers and creative studios.

## Stack
- React 19
- TanStack Start
- Vite
- TypeScript
- Tailwind CSS
- Bun

## Project structure
- `src/routes/`: application routes
- `src/components/`: reusable UI and the browser logo preview
- `src/components/mockup-data.ts`: catalogue scene definitions and image paths
- `public/scenes/`: mockup photography used by the site
- `content/site.json`: homepage copy, catalogue descriptions and licence text
- `src/styles.css`: global styles and design system

## Development
Requires Bun and a supported Node.js version.

```sh
bun install
bun run dev
```

## Validation
```sh
bun run build
bun run test
```

## Editing with Codex
Use the repository root as the working directory. Keep changes focused, preserve the established art direction, and update `content/site.json` for copy changes and `src/components/mockup-data.ts` for catalogue scene changes. Add image assets under `public/scenes/` and verify that referenced paths exist.

## Important
The in-browser logo tool is a watermarked visual preview only. It does not create or deliver the layered PSD product files. Never place secrets or access tokens in source control.
