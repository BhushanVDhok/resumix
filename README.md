# Resumix

<p align="center">
  <img src="images/landing.png" alt="Resumix Landing Page" width="100%">
</p>

<p align="center">
  A modern AI-powered career workflow platform fot resume building, ATS analysis, skill gap tracking, and interview preparation.
</p>

Resumix is a full-stack career workflow platform for building resumes, measuring ATS fit, identifying skill gaps, and preparing for interviews in one connected product.

It is designed to feel like a focused SaaS tool rather than a collection of disconnected utilities: create or upload a resume, refine it visually, analyze it against a role, and continue directly into skill planning or interview practice.
## Live Demo
[View Resumix Live](https://resumix-pl9f0s9a5-bhushan-vikas-dhoks-projects.vercel.app/)

## Features

### Resume Workspace

- Create a resume from scratch
- Upload an existing resume source file
- Edit structured sections with live preview
- Switch templates without changing content
- Customize accent color
- Save, print, and share public resume links

### ATS Score Analyzer

- Paste resume text or upload a file
- Compare against a job description
- Receive score, keyword match, strengths, weaknesses, and section feedback

### Skill Gap Analyzer

- Analyze a target role against resume text and/or a skill list
- View current skills, missing skills, readiness coverage, and priorities
- Receive learning recommendations and project ideas

### Interview Preparation

- Generate role-aware interview questions
- Set difficulty level
- Draft answers in-app
- Evaluate answers with AI feedback
- Save recent practice sessions in the UI

### Authentication

- Email/password signup and login
- Google OAuth flow
- JWT-based authenticated API access

# Screenshots

## Landing Page

<p align="center">
  <img src="images/landing.png" alt="Landing Page" width="100%">
</p>

---

## Dashboard

<p align="center">
  <img src="images/dashboard.png" alt="Dashboard" width="100%">
</p>

---

## Authentication

<p align="center">
  <img src="images/auth.png" alt="Authentication Page" width="100%">
</p>

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- Redux Toolkit
- React Router
- GSAP
- SplitType
- React Hot Toast
- React PDF
- Docx Preview

### Backend

- Node.js
- Express 5
- TypeScript
- MongoDB
- Mongoose
- JWT
- Passport
- Passport Google OAuth 2.0
- Multer
- Gemini LLM API

## Project Structure

```text
Resumix/
├── Backend/
│   ├── configs/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── package.json
│   ├── server.ts
│   └── tsconfig.json
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── configs/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── render.yaml
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd "Resumix"
```

### 2. Install backend dependencies

```bash
cd Backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../Frontend
npm install
```

## Environment Setup

### Backend

Create `Backend/.env` using `Backend/.env.example`.

Typical variables include:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret
SESSION_SECRET=replace_with_a_second_long_random_secret
MONGO_URI=your_mongodb_connection_string
MONGODB_DB_NAME=resumix
GEMINI_API_KEY=your_api_key
AI_MODEL=gemini-1.5-flash
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
REQUEST_BODY_LIMIT=10mb
```

### Frontend

Create `Frontend/.env` using `Frontend/.env.example`.

```env
VITE_BASE_URL=http://localhost:5000
```

## Running Locally

### Start the backend

```bash
cd Backend
npm run build
npm start
```

### Start the frontend

```bash
cd Frontend
npm run dev
```

Default local URLs:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Available Scripts

### Frontend

- npm run dev — start the Vite dev server
- npm run build — run TypeScript build + Vite production build
- npm run lint — run ESLint
- npm run preview — preview the production build locally

### Backend

- npm run dev — run the server in development mode
- npm run build — compile TypeScript
- npm start — run the compiled server

## Usage Guide

### 1. Authenticate

Create an account or sign in with email/password or Google.

### 2. Create or upload a resume

From the main workspace, either:

- start a fresh resume draft, or
- upload an existing PDF/DOCX resume for preview and later analysis

### 3. Edit and preview

Use the Resume Creator to update:

- personal information
- professional summary
- experience
- education
- projects
- skills
- certifications

### 4. Analyze ATS fit

Open the ATS Score Analyzer and compare your resume against a real job description.

### 5. Plan skill development

Use the Skill Gap Analyzer to understand readiness for a target role and receive a learning roadmap.

### 6. Practice interviews

Generate interview questions, write answers, and review AI feedback.

## Author

Bhushan Vikas Dhok