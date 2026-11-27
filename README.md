# LifeLine — India Live Bed & Blood Availability Network (Localhost + Render Synced)

## Localhost Aur Render Ko Ek Saath Sync Kaise Rakhein?
Taaki jo bhi aap **Localhost** par add, reserve, ya delete karein woh **Render** par bhi live dikhe (aur Render ka data Localhost par dikhe), dono ko **same MongoDB Atlas URI** se connect karna hota hai:

### Step 1: Localhost Setup (CMD mein)
1. Is ZIP ko extract karein aur `Hospital project` folder mein CMD open karein.
2. `.env.example` file ko copy karke `.env` naam ki file banayein aur usmein apna MongoDB Atlas connection string paste karein:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/hospitalmanagement?retryWrites=true&w=majority
   ```
3. Dependencies install karke server chalayein:
   ```bash
   npm install
   npm start
   ```
4. CMD mein yeh message dikhega:
   `✅ [DB SYNCED] Connected to MongoDB Atlas (Database: "hospitalmanagement") — Localhost & Render share the same live data!`

### Step 2: Render Deployment Setup
1. Project ko GitHub par push karein (`.env` file `.gitignore` mein hai, isliye GitHub par leak nahi hogi).
2. Render Dashboard -> **New +** -> **Web Service** -> GitHub repo select karein:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. **Environment Variables** mein exact wahi `MONGODB_URI` add karein jo aapne `.env` file mein daala hai.
4. Deploy hone ke baad dono jagah 100% live sync rahega!

## Data save nahi ho raha?
1. Localhost par `http://localhost:3000/api/health` aur Render URL par `/api/health` kholein.
2. `"status":"OK"` aur database name dikhna chahiye. `503` ya `"database":"disconnected"` aaye to MongoDB connection fail ho raha hai.
3. Local `.env` aur Render Dashboard ke **Environment Variables** mein same, valid Atlas `MONGODB_URI` set karein. Render ko Atlas network access bhi allow hona chahiye. Environment variable badal ke local server restart karein ya Render ko redeploy karein.
4. `MONGODB_URI` na hone par localhost local MongoDB (`127.0.0.1`) use karta hai; yeh Render ke saath data share nahi karta.
