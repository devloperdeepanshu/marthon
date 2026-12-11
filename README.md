# MARATHON — weserveas.oneee × Hopesforall

Official Marathon Registration & Management Web Application built with the MERN stack (MongoDB Atlas, Express.js, React Create React App, Tailwind CSS v3, Framer Motion, Node.js).

## Project Structure

- `backend/` — Node.js + Express + Mongoose REST API, JWT admin auth, rate limiting, sanitization, analytics, file uploads, and production SPA hosting.
- `frontend/` — Create React App + Tailwind CSS v3 + React Router + Axios + Framer Motion + Lucide React.
- `Dockerfile`, `render.yaml`, `package.json` — Ready-to-deploy production packaging.

---

## Running in Production (Single Server)

1. Configure `e:\marthon\backend\.env` (copy from `backend/.env.example`):
   - Set `NODE_ENV=production`
   - Set `MONGODB_URI` to your MongoDB Atlas connection string
   - Set a strong `JWT_SECRET` (at least 32 characters)
   - Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`
2. Build the optimized frontend & seed the admin account:
   ```powershell
   cd e:\marthon
   npm run build
   npm run seed
   ```
3. Start the production server:
   ```powershell
   $env:NODE_ENV="production"
   npm start
   ```
   Open **http://localhost:5000** — Express serves both the optimized React frontend and all `/api/*` + `/uploads/*` routes from one port!

---

## Cloud Deployment (Render / Docker / VPS)

- **Render.com**: Connect this repository and deploy directly using `render.yaml` (set `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in Render Environment Variables).
- **Docker**:
  ```bash
  docker build -t marathon-app .
  docker run -p 5000:5000 --env-file backend/.env marathon-app
  ```

---

## Development Mode

Run backend and frontend separately with hot-reload:
- Terminal 1 (`e:\marthon\backend`): `npm run dev`
- Terminal 2 (`e:\marthon\frontend`): `npm start`
