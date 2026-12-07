# TailorResume — Frontend

Next.js App Router UI for TailorResume: paste a JD, upload a resume, view a tailored ATS-style resume, download PDF, and optionally generate a cover letter.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS 4
- Outfit + Newsreader fonts

## Related repos

- Frontend (this repo): https://github.com/abhishek-v007/ai_resume_jd_frontend
- Backend: https://github.com/abhishek-v007/ai_resume_jd_backend

## Local setup

```bash
npm install
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:8001

npm run dev
```

Open http://localhost:3000  
Customize screen: http://localhost:3000/customize

Run the [backend](https://github.com/abhishek-v007/ai_resume_jd_backend) on port 8001 first.

## Environment

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend base URL (no trailing slash) |

## Deploy (Vercel)

1. Import this repo in Vercel
2. Framework: Next.js (root = repo root)
3. Set `NEXT_PUBLIC_API_URL` to your Render backend URL
4. Deploy, then add the Vercel domain to backend `CORS_ORIGINS`

## License

MIT
