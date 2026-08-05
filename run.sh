#!/bin/bash

# Navigate to script directory
cd "$(dirname "$0")"

echo "==================================================="
echo "              SATYA AI - LAUNCHER"
echo "==================================================="
echo
echo "Pre-requisites reminder:"
echo "1. Ensure PostgreSQL is installed and running locally on port 5432"
echo "2. Ensure Redis server is installed and running locally on port 6379"
echo
read -p "Confirm PostgreSQL and Redis are running locally, then press Enter to continue..."

# Check if python3 is installed
if command -v python3 &>/dev/null; then
    python3 install_requirements.py
elif command -v python &>/dev/null; then
    python install_requirements.py
else
    echo "[!] Python is not installed or not in PATH."
    echo "Running NPM command sequence directly..."
    
    # Check if Node is installed
    if ! command -v node &>/dev/null; then
        echo "[-] Node.js is NOT installed!"
        echo "Please download and install Node.js (v18+) from: https://nodejs.org/"
        echo
        exit 1
    fi
    
    echo "[1/5] Node.js found. Installing root dependencies..."
    npm install
    
    echo "[2/5] Installing server dependencies..."
    npm install --prefix server
    
    echo "[3/5] Generating Prisma database client..."
    cd server && npx prisma generate && cd ..
    
    echo "[4/5] Checking and running Database Migrations..."
    cd server && npx prisma migrate dev --name init && cd ..
    
    echo "[5/5] Starting application (Frontend + Backend)..."
    npm run dev:all
fi
