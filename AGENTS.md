# Exhibi project instructions

## Project
Exhibi is an art-directed mockup catalogue and browser-based logo preview, built with React 19, TanStack Start, Vite, TypeScript and Tailwind CSS.

## Working rules
- Treat this repository as the source of truth. Make changes in code and commit them to a feature branch; do not edit production directly unless explicitly requested.
- Preserve the existing visual direction: editorial, restrained, tactile, hospitality-led photography and considered typography.
- Keep mockup scene assets in `public/scenes/` and scene metadata in `src/components/mockup-data.ts`.
- Keep editable site copy in `content/site.json`; update the relevant components when adding or changing content fields.
- Never commit credentials, API tokens, environment files, or private keys. Use the hosting provider's secret settings.
- Do not commit generated build output, dependency folders, or local environment files.
- Before proposing a merge to production, run the project build and relevant tests where tooling is available. Report clearly if they were not run.
- Do not force-push, rewrite published history, or delete production assets without checking references.
- The browser logo preview must remain watermarked in both the on-screen preview and exported preview image. It is not a downloadable layered PSD.

## Development
- Install dependencies with `bun install`.
- Start locally with `bun run dev`.
- Build with `bun run build`.
- Run tests with `bun run test`.
