#!/bin/bash
# Deploy Frontend to Azure App Service
set -e

RESOURCE_GROUP="disaster-risk-rg"
ACR_NAME="disaster-riskacr"
FRONTEND_APP="disaster-risk-web"

echo "Building frontend Docker image..."
cd ../..
docker build -t ${ACR_NAME}.azurecr.io/disaster-risk-frontend:latest -f frontend/Dockerfile frontend/

echo "Pushing to Azure Container Registry..."
az acr login --name $ACR_NAME
docker push ${ACR_NAME}.azurecr.io/disaster-risk-frontend:latest

echo "Deploying to App Service..."
az webapp config container set \
  --resource-group $RESOURCE_GROUP \
  --name $FRONTEND_APP \
  --docker-custom-image-name ${ACR_NAME}.azurecr.io/disaster-risk-frontend:latest \
  --docker-registry-server-url https://${ACR_NAME}.azurecr.io

echo "Restarting App Service..."
az webapp restart --resource-group $RESOURCE_GROUP --name $FRONTEND_APP

echo "Frontend deployed successfully!"
echo "URL: https://${FRONTEND_APP}.azurewebsites.net"
