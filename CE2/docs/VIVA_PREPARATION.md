# 🎓 WellSync Viva Preparation & Code Defense Guide
### Subject: Back End Engineering (Course Code: 24CAI0303) & React Frontend Evaluation
### Department of Computer Science & Engineering (AI & ML) – Chitkara University

This guide prepares you for your **WellSync Continuous Evaluation & Viva Defense**. It covers the three-folder repository layout, MVC backend architecture, Node/Express/MongoDB internals, React 19 frontend concepts, and the end-to-end request flow.

---

## 📁 0. Three-Folder Repository Structure

The repository is divided into three top-level folders at the root:
1. **`CE1/`**: Self-contained Continuous Evaluation 1 submission containing the original HTML/CSS/vanilla JS frontend (`CE1/frontend/`) and its working backend copy (`CE1/backend/`) on port `5000`.
2. **`CE2/`**: Continuous Evaluation 2 submission containing the **MVC-structured backend** (`CE2/backend/`), API testing collections (`CE2/postman/`, `CE2/thunder-client/`), and documentation (`CE2/docs/`).
3. **`FE/`**: Modern **React 19 + Vite** Single Page Application (`FE/src/`, `FE/public/data/`) running on port `5173` and communicating with `CE2/backend` on port `5000`.

---

## 🏛️ 1. Architecture of WellSync Backend (MVC in `CE2/backend/`)

### Q1: What architectural pattern does your backend follow?
**Answer:**
WellSync strictly follows the **MVC (Model-View-Controller)** architectural pattern:
- **Models (`CE2/backend/models/`)**: Represent the data schemas and Mongoose validation/hooks (`User.js`, `Profile.js`, `HealthLog.js`, `CycleLog.js`, `Recommendation.js`).
- **Controllers (`CE2/backend/controllers/`)**: Contain all request/response and business logic, database queries, error forwarding (`next(error)`), and JSON responses (`authController.js`, `profileController.js`, `logController.js`, `cycleController.js`, `recommendationController.js`, `uploadController.js`).
- **Views**: In a REST API, Controllers return structured JSON views (`{ success: true, data: ... }`), which are rendered by the React UI in `FE/`.
- **Routes (`CE2/backend/routes/`)**: Map HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) and resource paths to controller functions with zero inline business logic (`authRoutes.js`, `profileRoutes.js`, `logRoutes.js`, `cycleRoutes.js`, `recommendationRoutes.js`, `uploadRoutes.js`).
- **Middleware (`CE2/backend/middleware/`)**: Handles cross-cutting concerns: JWT verification (`authMiddleware.js`), centralized error formatting (`errorMiddleware.js`), and Multer file uploads (`uploadMiddleware.js`).

---

## ⚛️ 1B. React Frontend Architecture (`FE/`) & Request Flow

### Q1B: Which React concepts are used in `FE/`?
**Answer:**
The React frontend (`FE/`) is built with **Vite + React 19**, **`react-router-dom`**, and **`axios`**, strictly using foundational React concepts:
- **Functional Components & JSX**: All pages (`Home`, `Login`, `Signup`, `Dashboard`, `Profile`, `Progress`, `Menstrual`, `Recommendations`) and reusable components (`Navbar`, `Footer`, `ProtectedRoute`, `ProfileCard`, `LogForm`, `RecommendationCard`, `WellnessScoreCard`, `ProgressBars`) are functional components returning JSX.
- **Props & Callback Props**: Parent pages pass data down via props (e.g., `<ProfileCard profile={p} onEdit={handleEditProfile} onDelete={handleDeleteProfile} />` and `<LogForm onSubmitLog={handleAddLog} />`) and child components invoke callback props to send events up.
- **`useState()`**: Manages controlled form inputs (`value` + `onChange`), inline validation errors, loading flags, API error messages, active tabs, and fetched lists.
- **`useEffect()`**: Runs side effects such as redirecting unauthenticated users and executing `async/await` Axios API calls inside `try/catch/finally` blocks on mount or dependency changes.
- **Conditional Rendering**: Every data page renders three explicit UI states (`loading`, `error`, and data) plus empty-list messages using `&&` and ternary operators.
- **Lists & Keys (`map()`)**: Renders profiles, daily health logs, foods, exercises, yoga poses, lifestyle tips, cycle phases, and 7-day CSS bars using `.map()` with unique `key` props (e.g., `key={profile._id}`, `key={food.id}`).
- **Controlled Forms & Validation**: Login, Signup, Profile, Daily Log, and Cycle forms prevent default submission (`event.preventDefault()`), validate fields before sending API requests, and show inline errors.
- **React Router (`react-router-dom`)**: Uses `BrowserRouter` in `main.jsx`, `Routes` and `Route` in `App.jsx`, `Link` and `NavLink` (with `isActive`) in navigation, and `useNavigate()` for programmatic redirects and `ProtectedRoute` guarding.
- **Context API (`createContext` & `useContext`)**: `AuthContext.jsx` creates `AuthContext` and `AuthProvider`, storing the JWT token (`wellsync_jwt_token`), user object, and active profile in `localStorage` and sharing them globally without prop drilling.
- **Axios Instance**: `FE/src/api/api.js` creates one Axios instance (`baseURL: "http://localhost:5000/api"`) and attaches `Authorization: Bearer <token>` from `AuthContext` to protected requests.

### Q1C: Trace the full request flow from React to Express to MongoDB.
**Answer:**
1. **User Action in React (`FE/`)**: A user submits a form (e.g., `LogForm`) or opens a protected page (`Dashboard`, `Progress`).
2. **Context & Axios Request**: The page reads `token` from `useContext(AuthContext)` and calls `api.post("/logs", payload, { headers: { Authorization: "Bearer " + token } })` inside `try/catch/finally`.
3. **Express Entry & Middleware (`CE2/backend/server.js`)**: Express matches `/api/logs`, applies `cors()` and `express.json()`, and delegates to `logRoutes.js`.
4. **Auth Middleware (`authMiddleware.js`)**: `protect` extracts the Bearer JWT, verifies it with `jwt.verify(token, process.env.JWT_SECRET)`, loads `req.user` from MongoDB, and calls `next()`.
5. **Controller (`logController.js`)**: `createLog` validates `req.body` and calls the Mongoose `HealthLog` model (`HealthLog.findOne` / `HealthLog.create`).
6. **MongoDB Atlas (`models/HealthLog.js`)**: Mongoose validates schema constraints and persists the BSON document in MongoDB Atlas.
7. **JSON Response → React State**: The controller sends `res.status(201).json({ success: true, data: ... })`. Axios resolves `response.data`, React updates state via `setLogs(...)`, and React re-renders the UI (updating the logs list, Wellness Score, and plain HTML/CSS progress bars).

---

## ⚡ 2. Node.js Core Concepts (Lectures 31–36)

### Q2: What is Node.js, and why is it single-threaded yet non-blocking?
**Answer:**
- Node.js is an open-source, cross-platform JavaScript runtime environment built on Google Chrome's **V8 engine**.
- It operates on a **Single-Threaded Event Loop** model.
- It achieves **non-blocking asynchronous I/O** by offloading heavy system operations (file system I/O, network requests, database queries) to **libuv** and its underlying thread pool.
- When an asynchronous task completes, its callback or promise is pushed to the **Callback / Task Queue**, which the Event Loop pushes back to the Call Stack once the stack is clear.

### Q3: What is the Event Loop?
**Answer:**
The Event Loop continuously monitors the **Call Stack** and the **Callback/Task Queue**. If the Call Stack is empty, it dequeues the first pending callback from the queue and pushes it onto the Call Stack for execution. It has specific phases:
1. Timers (`setTimeout`, `setInterval`)
2. Pending callbacks (I/O callbacks)
3. Idle, prepare
4. Poll (retrieves new I/O events)
5. Check (`setImmediate`)
6. Close callbacks (`socket.on('close')`)

---

## 🚂 3. Express.js & Middleware (Lectures 37–40)

### Q4: What is Middleware in Express.js? How does `next()` work?
**Answer:**
- A middleware is a function that has access to the Request object (`req`), the Response object (`res`), and the `next` function in the application's request-response cycle.
- In WellSync, we use:
  1. **Built-in middleware**: `express.json()` to parse JSON request bodies.
  2. **Third-party middleware**: `cors()` to enable cross-origin requests, `morgan()` for request logging.
  3. **Custom middleware**:
     - `authMiddleware.js` (`protect`): Verifies JWT Bearer tokens before accessing private routes.
     - `errorMiddleware.js` (`errorHandler`): Centralized error-handling middleware that catches all unhandled exceptions and formats them as standard JSON.
     - `uploadMiddleware.js`: Multer disk-storage engine for file uploads.
- The `next()` function passes execution control to the next middleware in the pipeline. If `next()` is not called, the request hangs unless a response (`res.send()` / `res.json()`) is returned.

### Q5: How do you handle file uploads in Express?
**Answer:**
We use the **Multer** library (`multer`). Express cannot parse `multipart/form-data` natively.
1. We configure `multer.diskStorage` specifying destination (`backend/uploads/`) and a collision-free filename using timestamp: `avatar-${Date.now()}-${random}.ext`.
2. We apply a `fileFilter` to validate MIME types and file extensions (only allowing jpeg, png, webp, svg).
3. The uploaded file is accessible via `req.file` in `uploadController.js`.

---

## 🔐 4. Authentication, Security & JWT (Lectures 38–39)

### Q6: How does JWT authentication work in WellSync?
**Answer:**
1. When a user registers or logs in with their email and password:
   - The server validates credentials.
   - If valid, the server signs a **JSON Web Token (JWT)** using `jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })`.
2. The client receives the token and stores it in `localStorage` under `wellsync_jwt_token`.
3. For protected endpoints (e.g. `/api/profiles`, `/api/logs`), the client attaches the token in the HTTP header:
   ```text
   Authorization: Bearer <jwt_token>
   ```
4. Our `authMiddleware` intercepts the request:
   - Extracts the token from the header.
   - Verifies the signature using `jwt.verify(token, JWT_SECRET)`.
   - Fetches the user from MongoDB and attaches `req.user` to the request object.

### Q7: What are the three parts of a JWT?
**Answer:**
A JWT string consists of 3 Base64URL-encoded parts separated by dots (`.`):
1. **Header**: Contains the token type (`JWT`) and hashing algorithm (e.g., `HS256`).
2. **Payload**: Contains claims and user information (e.g., `id`, `iat`, `exp`).
3. **Signature**: Generated by hashing `Base64(Header) + "." + Base64(Payload)` using the secret key (`JWT_SECRET`). It prevents tampering.

### Q8: How is password security handled?
**Answer:**
- We NEVER store passwords in plain text.
- We use **bcryptjs** with a salt round of `10`.
- In our Mongoose `User.js` model, a `pre('save')` hook hashes the password before storing it.
- During login, `user.matchPassword(enteredPassword)` compares the hashed password with the plaintext candidate using `bcrypt.compare`.

---

## 🍃 5. MongoDB & Mongoose ODM (Lectures 41, 55–58)

### Q9: What is the difference between SQL and NoSQL (MongoDB)?
**Answer:**
- **SQL (Relational)**: Uses tables with fixed schemas, columns, rows, and foreign-key relational joins (`JOIN`).
- **MongoDB (NoSQL Document Store)**: Stores data in flexible, schema-less **BSON** (Binary JSON) documents organized into **Collections**. It scales horizontally and supports hierarchical nested documents and arrays (e.g. `allergies: [String]`, `conditions: [String]`).

### Q10: What is Mongoose and why do we use it?
**Answer:**
Mongoose is an **Object Data Modeling (ODM)** library for MongoDB in Node.js. It provides:
1. **Strict Schema Definitions**: Validates types, required fields, and default values.
2. **Built-in Validation**: Ensures email regex, minimum password lengths, and numeric limits (e.g., water intake, height/weight).
3. **Middleware / Hooks**: `pre('save')` hooks (e.g. auto-hashing passwords in `User.js` and auto-calculating BMI in `Profile.js`).
4. **Data References (`ObjectId`)**: Using `ref: 'User'` or `ref: 'Profile'` to link relational documents.

---

## 🌐 6. REST API Design & HTTP Protocols

### Q11: What makes an API "RESTful"?
**Answer:**
1. **Stateless**: Every HTTP request contains all information needed to process it; the server maintains no client session state in memory.
2. **Client-Server Architecture**: Separation of client concerns (HTML/CSS/JS frontend) and data/business logic concerns (Express/MongoDB backend).
3. **Standard HTTP Verbs**:
   - `GET`: Retrieve a resource (idempotent, safe).
   - `POST`: Create a new resource.
   - `PUT`: Update/replace an existing resource.
   - `DELETE`: Remove a resource.
4. **Standard HTTP Status Codes**:
   - `200 OK`: Successful retrieval or update.
   - `201 Created`: Resource successfully created (User, Profile, Log).
   - `400 Bad Request`: Missing required fields or validation failure.
   - `401 Unauthorized`: Missing or invalid JWT token.
   - `404 Not Found`: Resource does not exist.
   - `500 Internal Server Error`: Unhandled server exception.

---

## 🎯 7. Live Code Defense Checklist

Be ready to open and show the examiner these specific files in VS Code:
1. `backend/server.js`: Show CORS, express.json, static serving, and route mounting.
2. `backend/models/User.js`: Point out the bcrypt `pre('save')` hook and `select: false`.
3. `backend/middleware/authMiddleware.js`: Explain the `Bearer token` extraction and `jwt.verify`.
4. `backend/middleware/errorMiddleware.js`: Show how Mongoose duplicate key (`code 11000`) and cast errors are caught.
5. `backend/controllers/profileController.js`: Show how cascade deletion works (`deleteMany` on HealthLog and CycleLog).
6. `postman/WellSync.postman_collection.json`: Run a test request in Postman/Thunder Client and show the 200/201 response.
