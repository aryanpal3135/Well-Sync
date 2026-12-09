# FE — WellSync React Frontend

The React 19 + Vite Single Page Application (SPA) frontend for WellSync, communicating with the `CE2/backend` REST API on port `5000`.

## Folder Structure

- `public/data/` — Static recommendation JSON datasets (`foods.json`, `exercises.json`, `yoga.json`, `recommendations.json`)
- `src/api/api.js` — Centralized Axios instance (`baseURL: "http://localhost:5000/api"`)
- `src/context/AuthContext.jsx` — React Context Provider storing JWT (`localStorage`), user session, and active profile
- `src/components/` — Reusable UI components (`Navbar`, `Footer`, `ProtectedRoute`, `ProfileCard`, `LogForm`, `RecommendationCard`, `WellnessScoreCard`, `ProgressBars`)
- `src/pages/` — Routed page components (`Home`, `Login`, `Signup`, `Dashboard`, `Profile`, `Progress`, `Menstrual`, `Recommendations`)
- `src/css/` — Reused stylesheets from CE1 plus plain HTML/CSS bar chart styles
- `src/utils/wellnessHelpers.js` — BMI, hydration, calorie, sleep, wellness score, and cycle phase helpers

## Setup & Run

1. Make sure the `CE2/backend` server is running on port `5000`:
   ```bash
   cd CE2/backend
   npm start
   ```
2. In another terminal, navigate to `FE` and install dependencies:
   ```bash
   cd FE
   npm install
   ```
3. Start the Vite development server (default port `5173`):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.
5. Verify lint and production build:
   ```bash
   npm run lint
   npm run build
   ```
