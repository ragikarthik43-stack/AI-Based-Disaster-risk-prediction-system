# 🌊 AI-Based Disaster Risk Prediction System

> **"Predicting Disasters Before They Strike"**

[![Azure](https://img.shields.io/badge/Cloud-Microsoft%20Azure-0078D4?logo=microsoftazure)](https://azure.microsoft.com)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React.js-61DAFB?logo=react)](https://reactjs.org)
[![Tailwind](https://img.shields.io/badge/CSS-Tailwind%20CSS-38B2AC?logo=tailwindcss)](https://tailwindcss.com)
[![Python](https://img.shields.io/badge/ML-Python%20|%20Scikit--learn%20|%20XGBoost-3776AB?logo=python)](https://scikit-learn.org)

An enterprise-grade cloud-native web application that predicts **Flood Risk** and **Cyclone Risk** using Machine Learning. Built with React.js, FastAPI, and deployed on Microsoft Azure.

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Browser["🌐 Browser"]
    end
    
    subgraph "Azure Cloud Platform"
        subgraph "Frontend"
            SWA["Azure App Service<br/>React + Tailwind CSS"]
        end
        subgraph "Backend"
            API["Azure App Service<br/>FastAPI + Python"]
        end
        subgraph "Machine Learning"
            BLOB["Azure Blob Storage<br/>Model Artifacts"]
        end
        subgraph "Data Layer"
            SQL["Azure SQL Database"]
        end
        subgraph "Security"
            KV["Azure Key Vault"]
            AD["Azure AD"]
        end
        subgraph "Operations"
            MON["Azure Monitor"]
            LA["Azure Logic Apps"]
        end
    end
    
    Browser --> SWA
    SWA --> API
    API --> SQL
    API --> BLOB
    API --> KV
    API --> MON
    API --> LA
    AD --> API
```

---

## ✨ Features

### 🌊 Flood Risk Prediction
- Input: Rainfall, Humidity, River Water Level, Temperature
- Output: Risk Percentage (0-100%) + Risk Level (Low/Medium/High)
- Powered by Random Forest + XGBoost ensemble

### 🌀 Cyclone Risk Prediction
- Input: Wind Speed, Atmospheric Pressure, Humidity, Sea Surface Temperature
- Output: Risk Percentage (0-100%) + Risk Level (Low/Medium/High)
- Trained on Bay of Bengal meteorological patterns

### 📊 Real-Time Dashboard
- Interactive risk gauges with animated visualizations
- Trend charts (7-day history)
- Risk distribution analytics
- Recent predictions & alerts

### 🔔 Automated Alerts
- Auto-generated when risk exceeds 70%
- In-app notifications
- Email alerts via Azure Logic Apps
- Alert management center

### 🔐 Enterprise Security
- JWT Authentication (access + refresh tokens)
- Azure AD integration
- Role-Based Access Control (Admin/User)
- Azure Key Vault for secrets

### 📈 Monitoring & Analytics
- Azure Application Insights integration
- Prediction history with filtering & export
- Admin panel with system metrics

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React.js, Tailwind CSS, Chart.js, Vite |
| **Backend** | Python, FastAPI, SQLAlchemy, Pydantic |
| **ML** | Scikit-learn, XGBoost, NumPy, Pandas |
| **Database** | Azure SQL Database / SQLite (dev) |
| **Cloud** | Microsoft Azure |
| **DevOps** | Docker, Azure DevOps, CI/CD |

---

## 📁 Project Structure

```
project/
├── frontend/          # React.js + Tailwind CSS
│   ├── src/
│   │   ├── components/  # Sidebar, RiskGauge, Charts, etc.
│   │   ├── pages/       # 7 pages (Login, Dashboard, etc.)
│   │   ├── services/    # API service layer
│   │   └── context/     # Auth context
│   └── Dockerfile
├── backend/           # FastAPI
│   ├── app/
│   │   ├── api/        # Route handlers
│   │   ├── models/     # SQLAlchemy models
│   │   ├── schemas/    # Pydantic validation
│   │   ├── services/   # ML & Alert services
│   │   └── core/       # Config, DB, Security
│   └── Dockerfile
├── ml/                # Machine Learning
│   ├── train_flood_model.py
│   ├── train_cyclone_model.py
│   └── evaluate_models.py
├── azure/             # Azure deployment
│   ├── scripts/        # Setup & deploy scripts
│   └── azure-pipelines.yml
├── database/          # SQL schema & seeds
└── docker-compose.yml
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- Git

### 1. Clone & Setup

```bash
git clone <repository-url>
cd project
```

### 2. Train ML Models

```bash
cd ml
pip install -r requirements.txt
python train_flood_model.py
python train_cyclone_model.py
python evaluate_models.py
```

### 3. Start Backend

```bash
cd backend
pip install -r requirements.txt

# Create .env file
cp ../.env.example .env

# Run server
uvicorn app.main:app --reload --port 8000
```

### 4. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

### 5. Open Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/api/docs
- Default login: `admin` / `Admin@123`

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register user |
| `POST` | `/api/auth/login` | Login |
| `POST` | `/api/predict/flood` | Flood prediction |
| `POST` | `/api/predict/cyclone` | Cyclone prediction |
| `GET` | `/api/dashboard` | Dashboard data |
| `GET` | `/api/history` | Prediction history |
| `GET` | `/api/alerts` | List alerts |
| `PUT` | `/api/alerts/{id}/read` | Mark alert read |

---

## ☁️ Azure Deployment

See the [Azure Resource Guide](azure/resource-guide.md) for detailed deployment instructions.

```bash
# Quick deploy with scripts
bash azure/scripts/setup-azure.sh
bash azure/scripts/deploy-backend.sh
bash azure/scripts/deploy-frontend.sh
```

Or use the CI/CD pipeline: `azure/azure-pipelines.yml`

---

## 📊 Expected Output Example

**Location: Visakhapatnam**

| Metric | Value |
|--------|-------|
| 🌊 Flood Risk | 82% (High) |
| 🌀 Cyclone Risk | 76% (High) |

**Alert:** _High probability of flooding due to cyclone-related weather conditions. Immediate precautions are recommended._

---

## 🧪 ML Model Performance

| Model | MAE | RMSE | R² |
|-------|-----|------|-----|
| Flood (RF) | ~2.5 | ~3.2 | ~0.97 |
| Flood (XGBoost) | ~2.3 | ~3.0 | ~0.97 |
| Cyclone (RF) | ~2.8 | ~3.5 | ~0.96 |
| Cyclone (XGBoost) | ~2.6 | ~3.3 | ~0.97 |

---

## 📄 License

This project is developed for academic purposes as a final-year major project.

---

## 👨‍💻 Author

Built with ❤️ using Microsoft Azure, React, FastAPI, and Machine Learning.
