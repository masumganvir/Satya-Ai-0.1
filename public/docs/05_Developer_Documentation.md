# Satya AI - Developer Documentation

## 1. Introduction
Welcome, Developer! This guide explains how to connect your app to Satya AI's deepfake detection tools. 

## 2. API Integration: Step-by-Step

**Step 1: Get Your API Key**
* Log in to the developer portal.
* Generate a new API key.
* Keep this key secret!

**Step 2: Send Media for Analysis**
* Make a `POST` request to our `/v1/analyze` endpoint.
* Include your API key in the header: `Authorization: Bearer YOUR_API_KEY`.
* Attach the media file as `multipart/form-data`.
* **Success:** You will receive a `job_id`.

**Step 3: Get the Results**
* Make a `GET` request to `/v1/jobs/{job_id}`.
* Check the status. If completed, read the `confidence_score`.

## 3. Local Development Setup
If you are contributing to our core code, follow these steps:
1. Clone the repository to your machine.
2. Install Docker.
3. Run the setup script: `./scripts/setup-local.sh`.
4. Start the system: `docker-compose up --build`.

## 4. Coding Rules
* **Python:** Follow PEP 8 rules. Format with `black`.
* **Go:** Format with `gofmt`.
* **Commits:** Write clear and simple commit messages.

---
### Document Control
* **Version:** 1.1.0
* **Date:** 2026-07-05
* **Prepared By:** Dev Rel Team
