# Deployment Guide: MongoDB Atlas + Render (Backend) + Vercel (Frontend)

This portfolio is a full-stack application using React + Vite on the frontend, Node.js + Express.js on the backend, and MongoDB (via Mongoose) for database persistence.

## 1. Save & Push Source Code to GitHub

1. In Google AI Studio, use **Download** or **Export to GitHub** to save the complete repository.
2. Ensure `.env` files are never committed (`.gitignore` already excludes `.env*`, `.data/`, and `uploads/`).
3. Push the repository to your GitHub account.

## 2. Database Setup — MongoDB Atlas

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with a username and strong password.
3. Under **Network Access**, click **Add IP Address** -> **Allow Access from Anywhere (`0.0.0.0/0`)** so Render can connect.
4. Click **Connect -> Drivers** and copy your connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/simsi_portfolio?retryWrites=true&w=majority
   ```
   *(URL-encode any special characters in `<password>`.)*

## 3. Backend Hosting — Render

1. In [Render](https://render.com), click **New -> Web Service** (or **New -> Blueprint** using `render.yaml`) and connect your GitHub repository.
2. Configure:
   - **Build Command**: `npm install --include=dev && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Add **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `NODE_VERSION` = `22.20.0`
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `ADMIN_PASSWORD` = a strong password for the Admin Portal (at least 8 characters)
   - `CORS_ORIGIN` = your Vercel frontend URL (you will update this right after Step 4)
4. Deploy and copy your live Render backend URL (e.g. `https://simsi-portfolio-api.onrender.com`).

## 4. Frontend Hosting — Vercel

1. In [Vercel](https://vercel.com), click **Add New -> Project** and import the same GitHub repository.
2. Vercel automatically reads `vercel.json` (`Framework: Vite`, `Output Directory: dist`).
3. Add the **Environment Variable** in Vercel:
   - `VITE_API_URL` = `https://simsi-portfolio-api.onrender.com` *(no trailing slash)*
4. Deploy and copy your live Vercel URL (e.g. `https://simsi-portfolio.vercel.app`).
5. Go back to **Render -> Environment**, set `CORS_ORIGIN` to `https://simsi-portfolio.vercel.app`, and save/redeploy.

## 5. Final Verification Checklist

1. Open `https://<your-render-url>/api/health` -> verify `{"status":"ok","database":"mongodb","connected":true}`.
2. Open `https://<your-vercel-url>` -> verify portfolio loads and projects appear from MongoDB.
3. Submit a test message in **Contact Me** -> verify confirmation message appears.
4. Open `https://<your-vercel-url>/#admin` -> sign in with `ADMIN_PASSWORD`, verify your test message appears in **Messages**, test adding/editing a project, and upload your actual PDF resume.
