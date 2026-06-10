#!/bin/bash
# ============================================
# Azure Resource Setup Script
# AI Disaster Risk Prediction System
# ============================================
# Usage: bash setup-azure.sh
# Prerequisites: Azure CLI installed and logged in

set -e

# Configuration
RESOURCE_GROUP="disaster-risk-rg"
LOCATION="eastus"
APP_NAME="disaster-risk"
SQL_SERVER_NAME="${APP_NAME}-sql"
SQL_DB_NAME="disasterriskdb"
STORAGE_ACCOUNT="${APP_NAME}storage"
KEYVAULT_NAME="${APP_NAME}-kv"
ACR_NAME="${APP_NAME}acr"
BACKEND_APP="${APP_NAME}-api"
FRONTEND_APP="${APP_NAME}-web"
APP_INSIGHTS="${APP_NAME}-insights"
SQL_ADMIN_USER="sqladmin"
SQL_ADMIN_PASSWORD="$(openssl rand -base64 16)!"

echo "============================================"
echo "  Azure Resource Setup"
echo "  AI Disaster Risk Prediction System"
echo "============================================"

# 1. Create Resource Group
echo ""
echo "1. Creating Resource Group..."
az group create \
  --name $RESOURCE_GROUP \
  --location $LOCATION \
  --tags project=DisasterRiskPrediction environment=production

# 2. Create Azure Container Registry
echo ""
echo "2. Creating Container Registry..."
az acr create \
  --resource-group $RESOURCE_GROUP \
  --name $ACR_NAME \
  --sku Basic \
  --admin-enabled true

# 3. Create Azure SQL Server & Database
echo ""
echo "3. Creating SQL Server..."
az sql server create \
  --resource-group $RESOURCE_GROUP \
  --name $SQL_SERVER_NAME \
  --admin-user $SQL_ADMIN_USER \
  --admin-password "$SQL_ADMIN_PASSWORD" \
  --location $LOCATION

echo "   Creating SQL Database..."
az sql db create \
  --resource-group $RESOURCE_GROUP \
  --server $SQL_SERVER_NAME \
  --name $SQL_DB_NAME \
  --service-objective Basic \
  --zone-redundant false

# Allow Azure services to access SQL
az sql server firewall-rule create \
  --resource-group $RESOURCE_GROUP \
  --server $SQL_SERVER_NAME \
  --name AllowAzureServices \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0

# 4. Create Storage Account
echo ""
echo "4. Creating Storage Account..."
az storage account create \
  --resource-group $RESOURCE_GROUP \
  --name $STORAGE_ACCOUNT \
  --sku Standard_LRS \
  --kind StorageV2

# Create blob container for ML models
az storage container create \
  --account-name $STORAGE_ACCOUNT \
  --name ml-models \
  --public-access off

# 5. Create Key Vault
echo ""
echo "5. Creating Key Vault..."
az keyvault create \
  --resource-group $RESOURCE_GROUP \
  --name $KEYVAULT_NAME \
  --location $LOCATION \
  --sku standard

# Store secrets in Key Vault
az keyvault secret set --vault-name $KEYVAULT_NAME --name "sql-admin-password" --value "$SQL_ADMIN_PASSWORD"
az keyvault secret set --vault-name $KEYVAULT_NAME --name "jwt-secret-key" --value "$(openssl rand -hex 32)"

# 6. Create App Service Plan
echo ""
echo "6. Creating App Service Plan..."
az appservice plan create \
  --resource-group $RESOURCE_GROUP \
  --name "${APP_NAME}-plan" \
  --sku B1 \
  --is-linux

# 7. Create Backend App Service
echo ""
echo "7. Creating Backend App Service..."
az webapp create \
  --resource-group $RESOURCE_GROUP \
  --plan "${APP_NAME}-plan" \
  --name $BACKEND_APP \
  --runtime "PYTHON:3.11"

# 8. Create Frontend App Service
echo ""
echo "8. Creating Frontend App Service..."
az webapp create \
  --resource-group $RESOURCE_GROUP \
  --plan "${APP_NAME}-plan" \
  --name $FRONTEND_APP \
  --runtime "NODE:20-lts"

# 9. Create Application Insights
echo ""
echo "9. Creating Application Insights..."
az monitor app-insights component create \
  --resource-group $RESOURCE_GROUP \
  --app $APP_INSIGHTS \
  --location $LOCATION \
  --kind web

# 10. Configure Backend Environment Variables
echo ""
echo "10. Configuring Backend..."
STORAGE_CONN=$(az storage account show-connection-string --name $STORAGE_ACCOUNT --resource-group $RESOURCE_GROUP --query connectionString -o tsv)
INSIGHTS_KEY=$(az monitor app-insights component show --app $APP_INSIGHTS --resource-group $RESOURCE_GROUP --query instrumentationKey -o tsv)

az webapp config appsettings set \
  --resource-group $RESOURCE_GROUP \
  --name $BACKEND_APP \
  --settings \
    APP_ENV=production \
    DATABASE_URL="mssql+pyodbc://${SQL_ADMIN_USER}:${SQL_ADMIN_PASSWORD}@${SQL_SERVER_NAME}.database.windows.net:1433/${SQL_DB_NAME}?driver=ODBC+Driver+18+for+SQL+Server&Encrypt=yes&TrustServerCertificate=no" \
    AZURE_STORAGE_CONNECTION_STRING="$STORAGE_CONN" \
    AZURE_KEY_VAULT_URL="https://${KEYVAULT_NAME}.vault.azure.net/" \
    APPINSIGHTS_INSTRUMENTATION_KEY="$INSIGHTS_KEY" \
    FRONTEND_URL="https://${FRONTEND_APP}.azurewebsites.net"

# Done
echo ""
echo "============================================"
echo "  Setup Complete!"
echo "============================================"
echo ""
echo "Resources Created:"
echo "  Resource Group:    $RESOURCE_GROUP"
echo "  SQL Server:        $SQL_SERVER_NAME.database.windows.net"
echo "  SQL Database:      $SQL_DB_NAME"
echo "  Storage Account:   $STORAGE_ACCOUNT"
echo "  Key Vault:         $KEYVAULT_NAME"
echo "  Container Registry: $ACR_NAME"
echo "  Backend URL:       https://${BACKEND_APP}.azurewebsites.net"
echo "  Frontend URL:      https://${FRONTEND_APP}.azurewebsites.net"
echo ""
echo "SQL Admin Password stored in Key Vault: $KEYVAULT_NAME"
echo ""
echo "Next Steps:"
echo "  1. Run deploy-backend.sh to deploy the backend"
echo "  2. Run deploy-frontend.sh to deploy the frontend"
echo "  3. Configure Azure AD authentication in Azure Portal"
