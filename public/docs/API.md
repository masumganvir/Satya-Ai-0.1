# Satya AI - API Reference

## 1. Quick Start
Use this API to send files to Satya AI and get deepfake scores back.

**Base URL:**
`https://api.satya.ai/v1`

**Authentication:**
Include your token in every request header.
`Authorization: Bearer YOUR_API_KEY`

## 2. Step 1: Send a File for Analysis

**Endpoint:** `POST /analyze`

**How to use:**
* Send the file as `multipart/form-data`.
* Attach the video, audio, or image to the `file` field.

**Success Response:**
```json
{
  "job_id": "req_8f73b...",
  "status": "processing",
  "eta_seconds": 15
}
```

## 3. Step 2: Get the Results

**Endpoint:** `GET /jobs/{job_id}`

**How to use:**
* Take the `job_id` from Step 1.
* Put it in the URL.

**Success Response:**
```json
{
  "job_id": "req_8f73b...",
  "status": "completed",
  "results": {
    "is_fake": true,
    "confidence_score": 98.5,
    "heatmap_image_url": "https://..."
  }
}
```

## 4. Rate Limits
* **Free Tier:** 100 scans per minute.
* **Enterprise Tier:** 5,000+ scans per minute.
