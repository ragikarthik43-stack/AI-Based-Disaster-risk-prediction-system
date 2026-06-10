# Azure Resource Setup Guide

## AI-Based Disaster Risk Prediction System

This guide walks you through setting up all required Azure resources for the Disaster Risk Prediction System.

---

## Prerequisites

1. **Azure Subscription** — [Create a free account](https://azure.microsoft.com/free/)
2. **Azure CLI** — [Install Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli)
3. **Docker** — [Install Docker Desktop](https://docs.docker.com/get-docker/)

```bash
# Login to Azure
az login

# Set subscription
az account set --subscription "Your Subscription Name"
```

---

## Automated Setup

Run the setup script to create all resources automatically:

```bash
cd azure/scripts
bash setup-azure.sh
```

This creates:
- Resource Group
- Azure SQL Database
- Azure Blob Storage
- Azure Key Vault
- Azure Container Registry
- Azure App Service (Backend + Frontend)
- Application Insights

---

## Manual Setup Steps

### 1. Create Resource Group

```bash
az group create --name disaster-risk-rg --location eastus
```

### 2. Azure SQL Database

1. Go to Azure Portal → SQL databases → Create
2. **Server**: Create new → Name: `disaster-risk-sql`
3. **Database**: `disasterriskdb`
4. **Pricing**: Basic tier (~$5/month)
5. **Firewall**: Allow Azure services

```bash
# Run schema
sqlcmd -S disaster-risk-sql.database.windows.net -d disasterriskdb -U sqladmin -P 'YourPassword' -i database/schema.sql
```

### 3. Azure Blob Storage

1. Create Storage Account: `disasterriskstorage`
2. Create container: `ml-models`
3. Upload trained model files:

```bash
az storage blob upload-batch \
  --account-name disasterriskstorage \
  --destination ml-models \
  --source ml/models/
```

### 4. Azure Key Vault

Store these secrets:
- `jwt-secret-key`
- `sql-connection-string`
- `storage-connection-string`

```bash
az keyvault secret set --vault-name disaster-risk-kv --name jwt-secret-key --value "your-secret"
```

### 5. Azure App Service

Backend startup command:
```
gunicorn app.main:app --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### 6. Azure AD Authentication

1. Go to Azure Portal → Azure Active Directory → App Registrations
2. Create new registration: `DisasterRiskApp`
3. Set redirect URIs:
   - `https://disaster-risk-web.azurewebsites.net`
   - `http://localhost:5173` (development)
4. Note the Client ID and Tenant ID
5. Create a client secret
6. Store in Key Vault

### 7. Azure Logic Apps (Alerts)

1. Create Logic App: `disaster-risk-alerts`
2. Trigger: HTTP Request
3. Action: Send Email (Office 365 / SendGrid)
4. Copy the HTTP POST URL to backend config

### 8. Azure Monitor

1. Application Insights is auto-created
2. Copy the Instrumentation Key
3. Add to backend environment variables

---

## Environment Variables

Set these in Azure App Service → Configuration → Application Settings:

| Variable | Description |
|----------|-------------|
| `APP_ENV` | `production` |
| `DATABASE_URL` | Azure SQL connection string |
| `JWT_SECRET_KEY` | From Key Vault |
| `AZURE_STORAGE_CONNECTION_STRING` | Blob Storage connection |
| `AZURE_KEY_VAULT_URL` | `https://your-kv.vault.azure.net/` |
| `FRONTEND_URL` | `https://disaster-risk-web.azurewebsites.net` |
| `APPINSIGHTS_INSTRUMENTATION_KEY` | From App Insights |
| `AZURE_LOGIC_APP_WEBHOOK_URL` | From Logic App |

---

## Deployment

### Option 1: Docker (Recommended)

```bash
# Build and push to ACR
bash azure/scripts/deploy-backend.sh
bash azure/scripts/deploy-frontend.sh
```

### Option 2: Azure DevOps Pipeline

1. Push code to Azure Repos or GitHub
2. Create pipeline from `azure/azure-pipelines.yml`
3. Configure service connection to Azure
4. Run pipeline

### Option 3: Direct Deploy

```bash
# Backend
cd backend
az webapp up --name disaster-risk-api --resource-group disaster-risk-rg --runtime "PYTHON:3.11"

# Frontend
cd frontend
npm run build
az webapp up --name disaster-risk-web --resource-group disaster-risk-rg --runtime "NODE:20-lts"
```

---

## Cost Estimation (Monthly)

| Service | Tier | Cost |
|---------|------|------|
| App Service Plan | B1 | ~$13 |
| Azure SQL | Basic | ~$5 |
| Blob Storage | Standard | ~$1 |
| Key Vault | Standard | ~$0.03/operation |
| Application Insights | Free tier | $0 |
| Container Registry | Basic | ~$5 |
| **Total** | | **~$24/month** |

---

## Troubleshooting

- **CORS errors**: Ensure `FRONTEND_URL` matches exactly
- **DB connection fails**: Check firewall rules allow Azure services
- **Models not loading**: Upload models to Blob Storage or include in Docker image
- **Auth issues**: Verify Azure AD app registration redirect URIs
