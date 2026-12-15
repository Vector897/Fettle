# NightFettle dashboard

Static morning-report dashboard for NightFettle (Next.js 16, React 19, Tailwind CSS 4). At build time it reads the demo agents in `../demo/`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

Pages live in `src/app/`; the data loading is in `src/lib/fettle.ts`. See the [repository README](../README.md) for the CLI and deployment settings.
