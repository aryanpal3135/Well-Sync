# 🌿 WellSync – Family Healthcare & Wellness Recommendation System

WellSync is a full-stack family health and wellness platform supporting personalized recommendations (diet, exercise, yoga, hydration, sleep), daily health logging, and menstrual cycle tracking for Men, Women, and Children profiles.

---

## 📁 Repository Structure

The repository is organized into three top-level folders:

```text
WellSync/
├── CE1/            # Continuous Evaluation 1: Vanilla HTML/CSS/JS frontend + backend API
├── CE2/            # Continuous Evaluation 2: MVC Node/Express/MongoDB backend, collections & docs
├── FE/             # React 19 + Vite Single Page Application (SPA) frontend
├── README.md       # Root overview and run instructions
└── .gitignore      # Ignores node_modules, .env, build outputs, and uploaded files
```

### 1. `CE1/` — Static HTML/CSS/JS App + Backend
- `CE1/frontend/` — Original HTML5, CSS3, and vanilla JavaScript multi-page app (`index.html`, `login.html`, `signup.html`, `dashboard.html`, `profile.html`, `progress.html`, `menstrual.html`, `recommendations.html`).
- `CE1/backend/` — Self-contained Express + MongoDB backend serving both the REST API and `CE1/frontend/` static files.
- See [CE1/README.md](CE1/README.md) for details.

### 2. `CE2/` — MVC Backend, API Collections & Docs
- `CE2/backend/` — Express + Mongoose REST API structured strictly using the **MVC (Model-View-Controller)** pattern (`config/`, `models/`, `controllers/`, `routes/`, `middleware/`, `uploads/`).
- `CE2/postman/` — Postman collection (`WellSync.postman_collection.json`) using `{{BASE_URL}}` and `{{TOKEN}}` variables.
- `CE2/thunder-client/` — Thunder Client collection (`thunder-collection_WellSync.json`) using `{{BASE_URL}}` and `{{TOKEN}}`.
- `CE2/docs/` — `DEPLOYMENT_GUIDE.md` and `VIVA_PREPARATION.md`.
- See [CE2/README.md](CE2/README.md) for details.

### 3. `FE/` — React 19 + Vite Frontend
- React 19 Single Page Application using `react-router-dom` and `axios` against the `CE2/backend` API.
- Static recommendation JSON datasets live in `FE/public/data/`.
- See [FE/README.md](FE/README.md) for details.

---

## 🚀 How to Run Each Folder & Ports

| Component | Folder | Port | Command |
|---|---|---|---|
| **CE1 Full-Stack** | `CE1/backend` | `5000` | `npm install` then `npm start` (open `http://localhost:5000`) |
| **CE2 Backend API** | `CE2/backend` | `5000` | `npm install` then `npm start` (API at `http://localhost:5000/api`) |
| **FE React App** | `FE` | `5173` | `npm install` then `npm run dev` (open `http://localhost:5173`) |

> **Note:** Both `CE1/backend` and `CE2/backend` default to port `5000`. Run only one backend at a time on port `5000` (when running `FE`, start `CE2/backend` on port `5000` and `FE` on port `5173`).

### Environment Configuration (`.env`)
Copy `.env.example` to `.env` inside `CE1/backend/` or `CE2/backend/` and configure your credentials locally (never commit `.env`):
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/wellsync?retryWrites=true&w=majority
JWT_SECRET=<your_super_secret_jwt_key>
JWT_EXPIRE=7d
```
