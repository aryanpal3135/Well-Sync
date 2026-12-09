# CE2 — WellSync MVC Backend, API Collections & Docs

Continuous Evaluation 2 (CE2) contains the Node.js + Express + MongoDB backend organized strictly under the **MVC (Model-View-Controller)** architecture, along with Postman/Thunder Client collections and evaluation documentation.

## Folder Structure

- `backend/` — Express REST API
  - `config/db.js` — MongoDB connection with local fallback
  - `models/` — Mongoose schemas (`User`, `Profile`, `HealthLog`, `CycleLog`, `Recommendation`)
  - `controllers/` — Request/response business logic (`auth`, `profile`, `log`, `cycle`, `recommendation`, `upload`)
  - `routes/` — Express routers mapping endpoints to controllers
  - `middleware/` — JWT protection (`authMiddleware`), centralized error handling (`errorMiddleware`), and Multer uploads (`uploadMiddleware`)
  - `uploads/` — Upload directory tracked via `.gitkeep`
- `docs/` — `DEPLOYMENT_GUIDE.md`
- `postman/` — `WellSync.postman_collection.json` (uses `{{BASE_URL}}` and `{{TOKEN}}`)
- `thunder-client/` — `thunder-collection_WellSync.json` (uses `{{BASE_URL}}` and `{{TOKEN}}`)

## Setup & Run

1. Navigate to `CE2/backend` and install dependencies:
   ```bash
   cd CE2/backend
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your MongoDB URI and JWT secret:
   ```bash
   cp .env.example .env
   ```
3. (Optional) Seed recommendation items:
   ```bash
   npm run seed
   ```
4. Start the API server (default port `5000`):
   ```bash
   npm start
   # or with nodemon:
   npm run dev
   ```
5. Run the automated API test suite (in another terminal while the server is running):
   ```bash
   npm test
   ```

## API Endpoints Overview

- `GET /api/health` — Server and MongoDB status check
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile` — JWT authentication & account profile
- `GET/POST/PUT/DELETE /api/profiles` — Family wellness profile CRUD
- `GET/POST/DELETE /api/logs`, `GET /api/logs/stats` — Daily activity, water, and sleep logs
- `GET/POST/DELETE /api/cycle` — Menstrual cycle wellness logs
- `GET /api/recommendations/{foods,exercises,yoga}`, `POST /api/recommendations/plan` — Personalized wellness recommendations
- `POST /api/upload` — Profile image upload (Multer)
