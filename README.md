# Resumind Frontend

Next.js interface for the Resumind employee and HR workspaces.

## Setup

1. Run `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Run `npm run dev` and open `http://localhost:3000`.

## Verification

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Deployment

The repository includes standalone Docker output and `vercel.json`. Configure `NEXT_PUBLIC_API_URL` for the deployed backend. The backend must allow the frontend origin through CORS and CSRF settings.
