# Prospect Finder

AI-powered business prospecting tool for Turkish market.

## Features
- Turkish UI with modern design
- AI-powered web search & scraping
- Prospect matching and scoring
- Cold email generation

## Quick Start
```bash
# Clone
git clone https://github.com/YOUR_USERNAME/prospect-finder-naive-app.git
cd prospect-finder-naive-app

# Backend
cd server
cp .env.example .env
# Edit .env with your API keys
npm run dev

# Frontend
cd ../client
npm run dev
```

## API Keys Required
- `OPENAI_API_KEY` - AI processing
- `SERPAPI_API_KEY` - Google search

## Tech Stack
- Frontend: React + TypeScript + Vite + Tailwind CSS
- Backend: Node.js + Express + SQLite
- AI: OpenAI GPT-4o