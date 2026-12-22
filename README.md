# 📂 Simple File Management System (Notes App)

A full-stack web app for managing text notes with full **CRUD** (Create, Read, Update, Delete).

- **Frontend:** Vue 3 (Composition API) + Vite + Tailwind CSS
- **Backend:** Node.js + Express (RESTful API)
- **Database:** MySQL
- **Bonus:** Dockerfile + docker-compose

🔗 **Live demo:** https://notes-app-production-087c1776.up.railway.app

---

## ✨ Features

- ✍️ **Create** a note with a title and content
- 📋 **View** all notes in a responsive card grid (newest / last-edited first)
- 🔄 **Update** an existing note
- 🗑️ **Delete** a note with a confirmation dialog
- 🔍 Search notes by title or content (debounced)
- ✅ Validation on both frontend and backend (required fields, max lengths)
- ⏳ Loading skeletons, empty state, error state with retry, and toast messages
- 📱 Fully responsive (mobile, tablet, desktop), keyboard-friendly (Esc closes dialogs)
- 🎨 Black & white UI with staggered card animations, hover effects, animated modals and toasts (respects "reduce motion")

---

## 🗂️ Project Structure

```
notes-app/
├── backend/
│   ├── src/
│   │   ├── server.js        # Entry point: connects to DB, creates table, starts server
│   │   ├── app.js           # Express app (middleware, routes, error handling)
│   │   ├── db.js            # MySQL connection pool + table creation
│   │   └── routes/notes.js  # CRUD routes + validation
│   ├── test/notes.test.js   # API integration tests (node:test)
│   ├── schema.sql           # Optional manual SQL schema
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.vue                     # Main page: state, list, search
│   │   ├── api.js                      # fetch wrapper (async/await)
│   │   └── components/
│   │       ├── NoteCard.vue            # One note card
│   │       ├── NoteFormModal.vue       # Create / edit form
│   │       └── ConfirmDialog.vue       # Delete confirmation
│   └── vite.config.js                  # Proxies /api to the backend in dev
├── Dockerfile
├── docker-compose.yml
└── package.json                        # Root scripts (build / start for deployment)
```

---

## 🔌 REST API

Base URL: `/api`

| Method | Endpoint           | Description                         | Body                         |
| ------ | ------------------ | ----------------------------------- | ---------------------------- |
| GET    | `/notes`           | List all notes (`?search=` optional) | –                            |
| GET    | `/notes/:id`       | Get one note                         | –                            |
| POST   | `/notes`           | Create a note                        | `{ "title": "", "content": "" }` |
| PUT    | `/notes/:id`       | Update a note                        | `{ "title": "", "content": "" }` |
| DELETE | `/notes/:id`       | Delete a note                        | –                            |
| GET    | `/health`          | Server + database health check       | –                            |

Responses: `201` on create, `204` on delete, `400` for validation errors (with a `details` object per field), `404` when a note doesn't exist.

**Database table**

```sql
notes (id INT PK AUTO_INCREMENT, title VARCHAR(255), content TEXT,
       created_at TIMESTAMP, updated_at TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
```

The table is created automatically when the server starts.

---

## 🚀 Running Locally

### Prerequisites
- Node.js 18+
- MySQL 8 running locally (or use Docker below)

### 1. Create the database
```sql
CREATE DATABASE notes_app;
```

### 2. Backend
```bash
cd backend
cp .env.example .env      # then edit DB_USER / DB_PASSWORD
npm install
npm run dev               # http://localhost:3000
```

### 3. Frontend (in a second terminal)
```bash
cd frontend
npm install
npm run dev               # http://localhost:5173  (API calls are proxied to :3000)
```

### Run tests
```bash
cd backend
npm test
```

### Production build (single server)
```bash
npm run build   # installs everything and builds the Vue app into frontend/dist
npm start       # Express serves the API and the built frontend on PORT (default 3000)
```

---

## 🐳 Running with Docker (bonus)

```bash
docker compose up --build
```

Open **http://localhost:3000**. This starts MySQL 8 and the app together. Notes are saved in a Docker volume.

---

## ☁️ Deployment (Railway)

1. Push this repo to GitHub.
2. On [railway.com](https://railway.com): **New Project → Deploy from GitHub repo** → pick this repo.
3. In the same project: **+ New → Database → MySQL**.
4. Open the app service → **Variables** → add `DATABASE_URL` = `${{MySQL.MYSQL_URL}}`.
5. **Settings → Networking → Generate Domain**. Railway runs `npm run build` and `npm start` automatically.

---

## 🤖 Development Process (AI Usage)

I used AI (Claude) as a coding assistant for boilerplate and UI ideas, then reviewed, tested and adjusted the output myself. Examples:

### 1. Project setup and deployment choice
- **Prompt:** "Build a notes app with Vue, Node/Express and MySQL for this pre-task (CRUD, delete confirmation, deployable)."
- **AI output:** A suggested structure with a separate `backend/` and `frontend/`, a REST API with routes for each CRUD action, and a Vue frontend.
- **What I changed / verified:** I made Express also serve the built Vue app in production, so the whole project deploys as **one service plus one MySQL database** on Railway, instead of two separate deployments with CORS setup.
- **Why:** Fewer moving parts and one live URL. I also noted that SQLite would not keep data on serverless hosts like Vercel, so MySQL on Railway was the safer choice.

### 2. Backend API and tests
- **Prompt:** "Write Express CRUD routes for notes using mysql2 with validation, and integration tests."
- **AI output:** Routes using parameterised queries (`?` placeholders), validation, and tests using Node's built-in `node:test`.
- **What I changed / verified:** I ran the tests against a real MySQL-compatible database. The first run failed because the test script used `node --test test/` (Node treated the folder as a file), so I changed it to `node --test test/*.test.js`. I also checked that invalid IDs return `400` and missing notes return `404`.
- **Why:** Parameterised queries prevent SQL injection, and clear status codes make the API predictable for the frontend.

### 3. UI design
- **Prompt:** "Design a modern Tailwind CSS card layout for a notes app with hover animations, a create/edit modal and a delete confirmation dialog."
- **AI output:** Card grid with gradient accents, modal and dialog components, Vue `<Transition>` animations.
- **What I changed / verified:** I tested the flows in a browser (create, edit, delete, search, mobile width). The search icon was hidden behind the input's background, so I added `z-10` to it. I also set the delete dialog to focus **Cancel** first so a stray Enter key doesn't delete a note.
- **Why:** Small visual bug fix, plus a safer default for a destructive action.

### 4. Debugging the deployment
- **Problem:** The app worked locally but showed "Application failed to respond" on Railway.
- **What I did:** Read the Railway deploy logs and found `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`. MySQL 8 uses `caching_sha2_password`, and the latest `mysql2` driver blocks fetching the server's public key over a non-TLS connection by default.
- **Fix:** Added `allowPublicKeyRetrieval` to the connection pool (configurable with an env variable). This is safe here because the app and database talk over Railway's private network.
- **Why:** It showed me that AI-generated code still needs testing in the real environment, and that logs are the fastest way to find the cause.

### 5. Black & white redesign
- **Prompt:** "Change the UI to black and white and add more animation."
- **AI output:** A dark monochrome theme with staggered card entrances, hover lifts, animated modals, a shaking form on errors and toasts with a progress bar.
- **What I changed / verified:** Tested every flow in the browser. The toast animation first used `transform: translate(-50%, ...)`, which clashed with Tailwind v4's separate `translate` property and pushed the toast off-centre, so I changed it to only animate the Y axis. I also added a `prefers-reduced-motion` rule so the animations switch off for users who ask for less motion.
- **Why:** A consistent monochrome look keeps the focus on the content, and accessibility matters as much as visual polish.

> _Add your own notes here: anything you changed, tested or learned while running the project yourself._

---

## 📝 Notes

- All SQL uses parameterised queries.
- Validation runs on both the client (instant feedback) and the server (source of truth).
- Environment variables: `DATABASE_URL` / `MYSQL_URL` **or** `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`; plus `PORT`.
