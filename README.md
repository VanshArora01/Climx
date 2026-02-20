<p align="center">
  <h1 align="center">🌍 CLIMX</h1>
  <p align="center">
    AI-Powered Climate Risk Simulation & Infrastructure ROI Engine
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Active-black?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Frontend-React%20%7C%20Vite-0f172a?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Backend-Node%20%7C%20Express-111827?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Database-MongoDB-052e16?style=for-the-badge" />
  <img src="https://img.shields.io/badge/AI-NVIDIA%20Moonshot-1e1b4b?style=for-the-badge" />
</p>

---

## 🚀 What is CLIMX?

CLIMX is a climate-resilient infrastructure simulation platform that allows planners, engineers, and policymakers to:

- 📍 Pin real-world locations
- 🌊 Simulate climate hazards (Flood / Heat / Sea Level Rise)
- 📊 Calculate economic exposure
- 🧠 Generate AI-driven mitigation strategies
- 💰 Compute ROI on resilience investments
- 📄 Export professional evaluation reports

It transforms climate risk into a financial decision-making engine.

---

## 🧠 Core Concept

> Build infrastructure today.  
> Predict climate impact tomorrow.  
> Make profitable resilience decisions.

CLIMX combines:

- Deterministic risk modeling  
- Financial exposure calculation  
- AI-powered mitigation strategy generation  

All inside one clean dashboard workflow.

---

## ⚙️ How It Works

### 1️⃣ Create Project
Define:
- Infrastructure type
- Budget
- Target year
- Hazard
- Lifespan

---

### 2️⃣ Pin Location
Interactive Mapbox map:
- Click to select coordinates
- Store lat/lng for evaluation

---

### 3️⃣ Run Simulation
Backend:
- Calculates risk score
- Estimates annual loss
- Calls NVIDIA Moonshot (Kimi LLM)
- Generates mitigation strategies

---

### 4️⃣ ROI Engine (No AI Hallucination)

Financial calculations are deterministic:

Annual Loss = Risk Score × Budget × Hazard Multiplier
Total Exposure = Annual Loss × Lifespan
Mitigation Cost = Budget × Infra Type %
ROI = Total Exposure / Mitigation Cost
Payback Period = Mitigation Cost / Annual Loss


AI generates only strategy text.  
All financial math is backend-driven.

---

## 📊 Dashboard Workflow

Login
↓
Dashboard
↓
Create Project
↓
Pin Location + Enter Details
↓
Run Simulation
↓
View AI Report
↓
Export PDF


---

## 🏗 Tech Stack

### Frontend
- React
- Vite
- TailwindCSS
- shadcn/ui
- Mapbox GL

### Backend
- Node.js
- Express
- MongoDB (Mongoose)
- Axios

### AI Integration
- NVIDIA Moonshot (Kimi LLM)

---

## 📂 Project Structure

climx/
│
├── frontend/
│ ├── src/
│ ├── components/
│ └── pages/
│
├── backend/
│ ├── models/
│ ├── routes/
│ ├── controllers/
│ └── services/
│
└── render.yaml


---

## 🔐 Environment Variables

### Frontend
VITE_MAPBOX_ACCESS_TOKEN=
VITE_CLERK_PUBLISHABLE_KEY=
VITE_API_BASE_URL=


### Backend
MONGO_URI=
MAPBOX_TOKEN=
NVIDIA_API_KEY=


---

## 💡 Why CLIMX Matters

Infrastructure failures cost billions due to unaccounted climate risk.

CLIMX provides:

- 📈 Measurable financial exposure
- 🛠 AI resilience strategies
- 💰 Clear ROI justification
- 🏛 Government-grade decision support

---

## 🔮 Future Roadmap

- Multi-hazard comparison mode
- Historical climate datasets
- GIS layer overlays
- Scenario-based forecasting
- Enterprise API billing

---

## 🏆 Built For

Climate-tech innovation  
AI-powered infrastructure planning  
Hackathon-grade execution  
Production-ready architecture  

---

<p align="center">
  Built with logic.  
  Powered by AI.  
  Designed for resilient cities.
</p>
