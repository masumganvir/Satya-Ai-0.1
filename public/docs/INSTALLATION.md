# Satya AI - Installation Guide

## Cloud Deployment (Recommended)
Follow these steps to deploy Satya AI to a Kubernetes cluster (EKS, GKE).

**Step 1: Add the Repository**
Open your terminal and run:
```bash
helm repo add satya-ai https://charts.satya.ai/internal
helm repo update
```

**Step 2: Create a Namespace**
Create a secure area for the app:
```bash
kubectl create namespace satya-prod
```

**Step 3: Install the App**
Deploy the core system:
```bash
helm install satya-core satya-ai/core -n satya-prod -f values-prod.yaml
```

## Local Testing
Want to test on your own computer? Follow these steps:

1. Clone the project code to your PC.
2. Ensure you have Node.js (v18+), npm, PostgreSQL, and Redis installed and running locally.
3. Start the installer script which will automatically install all dependencies and run the servers:
   ```bash
   python install_requirements.py
   ```
   Or on Windows, simply double-click `run.bat`.

4. Alternatively, you can run the commands manually step-by-step:
   ```bash
   npm install
   npm install --prefix server
   npx --prefix server prisma generate
   npx --prefix server prisma migrate dev
   npm run dev:all
   ```

*Note: For full AI speed on your computer, you need an NVIDIA GPU.*

