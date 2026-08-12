# AGENTS.md - Development Guidelines

## Project Overview
Prospect Finder: A Vite + React frontend with Node.js/Express backend for AI-powered business prospecting in Turkey.

## Project Structure
```
prospect-finder/
├── client/          # Vite + React + TypeScript frontend
├── server/          # Node.js + Express backend
├── shared/          # Shared types
├── PLAN.md          # Project roadmap
└── AGENTS.md        # This file
```

## Commands

### Frontend (client/)
- `npm run dev` - Start dev server (port 5173)
- `npm run build` - Production build
- `npm run lint` - Run linter

### Backend (server/)
- `npm run dev` - Start dev server with nodemon (port 5000)
- `npm start` - Start production server

### Root
- `npm run dev` - Start both frontend and backend in parallel
- `npm run build` - Build both for production

## API Endpoints

### Health
- `GET /api/health` - Health check

### Inputs
- `POST /api/inputs` - Create input
- `GET /api/inputs` - List inputs
- `GET /api/inputs/:id` - Get input
- `PUT /api/inputs/:id` - Update input
- `DELETE /api/inputs/:id` - Delete input

### Runs
- `POST /api/runs` - Create run
- `GET /api/runs` - List runs
- `GET /api/runs/:id` - Get run
- `GET /api/runs/:id/prospects` - Get run's prospects
- `PATCH /api/runs/:id/status` - Update run status
- `DELETE /api/runs/:id` - Delete run

### Prospects
- `GET /api/prospects` - List prospects (with filters)
- `GET /api/prospects/:id` - Get prospect
- `PATCH /api/prospects/:id` - Update prospect

### Emails
- `POST /api/emails/generate` - Generate cold email
- `GET /api/emails/:prospectId` - Get emails for prospect
- `POST /api/emails/send` - Send email (simulation)

### Search
- `POST /api/search` - Start search
- `GET /api/search/status/:jobId` - Get job status
- `GET /api/search/jobs` - List all jobs

## Environment Variables

### Server (.env in server/)
- `PORT` - Server port (default: 5000)
- `FRONTEND_URL` - Frontend URL for CORS
- `OPENAI_API_KEY` - OpenAI API key
- `SERPAPI_API_KEY` - SerpAPI key for Google search

### Client (.env in client/)
- `VITE_API_URL` - Backend API URL

## Coding Conventions

### Frontend (TypeScript)
- Use TypeScript interfaces for all data types
- Use `import type` for type-only imports
- All UI text in Turkish
- Use Framer Motion for animations
- Follow Tailwind CSS utility-first approach

### Backend (JavaScript/CommonJS)
- CommonJS modules (`require`/`module.exports`)
- Error handling with try/catch
- Return `{ success: true/false, data, error, message }` format
- All error messages in Turkish

### Database
- SQLite with better-sqlite3
- Tables: inputs, runs, prospects, cold_emails
- Use prepared statements for all queries

## API Key Requirements
1. **OpenAI API Key** - For AI text generation, email writing
2. **SerpAPI API Key** - For Google search (optional, falls back to mock)
3. Puppeteer uses system Chromium (no API key needed)

## Deployment
- Frontend: Deploy `client/dist/` to Vercel/Netlify
- Backend: Deploy `server/` to Render/Railway/Heroku
- Configure CORS for production URLs