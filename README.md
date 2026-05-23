# VedaAI - AI Assessment Creator

A full-stack AI-powered assessment creation platform that allows teachers to create assignments, generate structured question papers using AI, and download them as PDFs.

## Features

- **Assignment Creation**: Multi-step form with file upload, due date, question types configuration, and additional instructions
- **AI Question Generation**: Uses OpenAI GPT-4o-mini to generate structured question papers with sections, difficulty levels (Easy/Moderate/Hard), and marks
- **Real-time Updates**: WebSocket-powered live status updates during AI generation
- **Question Paper View**: Beautifully structured output matching real exam paper format with student info section, sections, and difficulty badges
- **PDF Download**: Export generated question papers as properly formatted PDFs
- **Answer Key**: Toggle to view/hide detailed answer key
- **Background Jobs**: BullMQ queue for reliable AI generation processing
- **Redis Caching**: Job state management and caching

## Tech Stack

### Frontend
- React 19 + TypeScript + Vite
- Tailwind CSS + shadcn/ui components
- Zustand for state management
- Socket.IO client for real-time updates
- html2canvas + jsPDF for PDF generation
- Lucide React icons

### Backend
- Node.js + Express + TypeScript
- MongoDB (Mongoose ODM)
- Redis (ioredis)
- BullMQ (job queues)
- Socket.IO (WebSocket server)
- OpenAI API (GPT-4o-mini)

## Architecture

```
Frontend (React + Zustand)
    |
    | HTTP / WebSocket
    v
Backend (Express + TypeScript)
    |
    |-- API Routes (/api/assignments, /api/question-papers)
    |-- Socket.IO (real-time job updates)
    |-- BullMQ Worker (AI generation jobs)
    |
    v
Services
    |-- MongoDB (assignments, question papers)
    |-- Redis (job queue, caching)
    |-- OpenAI (question generation)
```

## Flow

1. Teacher creates assignment via frontend form (with validation)
2. Assignment saved to MongoDB with status "draft"
3. AI generation triggered -> Job added to BullMQ queue
4. Assignment status updated to "generating"
5. Worker processes the job:
   - Calls OpenAI API with structured prompt
   - Parses JSON response
   - Saves structured question paper to MongoDB
   - Emits WebSocket events for progress updates
6. Frontend receives real-time updates via Socket.IO
7. Question paper displayed in structured format
8. Teacher can download PDF or regenerate

## Project Structure

```
/mnt/agents/output/app/
├── src/                          # Frontend React app
│   ├── components/
│   │   └── Layout.tsx            # App layout with sidebar
│   ├── pages/
│   │   ├── AssignmentsList.tsx   # Assignment list page
│   │   ├── CreateAssignment.tsx  # Multi-step creation form
│   │   └── QuestionPaperView.tsx # Generated paper display
│   ├── store/
│   │   └── useStore.ts           # Zustand state management
│   ├── hooks/
│   │   └── useSocket.ts          # WebSocket hook
│   ├── lib/
│   │   └── api.ts                # API client
│   ├── types/
│   │   └── index.ts              # TypeScript types
│   └── App.tsx                   # Routes
├── server/                       # Backend Node.js app
│   ├── src/
│   │   ├── index.ts              # Express server entry
│   │   ├── config.ts             # Environment config
│   │   ├── models/
│   │   │   ├── Assignment.ts     # Assignment schema
│   │   │   └── QuestionPaper.ts  # Question paper schema
│   │   ├── routes/
│   │   │   ├── assignment.ts     # Assignment API routes
│   │   │   └── questionPaper.ts  # Question paper routes
│   │   ├── services/
│   │   │   ├── redis.ts          # Redis connection
│   │   │   ├── queue.ts          # BullMQ queue
│   │   │   ├── ai.ts             # OpenAI integration
│   │   │   └── socket.ts         # Socket.IO setup
│   │   └── worker.ts             # BullMQ worker
│   ├── dist/                     # Compiled backend JS
│   └── package.json
├── dist/                         # Frontend build output
└── package.json
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/assignments | List all assignments |
| POST | /api/assignments | Create new assignment |
| GET | /api/assignments/:id | Get single assignment |
| PUT | /api/assignments/:id | Update assignment |
| DELETE | /api/assignments/:id | Delete assignment |
| POST | /api/assignments/:id/generate | Trigger AI generation |
| GET | /api/question-papers/by-assignment/:id | Get question paper |

## Environment Variables

Create a `.env` file in `/server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vedaai
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=your_openai_api_key
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

## Running Locally

### Prerequisites
- Node.js 20+
- MongoDB running locally or MongoDB Atlas
- Redis running locally or Redis Cloud

### Start Development Servers

```bash
# Install dependencies
cd /mnt/agents/output/app
npm install
cd server && npm install

# Start both frontend and backend
cd /mnt/agents/output/app
npm run dev
```

Frontend: http://localhost:3000
Backend API: http://localhost:5000

### Production Build

```bash
# Build both frontend and backend
npm run build

# Start production server
npm start
```

## Deployment

The application is deployed as a full-stack Node.js application. The backend Express server serves the frontend static files in production mode.

## Bonus Features

- PDF export with proper formatting using html2canvas + jsPDF
- Real-time WebSocket updates during AI generation
- Progress bar showing generation status
- Answer key toggle
- Mobile responsive design
- Form validation with error messages

## Assignment Requirements Coverage

| Requirement | Status |
|------------|--------|
| Assignment Creation form with validation | Done |
| File upload support | Done (UI ready) |
| Due date, question types, marks | Done |
| Additional instructions | Done |
| Zustand state management | Done |
| WebSocket real-time updates | Done |
| AI Question Generation with structured prompt | Done |
| Sections (A, B, etc.) | Done |
| Difficulty tags (Easy/Moderate/Hard) | Done |
| Marks per question | Done |
| Node.js + Express + TypeScript backend | Done |
| MongoDB for data storage | Done |
| Redis for caching/job state | Done |
| BullMQ for background jobs | Done |
| WebSocket for real-time updates | Done |
| Structured output page | Done |
| Student info section | Done |
| Question sections with hierarchy | Done |
| PDF download | Done (Bonus) |
| Action bar (Regenerate) | Done (Bonus) |
| Difficulty badges | Done (Bonus) |
