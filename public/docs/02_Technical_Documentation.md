# Satya AI - Technical Documentation

## 1. System Architecture
Satya AI uses a modern, scalable cloud architecture. 

**Key Components:**
* **API Gateway:** Handles all incoming user requests fast.
* **Message Queue (Kafka):** Manages the processing line smoothly.
* **Inference Workers:** Powerful GPU servers that run the AI models.

## 2. Step-by-Step Data Flow
Here is what happens when a user uploads media:
1. **Upload:** Client sends a file to the API Gateway.
2. **Storage:** File is saved temporarily in secure storage (S3).
3. **Queue:** A job is added to the Kafka queue.
4. **Process:** An AI worker picks up the job and analyzes the file.
5. **Save Results:** The worker saves the heatmap and score to the database.
6. **Notify:** The client receives the final report instantly.

## 3. Technology Stack
**Frontend:**
* React.js & Next.js for UI.
* Tailwind CSS for styling.

**Backend:**
* Go for fast API routing.
* Python & FastAPI for AI processing.

**Databases:**
* **PostgreSQL:** Stores user accounts and billing.
* **Vector DB (Milvus):** Stores AI face embeddings.

## 4. Security Measures
* **Encryption:** All data is encrypted at rest and in transit.
* **Access Control:** Role-Based Access Control (RBAC) is enforced.
* **Tokens:** We use short-lived JWTs for authentication.

## 5. Performance Benchmarks
* **Speed (Images):** Under 400 milliseconds.
* **Speed (Video):** Under 30 seconds for a 1-minute clip.
* **Accuracy:** 99.2% overall accuracy.

---
### Document Control
* **Version:** 1.1.0
* **Date:** 2026-07-05
* **Prepared By:** Engineering Team
