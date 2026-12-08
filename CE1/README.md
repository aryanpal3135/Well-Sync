# CE1 — WellSync (Vanilla HTML/CSS/JS + Backend)

Continuous Evaluation 1 (CE1) contains the original WellSync frontend built with HTML5, CSS3, and vanilla JavaScript, paired with a self-contained copy of the backend API for data storage.

## Folder Structure

- `frontend/` — Static HTML pages (`index.html`, `login.html`, `signup.html`, `dashboard.html`, `profile.html`, `progress.html`, `menstrual.html`, `recommendations.html`), `css/`, `js/`, and `data/`.
- `backend/` — Node.js + Express + MongoDB backend serving the API and static `frontend/`.

## Setup & Run

1. Navigate to `CE1/backend` and install dependencies:
   ```bash
   cd CE1/backend
   npm install
   ```
2. Create `CE1/backend/.env` from `.env.example` and configure your MongoDB URI and JWT secret:
   ```bash
   cp .env.example .env
   ```
3. (Optional) Seed sample recommendation data:
   ```bash
   npm run seed
   ```
4. Start the server (default port `5000`):
   ```bash
   npm start
   ```
5. Open `http://localhost:5000` in your browser (the backend serves `CE1/frontend/index.html` directly), or serve `CE1/frontend/` with a static server.
