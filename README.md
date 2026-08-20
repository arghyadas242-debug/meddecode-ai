# MedDecode AI

## Local development

Use Vercel's local runtime when testing prescription analysis, because the `/api` functions are not served by plain Vite:

```bash
npm run dev:vercel
```

Open the URL printed by the command. If ports `3000` and `3001` are busy, Vercel may use `3002` or another available port.

The analysis endpoint must have `GEMINI_API_KEY` configured. Vercel Dev pulls development variables from the linked Vercel project, so add the key in the project's Development environment and restart the command:

```bash
npx vercel env add GEMINI_API_KEY development
```

Alternatively, enter the key directly in the terminal session before starting Vercel Dev. Never put the key in React code or commit it to Git.

Check the local runtime with `GET /api/analyze`; it should report `"aiConfigured": true` before uploading an image.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
