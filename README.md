# BriefReady

BriefReady turns vague client requests into evidence-checked project briefs. It identifies confirmed requirements, ambiguous wording, missing information, deliverables, clarification questions and an editable project brief.

## Features

- Next.js App Router SaaS interface with responsive light and dark themes
- Direct-access workspace, dashboard, project templates and saved brief library
- Gemini-powered structured analysis from `@google/genai`
- Zod response validation
- Application-owned exact quote verification
- Editable project brief, questions and deliverables checklist
- Clipboard actions and real multi-page PDF export
- Local browser persistence with safe corrupted-data handling

## Architecture

- `src/app/page.tsx` - public landing page
- `src/app/workspace/page.tsx` - client request workflow
- `src/app/api/analyze/route.ts` - server-side Gemini API route
- `src/lib/gemini.ts` - Gemini SDK and structured prompt
- `src/lib/schema.ts` - Zod schemas
- `src/lib/verifier.ts` - exact supporting quote verification
- `src/app/results/page.tsx` - verification and editable results
- `src/lib/briefs.ts` - localStorage brief persistence
- `src/app/briefs/page.tsx` - search, filter, rename, open and delete
- `src/lib/pdf.ts` - professional PDF generation

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

The application opens directly to the dashboard and does not require an account. To enable real analysis, add a Gemini API key:

```env
GEMINI_API_KEY=your_server_side_key
GEMINI_MODEL=gemini-2.5-flash
```

`GEMINI_API_KEY` must remain server-side and must never use a `NEXT_PUBLIC_` prefix.

## Validation

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm audit
```

## Vercel deployment

1. Push the project to a Git repository.
2. Import the repository in Vercel.
3. Select the Next.js framework preset.
4. Add `GEMINI_API_KEY` and optionally `GEMINI_MODEL`.
5. Deploy.
6. Verify `/workspace`, `/api/analyze`, `/briefs` and `/results`.

No database or authentication secret is required.

## Security and privacy

- The Gemini key is only read from server-side environment variables.
- Pasted client content is treated as untrusted and is not executed.
- Analysis payloads are body-size limited and length limited.
- Gemini responses are validated with Zod and then rechecked with application code.
- Saved briefs are stored in browser localStorage and are not synchronised across devices.
- `.env.local` and other `.env*` files are ignored. `.env.example` contains names only.

## Known limitations

- Saved briefs remain on the same browser profile.
