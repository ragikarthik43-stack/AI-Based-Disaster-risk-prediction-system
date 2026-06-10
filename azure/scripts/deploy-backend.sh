#!/bin/bash
# Deploy Backend to Azure App Service
set -e

RESOURCE_GROUP="disaster-risk-rg"
ACR_NAME="disaster-riskacr"
BACKEND_APP="disaster-risk-api"

echo "Building backend Docker image..."
cd ../..
docker build -t ${ACR_NAME}.azurecr.io/disaster-risk-backend:latest -f backend/Dockerfile backend/

echo "Pushing to Azure Container Registry..."
az acr login --name $ACR_NAME
docker push ${ACR_NAME}.azurecr.io/disaster-risk-backend:latest

echo "Deploying to App Service..."
az webapp config container set \
  --resource-group $RESOURCE_GROUP \
  --name $BACKEND_APP \
  --docker-custom-image-name ${ACR_NAME}.azurecr.io/disaster-risk-backend:latest \
  --docker-registry-server-url https://${ACR_NAME}.azurecr.io

echo "Restarting App Service..."
az webapp restart --resource-group $RESOURCE_GROUP --name $BACKEND_APP

echo "Backend deployed successfully!"
echo "URL: https://${BACKEND_APP}.azurewebsites.net"
