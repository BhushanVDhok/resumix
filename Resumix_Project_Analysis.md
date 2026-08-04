# Resumix Project Analysis

## 1 — Project Overview

### What problem this project solves
Simple language:
- Resumix helps students and job seekers build better resumes, check them for ATS fit, identify skill gaps, and practice interviews using one connected app. It saves time by combining multiple career tools into a single workspace.
- It also allows users to upload existing resumes and automatically parse resume content with AI.

Technical language:
- Resumix is a full-stack SaaS workflow platform that supports structured resume creation and storage, public resume previews, AI-powered resume parsing, ATS scoring, skill gap analysis, and interview preparation. It integrates frontend React SPA with backend Express API and MongoDB storage, alongside AI services for natural language tasks.

### Why this project was built
- To provide a cohesive career workflow rather than disconnected resume tools.
- To help users quickly produce recruiter-ready resumes and job-aligned content.
- To demonstrate end-to-end full-stack engineering with AI.

### Real-world use case
- A university student preparing for campus placements.
- A job seeker rewriting their resume for a new role.
- A career coach reviewing candidate resumes and giving interview practice.

### Who would use it
- Students, fresh graduates, early-career professionals.
- Anyone who wants to improve resume quality, optimize for ATS, and practice interview answers.
- Recruiters or mentors who need a simple analysis toolkit.

### What makes this project different from a simple CRUD app
- AI integration for resume parsing, content enhancement, ATS scoring, and interview evaluation.
- File upload and parsing logic for PDF/DOCX resumes.
- Dynamic resume preview with templates and accent customization.
- Public resume sharing and secure JWT-based authentication.
- Analytics-oriented features like missing skill recommendations and keyword matching.

### Technologies used and why
- Frontend:
  - React 19: modern component-based UI.
  - TypeScript: static typing for reliability.
  - Vite: fast development and build tooling.
  - Tailwind CSS 4: utility-first responsive design.
  - Redux Toolkit: global auth state management.
  - React Router DOM v7: SPA routing.
  - GSAP, SplitType: UI animations.
  - React PDF, Docx Preview: resume document rendering.
- Backend:
  - Node.js + Express 5: lightweight API server.
  - TypeScript: typed backend.
  - MongoDB + Mongoose: flexible document store for user resumes and AI results.
  - bcrypt: secure password hashing.
  - jsonwebtoken: token-based auth.
  - passport-google-oauth20: Google OAuth login.
  - multer: file upload middleware.
  - pdf-parse, mammoth: resume extraction from file uploads.
  - OpenAI/Gemini client: AI service calls.

### Overall architecture

```
Browser (React SPA)
   │
   ├─> api (axios) ──> Backend Express API
   │                  ├─ /api/users
   │                  ├─ /api/auth
   │                  ├─ /api/resumes
   │                  └─ /api/ai
   │
   ├─> Auth: JWT stored in localStorage + axios interceptor
   │
   Backend:
   ├─ server.ts          - app startup, router registration, middleware
   ├─ configs/db.ts      - MongoDB connection
   ├─ configs/passport.ts- Google OAuth config
   ├─ routes/*.ts        - endpoint routing to controllers
   ├─ controllers/*.ts   - business logic and request handling
   ├─ services/aiService.ts - AI call wrapper
   ├─ models/*.ts        - Mongoose schemas
   ├─ configs/multer.ts  - upload storage rules
   └─ middlewares/*.ts   - auth and error handling
```

### Request flow from browser to database
1. User interacts with React UI.
2. React calls `api` wrapper in `Frontend/src/configs/api.ts`.
3. `api` attaches Authorization headers and sends HTTPS request to backend.
4. Express routes the request through middleware.
5. Auth middleware verifies JWT; `passport` handles Google OAuth.
6. Controller executes request logic.
7. Controller may call Mongoose model methods to query/update MongoDB.
8. Controller may call AI service `callAI()` for tasks.
9. Response returns JSON to React.
10. React updates UI state.

### Folder structure
- `README.md` — project description and features.
- `Backend/` — server code, API, data models.
  - `server.ts` — main entrypoint.
  - `configs/` — db, passport, multer, AI config.
  - `controllers/` — user, resume, AI logic.
  - `models/` — Mongoose schemas.
  - `middlewares/` — auth and error handling.
  - `routes/` — endpoint routers.
  - `services/` — AI helper functions.
- `Frontend/` — React application.
  - `src/App.tsx` — router and startup logic.
  - `src/app/` — Redux store and auth slice.
  - `src/components/` — UI building blocks.
  - `src/pages/` — page views and workflows.
  - `src/configs/api.ts` — axios client.
  - `src/services/` — API wrappers and helper services.
  - `src/lib/` — site metadata and helpers.

### High level working
- A user signs up or logs in.
- They access the dashboard to create a resume or upload one.
- They can open the resume editor, choose templates, and update resume sections.
- They can analyze a resume against a job, see ATS scoring, missing keywords, and suggestions.
- They can run skill gap analysis for a target role.
- They can generate and evaluate interview questions.
- The app saves data in MongoDB and uses AI only for analysis/enhancement tasks.

---

## 2 — Complete Feature Explanation

### 1. Authentication
- What it does: enables registration/login, session-less API access, Google OAuth.
- Why it exists: protects user data and personal resume workflow.
- Files:
  - Backend: `Backend/models/User.ts`, `Backend/controllers/userController.ts`, `Backend/routes/userRoute.ts`, `Backend/routes/authRoutes.ts`, `Backend/middlewares/authMiddleware.ts`, `Backend/configs/passport.ts`.
  - Frontend: `Frontend/src/pages/Login.tsx`, `Frontend/src/app/features/authSlice.ts`, `Frontend/src/configs/api.ts`, `Frontend/src/App.tsx`.
- Backend flow:
  - `POST /api/users/register` => `registerUser()` creates user with hashed password and returns JWT.
  - `POST /api/users/login` => `loginUser()` checks email/password and returns JWT.
  - `GET /api/users/data` => protected route, uses JWT to return user data.
  - `GET /api/auth/google` => passport starts OAuth.
  - `GET /api/auth/google/callback` => passport verifies user and issues JWT.
- Frontend flow:
  - `Login.tsx` sends credentials to `/api/users/register` or `/api/users/login`.
  - On Google login, user is redirected from backend callback to `/google-success?token=...`.
  - `GoogleSuccess.tsx` stores token and fetches user data.
  - `App.tsx` loads user data at startup with `api.get('/api/users/data')`.
- DB interaction:
  - `User` model persists `name`, `email`, hashed `password`, optional `googleId`, and `role`.
- API involved: `POST /api/users/register`, `POST /api/users/login`, `GET /api/users/data`, `GET /api/auth/google`, `GET /api/auth/google/callback`.
- Auth involved: JWT via `jsonwebtoken`, password hashing via `bcrypt`, Google OAuth via Passport.
- Interview questions:
  - How does JWT auth work in this app?
  - Why does `authMiddleware` verify the token for every protected route?
  - What is the purpose of `passport.serializeUser`/`deserializeUser` here?

### 2. Resume Creation
- What it does: creates a new blank resume document stored in MongoDB.
- Why it exists: users need a workspace to save structured resume data.
- Files:
  - Backend: `Backend/routes/resumeRoutes.ts`, `Backend/controllers/resumeController.ts`, `Backend/models/Resume.ts`.
  - Frontend: `Frontend/src/pages/Dashboard.tsx`, `Frontend/src/pages/ResumeCreator.tsx`, `Frontend/src/services/resumeShortcutService.ts`.
- Backend flow:
  - `POST /api/resumes/create` creates a new `Resume` doc with `userId`, title, default sections.
- Frontend flow:
  - `Dashboard.tsx` posts title to `/api/resumes/create`.
  - App navigates to `/app/resume-creator/:resumeId`.
- DB interaction:
  - `Resume` stores user-specific resume fields and metadata.
- API involved: `POST /api/resumes/create`.
- Auth involved: protected route `protect` ensures user owns the created resume.
- Interview questions:
  - Why is `title` the only required field on resume creation?
  - How does the backend ensure a user cannot create a resume for another account?

### 3. Resume Editing & Preview
- What it does: allows users to modify structured sections, select templates, choose accent colors, and save updated data.
- Why it exists: resumes must be editable and visually presentable.
- Files:
  - Backend: `Backend/controllers/resumeController.ts` (updateResume, getResumeById).
  - Frontend: `Frontend/src/pages/ResumeCreator.tsx`, form components in `Frontend/src/components/`, `Frontend/src/components/resumePreview.tsx`, `Frontend/src/components/templateSelector.tsx`, `Frontend/src/components/colorPicker.tsx`.
- Backend flow:
  - `PUT /api/resumes/update` updates the resume document with `resumeData` and optional profile image upload.
  - `GET /api/resumes/get/:resumeId` fetches resume JSON.
- Frontend flow:
  - `ResumeCreator.tsx` loads resume data on mount and stores it locally in state.
  - Users update form sections and click save.
  - Save sends `PUT /api/resumes/update`.
- DB interaction:
  - Resume fields are updated using `findOneAndUpdate()`.
- API involved: `PUT /api/resumes/update`, `GET /api/resumes/get/:resumeId`.
- Auth involved: `protect` ensures only the owning user can update/load.
- Interview questions:
  - Why does `updateResume` parse `resumeData` from JSON?
  - How is the image upload integrated into resume saving?

### 4. File Upload / Resume Parsing
- What it does: uploads PDF/DOCX resume files, extracts readable text, and parses it into structured resume fields.
- Why it exists: many users already have resumes and need automatic extraction.
- Files:
  - Backend: `Backend/controllers/aiController.ts` (uploadResume), `Backend/configs/multer.ts`, `Backend/models/Resume.ts`, `Backend/services/aiService.ts`.
  - Frontend: `Frontend/src/pages/Dashboard.tsx` (upload form), `Frontend/src/pages/UploadedResumeViewer.tsx` (preview file), `Frontend/src/services/resumeShortcutService.ts`.
- Backend flow:
  - `resumeUpload.single('resume')` stores the file to `uploads/resumes/`.
  - `extractResumeText()` uses `pdf-parse` or `mammoth`.
  - AI prompt extracts JSON structure from text.
  - The parsed data is normalized and stored in `Resume`.
- Frontend flow:
  - User selects a file in dashboard upload form.
  - FormData with file is sent to `/api/ai/upload-resume`.
  - On success, app navigates to resume viewer for preview.
- DB interaction:
  - `Resume` record receives `uploadedFile` metadata and parsed resume content.
- API involved: `POST /api/ai/upload-resume`.
- Auth involved: protected route and JWT check.
- Interview questions:
  - What is the difference between resume upload and resume creation?
  - How does the backend handle invalid or unsupported file types?

### 5. Resume File Preview & Download
- What it does: lets users preview uploaded resume files in-app and download them.
- Why it exists: to inspect uploaded source documents and verify successful upload.
- Files:
  - Backend: `Backend/controllers/resumeController.ts` (`getResumeFile`, `streamResumeFile`).
  - Frontend: `Frontend/src/pages/UploadedResumeViewer.tsx`.
- Backend flow:
  - Protected route verifies owner.
  - File stream logic supports ranged requests for PDF rendering.
  - Can return inline preview or attachment download.
- Frontend flow:
  - `UploadedResumeViewer.tsx` fetches resume metadata then displays PDF with `react-pdf` or DOCX with `docx-preview`.
  - Download button requests `/api/resumes/file/:resumeId?download=1`.
- DB interaction:
  - Uses stored file path and metadata from `Resume.uploadedFile`.
- API involved: `GET /api/resumes/file/:resumeId`, `GET /api/resumes/get/:resumeId`.
- Auth involved: `protect` plus user-only access.
- Interview questions:
  - Why does the backend support HTTP range requests?
  - What security risks exist when streaming uploaded files and how are they handled?

### 6. Public Resume Preview
- What it does: exposes a resume via a public read-only endpoint.
- Why it exists: allows sharing a resume without login.
- Files:
  - Backend: `Backend/controllers/resumeController.ts` (`getPublicResumeById`, `getPublicResumeFile`).
  - Frontend: `Frontend/src/pages/Preview.tsx`.
- Backend flow:
  - Fetches resume with `{ public: true, _id: resumeId }`.
  - Returns resume JSON or file stream.
- Frontend flow:
  - `Preview.tsx` loads public resume and renders it with `ResumePreview`.
- DB interaction:
  - Uses public flag in `Resume`.
- API involved: `GET /api/resumes/public/:resumeId`, `GET /api/resumes/public/file/:resumeId`.
- Interview questions:
  - How does the backend locate only public resumes?
  - Why is the public preview route unprotected?

### 7. ATS Resume Analysis
- What it does: analyzes resume text against a job description and returns a score, keyword matches, strengths, and feedback.
- Why it exists: ATS optimization is one of the most valuable resume features.
- Files:
  - Backend: `Backend/controllers/aiController.ts` (`analyzeResume`), `Backend/services/aiService.ts`.
  - Frontend: `Frontend/src/pages/ATScore.tsx`, `Frontend/src/services/aiService.ts`.
- Backend flow:
  - Receives resumeText and jobDescription.
  - Builds a specialized prompt for the AI evaluation engine.
  - Converts AI JSON into typed fields and stores a `ResumeAnalysis` record.
- Frontend flow:
  - User uploads a PDF/TXT, or pastes text and job description.
  - `analyzeResume()` sends payload to `/api/ai/analyze-resume`.
  - UI displays score and keyword groups.
- DB interaction:
  - `ResumeAnalysis` persists analysis results.
- API involved: `POST /api/ai/analyze-resume`.
- Auth involved: protected route.
- Interview questions:
  - Why store resume analysis results in the database?
  - What is the role of `jsonResponse: true` in `callAI()`?

### 8. Skill Gap Analyzer
- What it does: compares resume text or skills against a target role and suggests missing skills, learning resources, and project ideas.
- Why it exists: to help users identify what to learn for a specific job.
- Files:
  - Backend: `Backend/controllers/aiController.ts` (`analyzeSkillGap`).
  - Frontend: `Frontend/src/pages/SkillGapAnalyzer.tsx`, `Frontend/src/services/skillGapService.ts`.
- Backend flow:
  - Receives resumeText, extractedSkills, targetRole.
  - Sends a career-coach prompt to AI.
  - Parses JSON and stores `SkillGap` record.
- Frontend flow:
  - User enters target role and optionally resume text or skills.
  - `analyzeSkillGap()` posts data to `/api/ai/analyze-skill-gap`.
  - The UI shows current skills, missing skills, project ideas, and priority.
- DB interaction:
  - `SkillGap` persists the analysis.
- API involved: `POST /api/ai/analyze-skill-gap`, `POST /api/ai/match-jobs` (alias).
- Auth involved: protected route.
- Interview questions:
  - How does the frontend normalize skill lists?
  - What should happen if AI returns invalid JSON?

### 9. Interview Preparation
- What it does: generates interview questions and evaluates user answers using AI.
- Why it exists: to simulate interview practice and provide feedback.
- Files:
  - Backend: `Backend/controllers/aiController.ts` (`generateInterviewQuestions`, `evaluateAnswer`, `getAIHistory`).
  - Frontend: `Frontend/src/pages/InterviewPractice.tsx`, `Frontend/src/services/aiService.ts`.
- Backend flow:
  - Generates questions with AI prompt structured into technical/behavioral/situational.
  - Creates `InterviewPrep` record.
  - Evaluates answers and updates the record with scores and feedback.
  - `GET /api/ai/history/interview` retrieves recent interview sessions.
- Frontend flow:
  - User enters role/difficulty/resume notes.
  - `generateInterviewQuestions()` posts to `/api/ai/generate-questions`.
  - Answers are submitted to `/api/ai/evaluate-answer`.
  - UI displays feedback.
- DB interaction:
  - `InterviewPrep` stores generated questions, answers, scores, and feedback.
- API involved: `POST /api/ai/generate-questions`, `POST /api/ai/evaluate-answer`, `GET /api/ai/history/interview`.
- Auth involved: protected route.
- Interview questions:
  - Why store interview sessions in the database?
  - How does the backend update scores after evaluating one answer?

### 10. AI Content Enhancement
- What it does: enhances professional summary or job description text for ATS.
- Why it exists: helps users improve content quality quickly.
- Files:
  - Backend: `Backend/controllers/aiController.ts` (`enhanceProfessionalSummary`, `enhanceJobDescription`).
  - Frontend: `Frontend/src/components/professionalSummaryForm.tsx`.
- Backend flow:
  - Accepts `userContent` and sends a prompt to `callAI()`.
  - Returns enhanced text.
- Frontend flow:
  - User clicks enhance on the summary editor.
  - API returns modified copy for clipboard or auto-fill.
- DB interaction: none.
- API involved: `POST /api/ai/enhance-pro-sum`, `POST /api/ai/enhance-job-desc`.
- Auth involved: protected route.
- Interview questions:
  - Why separate `enhance-pro-sum` and `enhance-job-desc` endpoints?
  - What does the frontend do when the AI call fails?

### 11. AI History
- What it does: retrieves history of AI analyses and interview sessions.
- Why it exists: lets users review past results.
- Files:
  - Backend: `Backend/controllers/aiController.ts` (`getAIHistory`).
- Backend flow:
  - `GET /api/ai/history/:type` returns `ResumeAnalysis`, `SkillGap`, or `InterviewPrep` history.
- Frontend flow:
  - `InterviewPractice.tsx` calls history endpoint to display recent sessions.
- DB interaction:
  - Queries user-scoped history records.
- Auth involved: protected route.
- Interview questions:
  - How does `getAIHistory` choose which collection to query?
  - What ordering is used for recent sessions?

---

## 3 — File By File Explanation

### Backend

#### `Backend/server.ts`
- Purpose: entrypoint and server bootstrap.
- Why it exists: configures middleware, routes, CORS, sessions, passport, and starts listening.
- Important functions:
  - `bootstrap()`: connects to DB, configures CORS and parsers, mounts routes.
  - `cors({...})`: allows frontend origins.
  - `session(...)`: sets express-session cookie options.
- Connections: imports routers from `routes/*.ts`, uses `authMiddleware` indirectly by routes.
- Without it: the backend would not start.
- Interview questions:
  - Why is `express.json()` used with a body size limit?
  - What is the purpose of `app.set('trust proxy', 1)` in production?

#### `Backend/configs/db.ts`
- Purpose: MongoDB connection logic.
- Why it exists: central DB initialization and connection logging.
- Important functions:
  - `connectDb()`: reads `MONGO_URI`, configures Mongoose options, attaches event listeners.
- Connections: used in `server.ts` before routes are registered.
- Without it: the app cannot access the database.
- Interview questions:
  - Why does `mongoose.connect()` use `serverSelectionTimeoutMS`?
  - What happens if connection fails?

#### `Backend/configs/passport.ts`
- Purpose: Google OAuth strategy.
- Why it exists: handles login via Google account.
- Important functions:
  - `passport.use(new GoogleStrategy(...))`: validates or creates `User`.
  - `serializeUser` / `deserializeUser`: required by Passport session.
- Connections: used in `server.ts`, and `Backend/routes/authRoutes.ts`.
- Without it: no Google OAuth login.
- Interview questions:
  - What is the difference between session-based OAuth and JWT?
  - Why does the strategy look up user by `googleId` then email?

#### `Backend/configs/multer.ts`
- Purpose: file upload storage and allowed file types.
- Why it exists: safely store uploaded resumes and images.
- Important functions:
  - `createStorage(destination)`: generates unique filename.
  - `resumeFileFilter`: restricts to PDF and DOCX.
  - `resumeUpload`, `imageUpload`: multer middleware instances.
- Connections: used by resume and AI routes.
- Without it: file upload would fail.
- Interview questions:
  - Why use `diskStorage` instead of memory storage?
  - What security checks does `resumeFileFilter` perform?

#### `Backend/models/User.ts`
- Purpose: user schema and password logic.
- Why it exists: persist authentication data.
- Important functions:
  - `UserSchema.pre('save')`: hashes `password` with bcrypt.
  - `comparePassword()`: checks password at login.
- Connections: used by controllers and passport.
- Without it: auth would not work.
- Interview questions:
  - Why is `password` optional in the schema?
  - What does `sparse: true` do for `googleId` index?

#### `Backend/models/Resume.ts`
- Purpose: stored resume structure.
- Why it exists: hold resume content, templates, and upload metadata.
- Fields:
  - `userId`, `title`, `public`, `template`, `accent_color`, structured sections, `uploadedFile`.
- Connections: used by resume endpoints and services.
- Without it: resumes cannot be saved.
- Interview questions:
  - Why store both `full_name` and `fullName`? (flexibility across payload shapes)
  - How does the schema support multiple resume templates?

#### `Backend/models/ResumeAnalysis.ts`
- Purpose: AI analysis result storage.
- Why it exists: persist ATS evaluation results.
- Fields: `score`, `keywordMatchPercentage`, `matchedKeywords`, `missingKeywords`, `sectionFeedback`, `suggestions`, `hiringProbability`.
- Connections: used by AI analysis endpoint.
- Interview questions:
  - What benefit does storing `matchedKeywords` give?

#### `Backend/models/SkillGap.ts`
- Purpose: store skill gap analysis.
- Why it exists: persist user career recommendations.
- Fields: `targetRole`, `currentSkills`, `missingSkills`, `recommendedLearning`, `projectIdeas`, `priority`.
- Connections: AI skill gap endpoint.
- Interview questions:
  - Why index `userId` and `createdAt`?

#### `Backend/models/InterviewPrep.ts`
- Purpose: interview session persistence.
- Why it exists: track generated questions, answers, feedback, scores.
- Fields: `generatedQuestions`, `answers`, `feedback`, `scores`, `role`, `score`.
- Connections: interview AI endpoints.
- Interview questions:
  - How is average interview score computed?

#### `Backend/middlewares/authMiddleware.ts`
- Purpose: JWT validation for protected routes.
- Why it exists: common auth check across endpoints.
- Important functions:
  - `protect()`: extracts Bearer token, verifies with `jsonwebtoken`, sets `req.userId`.
- Connections: used in `routes/*.ts`.
- Without it: any user could access protected APIs.
- Interview questions:
  - Why is `Authorization` header parsed by token prefix?
  - What happens if the JWT is expired?

#### `Backend/controllers/userController.ts`
- Purpose: user CRUD and resume listing endpoints.
- Why it exists: centralize auth-related business logic.
- Important functions:
  - `registerUser()`: create new users with email normalization.
  - `loginUser()`: verify credentials.
  - `getUserById()`: return current user.
  - `getUserResumes()`: list user's resumes.
- Connections: user route definitions.
- Interview questions:
  - Why does register convert email to lowercase?
  - What is the purpose of `select('-password')`?

#### `Backend/controllers/resumeController.ts`
- Purpose: resume CRUD, public preview, file streaming.
- Why it exists: resume-specific request handling.
- Important functions:
  - `createResume()`, `deleteResume()`, `getResumeFile()`, `getResumeById()`, `getPublicResumeById()`, `getPublicResumeFile()`, `updateResume()`.
  - `streamResumeFile()`: handles range requests.
- Connections: resume routes.
- Interview questions:
  - Why clean up old uploaded files when deleting a resume?
  - How does `getResumeFile` differ from `getPublicResumeFile`?

#### `Backend/controllers/aiController.ts`
- Purpose: AI-powered resume and interview services.
- Why it exists: encapsulate all AI prompt logic.
- Important functions:
  - `enhanceProfessionalSummary()`, `uploadResume()`, `analyzeResume()`, `analyzeSkillGap()`, `generateInterviewQuestions()`, `evaluateAnswer()`, `enhanceJobDescription()`, `getAIHistory()`.
- Connections: AI routes, `aiService.ts`, models.
- Interview questions:
  - Why are AI prompts defined with explicit JSON structures?
  - How does `analyzeSkillGap` handle fallback when input is missing?

#### `Backend/services/aiService.ts`
- Purpose: generic AI provider wrapper.
- Why it exists: keep AI call retry and formatting logic in one place.
- Important functions:
  - `callAI()`: sends chat completions to OpenAI/Gemini and optionally requests JSON response.
- Connections: used by `aiController.ts`.
- Interview questions:
  - Why implement retry logic in `callAI()`?
  - What is `response_format: { type: "json_object" }` used for?

### Frontend

#### `Frontend/src/App.tsx`
- Purpose: routes, startup auth refresh, and top-level app shell.
- Why it exists: configure client routing and initial user restoration.
- Important functions:
  - `useEffect()` loads token from localStorage and fetches `/api/users/data`.
  - `Routes` defines SPA paths.
- Connections: page components and Redux dispatch.
- Interview questions:
  - Why use `<Suspense>` around routes?
  - What is the purpose of `dispatch(setLoading(false))`?

#### `Frontend/src/main.tsx`
- Purpose: mount React app and connect Redux.
- Why it exists: entrypoint for Vite.
- Connections: `App`, `store`.
- Interview questions:
  - Why wrap the app with `<Provider store={store}>`?

#### `Frontend/src/app/store.ts`
- Purpose: Redux store setup.
- Why it exists: central state container.
- Connections: `authSlice`.
- Interview questions:
  - What does `ReturnType<typeof store.getState>` do?

#### `Frontend/src/app/features/authSlice.ts`
- Purpose: auth state and actions.
- Why it exists: maintain token/user and loading state.
- Important functions:
  - `login()`: stores token/user and writes token to localStorage.
  - `logout()`: clears auth state.
  - `setLoading()`: controls initial load spinner.
- Connections: used by `App.tsx`, `Login.tsx`, `GoogleSuccess.tsx`.
- Interview questions:
  - Why store auth in Redux rather than component state?
  - Is it safe to store JWT in localStorage?

#### `Frontend/src/configs/api.ts`
- Purpose: axios instance for backend calls.
- Why it exists: central HTTP client configuration.
- Important logic:
  - Request interceptor attaches JWT.
  - Response interceptor clears token on 401.
- Connections: used by all frontend services and pages.
- Interview questions:
  - Why centralize token handling in an interceptor?
  - How would you handle automatic logout on 401 in a larger app?

#### `Frontend/src/pages/Login.tsx`
- Purpose: login and signup UI.
- Why it exists: user authentication entry.
- Important logic:
  - toggles between login/signup.
  - sends API requests to `/api/users/login` or `/api/users/register`.
  - dispatches Redux login action.
- Connections: `authSlice`, `api.ts`, React Router.
- Interview questions:
  - How does `useLocation()` support switching form mode?
  - What user feedback does the page provide?

#### `Frontend/src/pages/GoogleSuccess.tsx`
- Purpose: handle Google OAuth callback.
- Why it exists: receive token from backend and complete login.
- Important logic:
  - reads `token` from URL search params.
  - stores token, fetches user data, dispatches login.
- Connections: `api.ts`, `authSlice`, router.
- Interview questions:
  - Why is this page necessary after OAuth callback?
  - How does it prevent unauthorized access?

#### `Frontend/src/pages/Dashboard.tsx`
- Purpose: workspace overview.
- Why it exists: central dashboard for resume creation and upload.
- Important logic:
  - loads `/api/users/resumes`.
  - creates resumes, deletes resumes, uploads files.
  - navigates to editor or viewer.
- Connections: APIs, toast notifications, page state.
- Interview questions:
  - Why use `useEffectEvent` for data loading?
  - How does it manage create and upload modals?

#### `Frontend/src/pages/ResumeCreator.tsx`
- Purpose: resume editor interface.
- Why it exists: primary resume authoring workspace.
- Important logic:
  - loads resume JSON from `/api/resumes/get/:resumeId`.
  - updates resume via `PUT /api/resumes/update`.
  - manages form sections and preview state.
- Connections: form components, preview component, template selector.
- Interview questions:
  - How does this page compute completion percentage?
  - Why does it support both `skill` and `skills` field names?

#### `Frontend/src/pages/Preview.tsx`
- Purpose: render public resume preview.
- Why it exists: show shared resumes to unauthenticated visitors.
- Important logic:
  - fetches `/api/resumes/public/:resumeId`.
  - handles missing or invalid resumes.
- Connections: `ResumePreview` component.
- Interview questions:
  - What security concerns exist with public preview?

#### `Frontend/src/pages/UploadedResumeViewer.tsx`
- Purpose: display uploaded resume file.
- Why it exists: allow users to inspect uploaded source documents.
- Important logic:
  - loads resume metadata.
  - renders PDF or DOCX via third-party libraries.
  - handles zoom, fullscreen, download.
- Connections: backend file streaming API.
- Interview questions:
  - Why does it set `pdfjs.GlobalWorkerOptions.workerSrc`?

#### `Frontend/src/pages/ATScore.tsx`
- Purpose: resume/ATS scoring workflow.
- Why it exists: let users preview how a resume performs against a job description.
- Important logic:
  - reads file text with `react-pdftotext`.
  - sends resume text to analyze endpoint.
  - displays keyword groups and score.
- Connections: `services/aiService.ts`, `getLatestResumeShortcut()`.
- Interview questions:
  - Why is keyboard shortcut handling included here?

#### `Frontend/src/pages/SkillGapAnalyzer.tsx`
- Purpose: skill gap workflow.
- Why it exists: identify missing skills for a target role.
- Important logic:
  - parses comma-separated skill input.
  - sends role, text, or skills to backend.
  - displays coverage and priority levels.
- Connections: `skillGapService.ts`, `resumeShortcutService.ts`.
- Interview questions:
  - How does it handle both resume text and explicit skills?

#### `Frontend/src/pages/InterviewPractice.tsx`
- Purpose: interview question generation and evaluation.
- Why it exists: help users prepare answers.
- Important logic:
  - generates questions from AI.
  - evaluates individual answers.
  - stores session history and feedback.
- Connections: `aiService.ts`, interview UI state.
- Interview questions:
  - How does the app keep track of current question index?

#### `Frontend/src/services/aiService.ts`
- Purpose: frontend wrapper for AI-related backend API routes.
- Why it exists: simplify calls and normalize responses.
- Important logic:
  - `analyzeResume()`, `generateInterviewQuestions()`, `evaluateAnswer()`.
  - error handling with Axios.
- Connections: page components.
- Interview questions:
  - Why does the frontend use localStorage token instead of Redux token?

#### `Frontend/src/services/skillGapService.ts`
- Purpose: wrapper for skill gap analysis endpoint.
- Why it exists: normalize backend results into typed objects.
- Connections: `SkillGapAnalyzer.tsx`.
- Interview questions:
  - Why are helper normalization functions needed here?

#### `Frontend/src/services/resumeShortcutService.ts`
- Purpose: build quick resume text shortcuts from saved resume data.
- Why it exists: support keyboard shortcut workflows in ATS and skill gap pages.
- Important logic:
  - builds text summary from resume sections.
  - returns fallback if resume has insufficient content.
- Connections: `ATScore.tsx` and `SkillGapAnalyzer.tsx`.
- Interview questions:
  - What is the benefit of storing resume highlights?

#### `Frontend/src/components/*`
- Purpose: reusable UI and form section components.
- Why they exist: separate UI concerns from page logic.
- Key components:
  - `professionalSummaryForm.tsx`, `experienceForm.tsx`, `educationForm.tsx`, `projectForm.tsx`, `skillForm.tsx`, `certificationForm.tsx`, `personalInfoForm.tsx`.
  - `templateSelector.tsx`, `colorPicker.tsx`, `resumePreview.tsx`, `ResumePreviewMockup.tsx`.
  - Dashboard UI: `FeatureHeader.tsx`, `SurfaceCard.tsx`, `ProgressRing.tsx`.
- Interview questions:
  - Why use small reusable form components in the resume editor?
  - How does `ResumePreview` adapt based on template selection?

---

## 4 — Frontend Explanation

### React architecture
- Single-page application with client-side routing.
- Pages are lazily loaded with `React.lazy()` and `<Suspense>` for performance.
- Global auth state in Redux; local component state for page-specific forms.
- Axios API wrapper keeps HTTP concerns separate.

### Component hierarchy
- Root: `App.tsx`.
- Layout page: `Layout.tsx` renders navigation and nested routes.
- Dashboard and workspace pages render specific page-level logic.
- Editor page (`ResumeCreator`) uses forms and preview components.
- Utility components handle repeated UI patterns.

### Routing
- Public routes: `/`, `/login`, `/google-success`, `/view/:resumeId`.
- Protected workspace route structure under `/app`.
- Nested routes: `/app`, `/app/resume-creator/:resumeId`, `/app/ats-score`, `/app/skill-gap-analyzer`, `/app/interview-practice`.
- `BrowserRouter` wraps the app.

### State management
- Redux only for auth state: token, user, loading.
- Persistent token in `localStorage`.
- Component state for forms, analysis results, and UI state.
- `useEffect` loads authenticated user on app start.

### Forms
- Login/signup form in `Login.tsx`.
- Resume update forms in `ResumeCreator` and form components.
- ATS and skill gap page forms use controlled components.
- Interview practice collects answers in state arrays.

### Validation
- Basic required field validation in UI: email/password, resume title.
- Backend validation in controllers checks required body fields.
- File upload validation by multer and controller logic.
- No formal validation library; the app relies on manual checks.

### Hooks used
- `useEffect`: lifecycle side effects and data fetching.
- `useState`: local mutable form state.
- `useMemo`: compute derived values like missing sections or keyword groups.
- `useCallback`: stable callback for shortcut handlers.
- `useEffectEvent`: event callback safety in `Dashboard` and `SkillGapAnalyzer`.
- `useNavigate` / `useParams` / `useLocation`: React Router page flow.

### Why each hook is used
- `useEffect` for fetching data and attaching event listeners.
- `useState` for storing form values, results, loading state.
- `useMemo` to avoid recomputing expensive derived UI data.
- `useCallback` to avoid function recreation across renders.
- `useEffectEvent` to ensure consistent event handler behavior with state updates.

### Reusable components
- Form rows such as `personalInfoForm`, `experienceForm`, `projectForm`.
- `ResumePreview` renders the selected visual template.
- Dashboard cards and feature headers.
- Loader / modal UI patterns.

### UI libraries
- Tailwind CSS for styling.
- Lucide icons for visual controls.
- React Hot Toast for notifications.
- React PDF and docx-preview for document rendering.
- GSAP/SplitType in UI animations (likely in home page, not core logic).

### Performance optimizations
- Lazy-loaded pages with `React.lazy()`.
- Memoization for derived values.
- Axios interceptor reuses token and reduces repeated code.
- `useEffect` dependency arrays avoid unnecessary fetches.
- `ResumeCreator` sets page metadata and preview only on needed loads.

### Interview questions
- What is the role of `useMemo` in this app?
- Why might lazy loading pages improve performance?
- How does the frontend manage authentication without a global user reducer beyond auth?

---

## 5 — Backend Explanation

### Server startup
- `Backend/server.ts` starts the Express app.
- Loads environment variables with `dotenv/config`.
- Connects to MongoDB via `connectDb()`.
- Configures CORS and body parsers.
- Initializes `express-session` and Passport.
- Mounts routers and error handler.
- Starts listening on configured port.

### API routing
- `Backend/routes/userRoute.ts` for user auth and profile.
- `Backend/routes/authRoutes.ts` for Google OAuth.
- `Backend/routes/resumeRoutes.ts` for resume actions.
- `Backend/routes/aiRoutes.ts` for AI features.
- Each router delegates to controller functions.

### Controllers
- Keep request validation, business logic, and response formatting.
- `userController.ts` handles auth and user-specific queries.
- `resumeController.ts` handles resume CRUD and file streaming.
- `aiController.ts` handles content generation and analysis.

### Services
- `aiService.ts` wraps external AI API calls.
- Reduces duplication: all AI prompts go through `callAI()`.
- Supports JSON responses and retry logic.

### Middleware
- `authMiddleware.ts` protects routes with JWT.
- `errorHandler.ts` catches unhandled errors (not yet read but likely exists for central error responses).
- CORS middleware enforces allowed origins.

### Authentication
- JWT tokens signed with `JWT_SECRET`.
- Password hashing with bcrypt in `UserSchema.pre('save')`.
- Google login via Passport OAuth strategy.
- Protected routes require `Authorization: Bearer <token>`.

### Authorization
- `protect` middleware sets `req.userId`.
- Controllers then scope queries to `userId` for resume and AI data.
- Example: `Resume.findOne({ userId, _id: resumeId })`.

### Validation
- Backend checks required request fields before processing.
- Example: `registerUser` checks `name`, `email`, `password`.
- AI controllers check inputs and return 400 for missing data.

### Error handling
- Controllers use try/catch and send status codes.
- Some functions log errors to the console.
- If `req.file` exists with failed upload, cleanup is attempted.

### Logging
- Simple `console.log`/`console.error` calls for startup and errors.
- MongoDB connection logs on connect/disconnect.

### Database communication
- Mongoose models represent collections.
- Queries use `findOne`, `findById`, `create`, `findOneAndUpdate`, `findOneAndDelete`.
- Data is normalized before saving.

### Interview questions
- Why use JWT instead of sessions in this app?
- What are the advantages of controller/service separation?
- How does the backend protect uploaded files from unauthorized access?

---

## 6 — Database

### Database design
- MongoDB document store.
- Collections:
  - `users`
  - `resumes`
  - `resumeanalyses`
  - `skillgaps`
  - `interviewpreps`

### Schema
- `User`: `name`, `email`, `password`, `googleId`, `role`, timestamps.
- `Resume`: `userId`, `title`, `public`, `template`, `accent_color`, structured sections, `uploadedFile` metadata.
- `ResumeAnalysis`: `userId`, `resumeId`, `score`, `keywordMatchPercentage`, `matchedKeywords`, `missingKeywords`, `sectionFeedback`, `suggestions`, `hiringProbability`.
- `SkillGap`: `userId`, `resumeId`, `targetRole`, `currentSkills`, `missingSkills`, `recommendedLearning`, `projectIdeas`, `priority`.
- `InterviewPrep`: `userId`, `resumeId`, `generatedQuestions`, `answers`, `feedback`, `scores`, `role`, `score`.

### Relationships
- `Resume` references `User` via `userId`.
- Analysis collections reference `Resume` and `User`.
- Relationship is mostly one-to-many: one user has many resumes/analyses.

### Indexes
- User indexes on `email` and `googleId`.
- SkillGap and InterviewPrep index `userId` and `createdAt` for sorted history.

### Constraints
- `email` is unique.
- `googleId` is unique sparse.
- `userId` references required presence.

### Primary keys
- MongoDB `_id` for each document.

### Normalization
- The project stores nested resume structure and repeated arrays in the same document. This is denormalized but appropriate for resume data.

### Why each table exists
- `users`: auth and profile.
- `resumes`: core persisted resume content.
- `resumeanalyses`: ATS and AI analysis history.
- `skillgaps`: skill gap recommendations.
- `interviewpreps`: generated questions and answer evaluations.

### Example queries
- Fetch user resumes: `Resume.find({ userId }).sort({ updatedAt: -1 })`.
- Load resume detail: `Resume.findOne({ userId, _id: resumeId })`.
- Create analysis: `ResumeAnalysis.create(...)`.

### Interview questions
- Why use MongoDB instead of SQL for this schema?
- What are the tradeoffs of storing AI results in separate collections?

---

## 7 — Authentication

### Authentication flow
- User submits login/signup form or Google OAuth.
- Backend returns JWT after successful auth.
- Frontend stores JWT in `localStorage`.
- Axios interceptors attach JWT to requests.
- Protected endpoints verify JWT and set `req.userId`.

### Login
- `Login.tsx` sends `email` and `password`.
- `userController.loginUser()` finds user and compares password.
- Returns token and user object.

### Signup
- `Login.tsx` sends `name`, `email`, `password`.
- `userController.registerUser()` checks uniqueness and creates account.
- Password hashing via `bcrypt` middleware.

### Session
- Express `session()` is configured but mainly used for Passport; JWT is the main auth mechanism.

### JWT
- Signed with `JWT_SECRET`.
- `expiresIn: '7d'`.
- Stored on client and used for API auth.

### Cookies
- Session cookie exists for Passport OAuth, but JWT is in Authorization headers.

### Refresh tokens
- Not implemented in this project.

### Password hashing
- `bcrypt.genSalt(10)` and `bcrypt.hash()` in `UserSchema.pre('save')`.
- `comparePassword()` uses `bcrypt.compare()`.

### Role based access
- Minimal role support: `role` field defaults to `user`.
- No enforced role restrictions in code.

### Protected routes
- Any route using `protect` requires valid JWT.
- Examples: resume creation, AI analysis, history.

### Security considerations
- JWT secret fallback warns if unset.
- Email normalized to lowercase.
- `protect` returns 401 for invalid tokens.
- Upload filters and file type checks reduce attack surface.

### Interview questions
- How does the app prevent unauthorized data access?
- What improvements would you make to this auth system?

---

## 8 — API Explanation

### User APIs
- `POST /api/users/register`
  - Body: `{ name, email, password }`
  - Response: token, user
  - Validation: required fields, unique email
- `POST /api/users/login`
  - Body: `{ email, password }`
  - Response: token, user
- `GET /api/users/data`
  - Protected
  - Response: current user object
- `GET /api/users/resumes`
  - Protected
  - Response: list of resume metadata

### Auth APIs
- `GET /api/auth/google`
  - Starts Google OAuth.
- `GET /api/auth/google/callback`
  - Callback returns JWT and redirects to frontend.

### Resume APIs
- `POST /api/resumes/create`
  - Protected
  - Body: `{ title }`
  - Creates new blank resume.
- `PUT /api/resumes/update`
  - Protected
  - Body: `resumeId`, `resumeData`, optional image file
  - Updates resume document.
- `DELETE /api/resumes/delete/:resumeId`
  - Protected
  - Deletes resume and uploaded file.
- `GET /api/resumes/get/:resumeId`
  - Protected
  - Returns resume JSON.
- `GET /api/resumes/file/:resumeId`
  - Protected
  - Streams uploaded resume file.
- `GET /api/resumes/public/:resumeId`
  - Public
  - Returns public resume JSON.
- `GET /api/resumes/public/file/:resumeId`
  - Public
  - Streams public resume file.

### AI APIs
- `POST /api/ai/enhance-pro-sum`
  - Protected
  - Body: `{ userContent }`
  - Returns enhanced summary.
- `POST /api/ai/enhance-job-desc`
  - Protected
  - Body: `{ userContent }`
  - Returns enhanced experience text.
- `POST /api/ai/upload-resume`
  - Protected
  - Multipart form with `resume` file.
  - Parses resume with AI and stores structured `Resume`.
- `POST /api/ai/analyze-resume`
  - Protected
  - Body: `{ resumeText, jobDescription, resumeId? }`
  - Returns analysis and stores `ResumeAnalysis`.
- `POST /api/ai/analyze-skill-gap`
  - Protected
  - Body: `{ resumeText?, extractedSkills?, targetRole, resumeId? }`
  - Returns skill gap analysis and stores `SkillGap`.
- `POST /api/ai/match-jobs`
  - Protected
  - Same as analyze-skill-gap.
- `POST /api/ai/generate-questions`
  - Protected
  - Body: `{ resumeText?, role, difficultyLevel?, resumeId? }`
  - Creates interview questions and stores session.
- `POST /api/ai/evaluate-answer`
  - Protected
  - Body: `{ question, answer, role?, interviewId?, questionIndex? }`
  - Evaluates answer and updates `InterviewPrep`.
- `GET /api/ai/history/:type`
  - Protected
  - `:type` can be `resume-analysis`, `skill-gap`, `job-match`, or `interview`
  - Returns history records.

### Validation and error cases
- Missing fields return 400.
- Unauthorized requests return 401.
- Not found resources return 404.
- AI JSON parse failure returns 502 in some cases.

### Business logic
- Resume upload uses AI parsing and falls back to file cleanup when invalid.
- Resume analysis stores results for later review.
- Skill gap analysis uses trimmed role and current/missing skills.
- Interview evaluation updates existing session scores.

### Interview questions
- How does the backend differentiate public vs private resume access?
- Why is `resumeId` optional in some AI routes?

---

## 9 — Code Flow

### User logs in
1. User enters email/password in `Frontend/src/pages/Login.tsx`.
2. `handleSubmit` sends `POST /api/users/login` via `api.post()`.
3. Backend `loginUser()` finds user and calls `comparePassword()`.
4. If valid, backend returns JWT and user data.
5. Frontend dispatches `login()` action and stores token in localStorage.
6. `App.tsx` may fetch `/api/users/data` to keep current user loaded.
7. UI navigates to `/app`.

### User uploads a file
1. User picks file on `Dashboard.tsx` upload form.
2. FormData is created and posted to `/api/ai/upload-resume`.
3. Backend multer receives file into `uploads/resumes/`.
4. `uploadResume()` extracts text with `pdf-parse` or `mammoth`.
5. AI parses text into JSON structure.
6. `Resume.create()` saves parsed data and `uploadedFile` metadata.
7. Frontend receives `resumeId` and navigates to `/app/resume-viewer/:resumeId`.

### User edits data
1. `ResumeCreator.tsx` loads `GET /api/resumes/get/:resumeId`.
2. Backend returns stored resume object.
3. User edits forms in `personalInfoForm`, `experienceForm`, etc.
4. On save, frontend sends `PUT /api/resumes/update` with `resumeData`.
5. `updateResume()` updates MongoDB document and uploads image if present.
6. Frontend receives updated resume and shows feedback.

### User deletes data
1. Dashboard delete button confirms action.
2. Sends `DELETE /api/resumes/delete/:resumeId`.
3. Backend deletes document and any stored uploaded file.
4. Frontend removes resume from local list.

### User searches / analysis
1. ATS page collects resume text or file and job description.
2. Sends request to `/api/ai/analyze-resume`.
3. Backend AI controller calls `callAI()`.
4. AI returns analysis JSON.
5. Backend stores `ResumeAnalysis` and returns result.
6. Frontend renders score, strengths, missing keywords.

---

## 10 — Design Decisions

### Why React
- Fast single-page experience.
- Component-driven UI matches editable resume sections.
- Easy to integrate front-end routing and lazy loading.

### Why this backend
- Node + Express is lightweight and easy to pair with JavaScript/TypeScript.
- Good fit for API-first applications and file upload handling.

### Why this database
- MongoDB matches the document-oriented resume structure.
- Flexible enough for resume sections and AI result schemas.

### Why this ORM
- Mongoose provides schema definition, validation, and query helpers.
- Useful for TypeScript typing and pre-save hooks.

### Why these libraries
- `axios`: HTTP client with interceptors.
- `react-router-dom`: SPA routing.
- `react-hot-toast`: user feedback.
- `multer`: file uploads.
- `bcrypt`: password hashing.
- `jsonwebtoken`: auth.
- `passport-google-oauth20`: OAuth.

### Tradeoffs
- MongoDB is easier to adapt but less transactional than SQL.
- JWT in localStorage is simpler but has XSS risk.
- Manual validation is less rigorous than schema libraries.

### Advantages
- Fast prototyping with JS/TS stack.
- AI features add differentiation.
- Resume builder and analytics in one product.

### Disadvantages
- No refresh tokens or strong session management.
- File storage on local disk may not scale in cloud.
- AI prompt dependency introduces external reliability risk.

### Better alternatives
- Use Prisma if SQL DB required.
- Use Redis or CDN for uploaded files and caching.
- Add stronger validation with Zod/Joi.
- Move auth to refresh-token flow.

---

## 11 — Security

### Authentication
- JWT-based auth.
- `protect` verifies tokens.
- Passwords hashed with bcrypt.

### Authorization
- Controllers scope queries with `userId`.
- Private resume routes require owner match.

### Input validation
- Backend checks required fields.
- Multer filters file uploads.
- Frontend performs required field checks.

### SQL Injection prevention
- Not applicable; MongoDB is used, but injection is still prevented by query construction.
- Controllers avoid raw string interpolation in queries.

### XSS prevention
- Frontend UI displays user content carefully.
- No direct HTML injection from user data except within preview components.

### CSRF
- The app uses JWT in headers, which reduces CSRF risk compared to cookies.
- No CSRF tokens are implemented.

### CORS
- Backend CORS allows frontend origins from env.
- Credentials enabled for session-based OAuth flows.

### Rate limiting
- Not implemented.

### Password storage
- Stored hashed with bcrypt.
- Password is optional for Google users.

### Environment variables
- Used for DB URI, secrets, API keys, frontend URL.
- `dotenv/config` loads them.

### Secrets
- `JWT_SECRET`, `SESSION_SECRET`, `GEMINI_API_KEY` or `OPENAI_API_KEY`.
- Not hardcoded except fallback values.

### File upload security
- Multer limits file size and type.
- Uploaded files stored with generated unique names.
- File streaming checks existence.

### Interview questions
- What is the XSS risk of storing resume text in MongoDB?
- Why is JWT safer than cookies for this API design?

---

## 12 — Performance

### Caching
- No explicit caching.
- Could benefit from caching AI results or resume lookups.

### Pagination
- Not implemented; resume list displays all saved resumes.

### Lazy loading
- `React.lazy()` loads pages on demand.
- `Suspense` shows loader while pages load.

### Memoization
- `useMemo()` for computed values.
- `useCallback()` for event handlers.

### Database optimization
- Indexes on `email`, `googleId`, and user history collections.
- Query by `userId` for fast filtered access.

### Image optimization
- User profile images uploaded via ImageKit.
- `imageKit.files.upload` transformation resizes and optionally removes background.

### Bundle optimization
- Vite handles build optimization and splitting.
- Lazy-loaded React routes reduce initial bundle.

### Possible bottlenecks
- AI API latency.
- Large resume file extraction.
- Local file streaming for many users.

### How to improve performance
- Add server-side caching for frequent AI responses.
- Use database pagination for resume history.
- Move uploads to cloud storage (S3, CDN).
- Add background jobs for expensive AI tasks.

### Interview questions
- Why is lazy loading useful for this app?
- How would you add pagination to the dashboard?

---

## 13 — Deployment

### Deployment architecture
- Frontend deployed as static assets from Vite build.
- Backend deployed as Node/Express server.
- MongoDB hosted separately.

### Frontend deployment
- `npm run build` bundles static files.
- Likely hosted on Vercel, Netlify, or static file server.

### Backend deployment
- `npm run build` compiles TypeScript.
- `node dist/server.js` runs API.
- Could deploy to Heroku, Render, or cloud VM.

### Environment variables
- `MONGO_URI`, `JWT_SECRET`, `SESSION_SECRET`, `OPENAI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FRONTEND_URL`, `GOOGLE_CALLBACK_URL`.

### Production build
- Backend transpiles TypeScript.
- Frontend build is optimized by Vite.

### CI/CD
- Not defined in repo; could add GitHub Actions.

### Scaling
- Use stateless backend with cloud storage for uploads.
- MongoDB Atlas for database scaling.
- Separate AI calls into asynchronous job queue if traffic spikes.

### Interview questions
- How would you deploy this app to production?
- What changes are needed to scale file uploads?

---

## 14 — Libraries

### Backend dependencies
- `express`: web server.
- `mongoose`: MongoDB modeling.
- `bcrypt`: secure hashing.
- `jsonwebtoken`: JWT handling.
- `passport` + `passport-google-oauth20`: Google login.
- `multer`: file uploads.
- `pdf-parse`, `mammoth`: file parsing.
- `@imagekit/nodejs`: image uploads.
- `openai`: AI client.
- `dotenv`: env vars.

### Frontend dependencies
- `react`, `react-dom`: UI framework.
- `react-router-dom`: routing.
- `@reduxjs/toolkit`, `react-redux`: state management.
- `axios`: HTTP client.
- `tailwindcss`: styling.
- `react-hot-toast`: notifications.
- `pdfjs-dist`, `react-pdf`: PDF rendering.
- `docx-preview`: DOCX rendering.
- `lucide-react`: icons.
- `gsap`, `split-type`: animations.

### Alternatives
- Could use Next.js instead of Vite + React Router.
- Could use Prisma or TypeORM instead of Mongoose.
- Could use Supabase/Auth0 for auth.
- Could use Zod for schema validation.

### Why chosen
- Simple developer experience with JS/TS.
- Rapid UI development with Tailwind.
- Flexibility for AI features.

### Interview questions
- Why choose Mongoose over Prisma?
- Why use Axios instead of fetch?

---

## 15 — Interview Preparation

### Beginner questions
1. What is the main purpose of Resumix?
   - Answer: It helps build resumes, analyze ATS fit, identify skill gaps, and practice interviews.
   - Common mistake: Saying it is only a resume builder.
   - Interviewer expects: mention the combined workflow and AI features.
2. How does the app authenticate users?
   - Answer: Email/password login and Google OAuth, using JWT tokens for API requests.
   - Mistake: Saying it uses sessions only.
   - Expect: mention `authMiddleware` and `localStorage` token.
3. What is the role of `Frontend/src/configs/api.ts`?
   - Answer: It creates an axios instance and attaches JWT to requests.
4. How is a resume created?
   - Answer: `POST /api/resumes/create` creates a blank resume document.
5. What is `Backend/models/Resume.ts` used for?
   - Answer: Defines the schema for a resume and its sections.
6. Why is `bcrypt` used?
   - Answer: To hash passwords before saving to the DB.
7. What does `useEffect` do in `App.tsx`?
   - Answer: Loads user data if token exists.
8. What is `useMemo` used for in the frontend?
   - Answer: Avoid recomputing derived state like missing sections or keyword groups.
9. Why are there separate `routes/` and `controllers/` folders?
   - Answer: Routes map endpoints; controllers contain the logic.
10. How does the app store the JWT token?
    - Answer: In `localStorage` and Redux state.
11. What is `Frontend/src/pages/Preview.tsx` for?
    - Answer: Public resume preview without login.
12. What file types can be uploaded for resumes?
    - Answer: PDF and DOCX.
13. What backend library parses PDF text?
    - Answer: `pdf-parse`.
14. What backend library parses DOCX files?
    - Answer: `mammoth`.
15. What does `Frontend/src/services/skillGapService.ts` do?
    - Answer: Calls skill gap AI endpoint and normalizes the response.
16. Where is the AI prompt logic located?
    - Answer: `Backend/controllers/aiController.ts`.
17. What is `Backend/configs/passport.ts` for?
    - Answer: Google OAuth strategy.
18. What does `protect` middleware check?
    - Answer: Valid JWT token.
19. What database is used?
    - Answer: MongoDB.
20. Why does the backend use TypeScript?
    - Answer: Static typing and safer code.
21. How does the app upload profile images?
    - Answer: Via `imageUpload` multer middleware and ImageKit.
22. What is the purpose of `ResumeAnalysis`?
    - Answer: Store ATS analysis results.
23. What page shows ATS scoring?
    - Answer: `ATScore.tsx`.
24. Where is global auth state stored?
    - Answer: Redux `authSlice`.
25. Why is `React.lazy()` used?
    - Answer: To lazy-load pages and reduce initial bundle size.
26. How does the app handle 401 errors from the backend?
    - Answer: Axios response interceptor removes token.
27. What happens when `uploadResume()` fails to parse text?
    - Answer: It deletes the uploaded file and returns an error.
28. What is the `public` field in `Resume`?
    - Answer: Controls whether resume can be viewed publicly.
29. How can a user see uploaded file content?
    - Answer: `UploadedResumeViewer.tsx` renders PDF/DOCX.
30. What is stored in `InterviewPrep`?
    - Answer: Generated questions, answers, feedback, and scores.

### Intermediate questions
1. Explain the API flow for editing a resume.
   - Answer: `GET /api/resumes/get/:resumeId`, load data, edit state, `PUT /api/resumes/update` with resumeData.
   - Mistake: Ignoring the image upload path.
   - Expect: mention `findOneAndUpdate` and `resumeData` JSON parsing.
2. How does `callAI()` handle retry logic?
   - Answer: It retries up to `maxRetries` with delays on failure.
3. Why does the backend request `jsonResponse` from AI?
   - Answer: To get machine-readable structured JSON.
4. What are the possible user inputs to the skill gap analyzer?
   - Answer: resume text and/or extracted skills plus a target role.
5. Why does `getLatestResumeShortcut()` fetch saved resume data?
   - Answer: To provide quick autofill for ATS and skill gap workflows.
6. How does the backend map AI JSON to `ResumeAnalysis`?
   - Answer: It normalizes arrays and nested fields before creating the document.
7. What is the security role of `sameSite: 'lax'` in session cookies?
   - Answer: It mitigates CSRF for cookie-based sessions.
8. Why does the backend use `express.urlencoded()`?
   - Answer: To parse form-encoded body payloads from multipart requests.
9. How is the Google OAuth callback handled?
   - Answer: Passport authenticates, user is created or updated, then JWT is generated and redirect occurs.
10. What does the `uploadedFile` object store?
    - Answer: originalName, storedName, storagePath, mimeType, extension, size.
11. Why does `ResumeUploader` support inline file streaming?
    - Answer: So the browser can preview documents without downloading them.
12. What are the main reasons to normalize resume fields after AI parse?
    - Answer: AI output can vary; normalization ensures consistent arrays and field names.
13. Why is `UserSchema.pre('save')` conditional on `isModified('password')`?
    - Answer: To avoid rehashing when user updates other fields.
14. How does `updateResume()` integrate ImageKit?
    - Answer: It uploads images to ImageKit and sets `personal_info.image` URL.
15. What is the purpose of `FrontEnd/src/lib/site.ts`?
    - Answer: Stores site metadata and feature definitions.
16. Describe the folder structure tradeoff between `routes` and `controllers`.
    - Answer: Separation improves organization and testability.
17. How does the app handle public resume access differently from private access?
    - Answer: It omits auth and only fetches resumes with `public: true`.
18. What might cause `GET /api/users/data` to fail on app startup?
    - Answer: Invalid token or expired JWT.
19. How are missing keyword groups displayed in ATS results?
    - Answer: The frontend maps nested AI response groups into UI sections.
20. Why does `Login.tsx` use `useLocation()` to choose signup/login mode?
    - Answer: It can respect query param state and render correct form.
21. What is an advantage of using `openai` library for AI calls?
    - Answer: It abstracts HTTP requests and supports models/response formats.
22. Why is `session()` configured if JWT is used?
    - Answer: For Passport Google OAuth session support.
23. What is `Backend/middlewares/errorHandler.ts` likely doing?
    - Answer: catches errors and returns consistent JSON error responses.
24. How would you add a second resume template?
    - Answer: Add a new template component, extend `Resume` schema if needed, and support template selection.
25. What frontend component renders the actual resume layout?
    - Answer: `ResumePreview.tsx` and template components.
26. How does the app avoid showing stale analysis data?
    - Answer: Each analysis request fetches fresh backend data; frontend state resets per run.
27. Why are `currentSkills` and `missingSkills` both arrays?
    - Answer: To compare what the user has vs needs.
28. What does `Resume.findOneAndDelete()` return?
    - Answer: The deleted document for cleanup.
29. How is `role` passed through interview evaluation?
    - Answer: It is included in the evaluation prompt for context.
30. Why might an AI call return invalid JSON and how is that handled?
    - Answer: Because LLM output is not deterministic; code catches parse failures and returns an error.

### Advanced questions
1. If you were to add refresh tokens, where would you change the backend?
   - Answer: Add persistent refresh token storage in `User` or separate collection, new `/refresh` endpoint, issue short-lived access tokens with long-lived refresh token cookie.
2. How would you implement pagination for `/api/users/resumes`?
   - Answer: Accept `page` and `limit`, use `skip` and `limit` in Mongoose query, return total count.
3. How could you prevent AI prompt injection from user-supplied `resumeText`?
   - Answer: Sanitize input, separate prompt instructions from user data, and validate AI response format.
4. Why is `Resume` schema mixed with underscore and camelCase? Is this a code smell?
   - Answer: It supports AI output variability; ideally normalize to one consistent schema.
5. How would you move uploaded files to S3?
   - Answer: Replace multer storage with S3 storage, save S3 keys/URLs in `uploadedFile`, update streaming endpoint.
6. How can you make AI calls asynchronous and non-blocking?
   - Answer: Queue requests with Bull or RabbitMQ and return progress via WebSockets or polling.
7. What are the security implications of storing JWT in localStorage?
   - Answer: XSS can steal tokens; a safer alternative is httpOnly cookies.
8. How do you debug a failing `getResumeFile` range request?
   - Answer: Validate headers, check file path, confirm `Content-Range` semantics, and ensure byte range bounds.
9. How would you improve schema validation beyond manual checks?
   - Answer: Use Zod or Joi in backend and maybe runtime checks in frontend.
10. What is the tradeoff of storing AI results in MongoDB instead of caching them in Redis?
    - Answer: Persistence vs speed; DB stores history, cache would be faster but ephemeral.
11. If AI returns invalid JSON, what is the safest fallback? 
    - Answer: Return an error and ask user to try again or use a simpler prompt.
12. How would you add role-based authorization to the app?
    - Answer: Add `role` checks in `protect` or controller middleware and restrict certain endpoints.
13. What is a better architecture for the resume editor if it grows larger?
    - Answer: Use feature-based modules, custom hooks, and form libraries like React Hook Form.
14. How would you implement file upload progress feedback?
    - Answer: Use Axios `onUploadProgress` callbacks.
15. How do AI prompt engineering choices affect results?
    - Answer: Clear constraints and JSON schemas reduce hallucinations.
16. How would you secure the public resume endpoint against enumeration?
    - Answer: Use unguessable IDs or tokenized share links.
17. What happens if MongoDB goes down while a user is editing? 
    - Answer: API requests fail; UI should show an error and possibly offer offline saving.
18. Why use `findOneAndUpdate()` instead of `updateOne()`?
    - Answer: It returns the updated document if needed.
19. How would you add unit tests for the backend?
    - Answer: Use Jest and Supertest to test controllers and middleware.
20. How could you move AI prompt templates out of controller code?
    - Answer: Store them in separate prompt modules or config files.
21. What is the effect of `secure: isProduction` for cookies?
    - Answer: Cookies only transmit over HTTPS in production.
22. Why is `express-session` still configured if the API uses JWT?
    - Answer: For Passport OAuth callback compatibility.
23. How could you add better observability to the backend?
    - Answer: Add structured logs, metrics, and request tracing.
24. How would you prevent corrupted resume upload files from filling disk? 
    - Answer: Run file cleanup after failure and use storage quotas.
25. What is the significance of `maxPoolSize` in MongoDB connection options?
    - Answer: It limits concurrent connections.
26. How can you reduce AI latency for repeated analysis? 
    - Answer: Cache results or precompute for similar triggers.
27. How would you load user state without `localStorage` on initial app start?
    - Answer: Use cookies or server-side session, or refresh token flow.
28. How does `serializeUser()` affect OAuth? 
    - Answer: It controls session serialization for Passport.
29. Why might `api.interceptors.response` remove token on 401? 
    - Answer: To force re-authentication after expiry.
30. How would you implement soft deletion for resumes?
    - Answer: Add `deletedAt` flag instead of removing the document.

---

## 16 — Deep Technical Questions

- Why use Context over Redux? In this app, Redux is only used for auth; Context could also store auth and avoid external state management.
- Why JWT? Because it is stateless and works well across frontend-backend APIs.
- Why bcrypt? It is a secure hashing algorithm resistant to brute-force.
- Why Prisma? Not used here, but Prisma would be good for SQL and type-safe queries.
- Why PostgreSQL? Not used here; MongoDB is easier for flexible document schemas.
- Why use middleware? Because it centralizes authentication, error handling, and request parsing.
- How does authentication actually work? The frontend sends a JWT token in Authorization header, backend verifies it and attaches user context.
- How does `useEffect` work internally? It schedules side effects after render and re-runs when dependencies change.
- What happens after clicking Login? React submits form, sends request to backend, receives token, stores it, updates state, and redirects.
- Explain browser rendering. React diffing updates the virtual DOM, reconciles changes, and patches the actual DOM.
- Explain event loop in context of this project. Browser events, async API calls, and promise resolutions run on the task and microtask queues.

---

## 17 — HR + Project Presentation

### Tell me about yourself.
- I built Resumix, a full-stack AI-powered career workflow platform that helps users build resumes, analyze ATS fit, identify skill gaps, and practice interviews.
- I focused on integrating AI with practical UI flows and secure auth.

### Explain your project.
- Resumix is a SaaS-style resume workspace with resume authoring, upload parsing, ATS analysis, skill gap recommendations, and interview prep.
- The frontend is React + Vite + Tailwind; the backend is Node/Express + MongoDB.

### Walk me through your architecture.
- React SPA handles routes and UI.
- Axios communicates with backend APIs.
- Express controllers manage business logic.
- Mongoose stores user/resume/AI data.
- AI prompts call OpenAI/Gemini for structured analysis.

### What was your biggest challenge?
- Integrating AI workflows with file upload parsing and making sure resume data remained consistent across user-edited and AI-parsed sources.

### What did you learn?
- How to architect a full-stack product with reusable API layers, auth, and AI.
- How to manage frontend state and form complexity in a resume editor.

### If rebuilding today what would you change?
- Add refresh token auth.
- Move file storage to cloud.
- Add schema validation with Zod.
- Make AI calls asynchronous and cache results.

### Future improvements.
- Add PDF export and resume download.
- Add pagination and dashboards.
- Add full audit trail and sharing controls.
- Add stronger validation and test coverage.

---

## 18 — Mock Interview

I am ready to ask questions one at a time. Open the file and use it as your review guide.

---

## 19 — Cheat Sheet

### Architecture
- React SPA frontend.
- Express backend.
- MongoDB with Mongoose.
- JWT auth plus Google OAuth.
- AI via OpenAI/Gemini.

### Folder structure
- `Backend/`: API server.
- `Frontend/`: React app.

### API summary
- `POST /api/users/register`
- `POST /api/users/login`
- `GET /api/users/data`
- `POST /api/resumes/create`
- `PUT /api/resumes/update`
- `POST /api/ai/analyze-resume`
- `POST /api/ai/analyze-skill-gap`
- `POST /api/ai/generate-questions`

### Database summary
- User, Resume, ResumeAnalysis, SkillGap, InterviewPrep.

### Authentication summary
- JWT header auth.
- Password hashing.
- Google OAuth callback.

### Important React concepts
- `useEffect` for data fetch.
- `useMemo` for derived state.
- lazy loading pages.
- controlled forms.

### Important backend concepts
- middleware separation.
- controller routing.
- Mongoose models.
- AI service abstraction.

### Common mistakes
- Storing JWTs unsafely.
- Trusting AI output without validation.
- Leaving upload file paths exposed.
- Not scoping queries by user.
