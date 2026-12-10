<div align="center">

<h1>⛓️ Prescription Verification API &amp; Smart Contract Orchestrator</h1>

<p>
  <img src="https://img.shields.io/badge/Service-Backend%20%26%20Blockchain-0369a1?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Security-ZKP%20%26%20Cryptographic%20Signatures-16a34a?style=for-the-badge" />
</p>

<p>
  Core verification API integrating <b>Blockchain Smart Contracts</b>, cryptographic prescriber signatures, and <b>Zero-Knowledge Proof (ZKP)</b> validation for the <b>AI-Powered Blockchain Smart Healthcare Prescription Verification</b> system.
</p>

<img src="https://skillicons.dev/icons?i=nodejs,express,js,mongodb,postgres&theme=dark" />
<br/><br/>
<img src="https://img.shields.io/badge/Smart%20Contracts-21262d?style=flat-square" />
<img src="https://img.shields.io/badge/Zero--Knowledge%20Proofs-21262d?style=flat-square" />
<img src="https://img.shields.io/badge/REST%20API-21262d?style=flat-square" />
<img src="https://img.shields.io/badge/JWT%20Auth-21262d?style=flat-square" />

</div>

<br/>

---

## 🔗 Ecosystem Repositories

| Component | Repository | Description |
| :--- | :--- | :--- |
| **Main Hub** | [`ai-smart-healthcare-prescription-verification`](https://github.com/shamodhas/ai-smart-healthcare-prescription-verification) | System architecture, overview &amp; documentation |
| **AI Service** | [`prescription-ocr-ai-service`](https://github.com/shamodhas/prescription-ocr-ai-service) | TrOCR handwritten prescription OCR service |
| **Frontend App** | [`prescription-verification-web`](https://github.com/shamodhas/prescription-verification-web) | Dispensary &amp; clinical web portal |

---

## ⚙️ Responsibilities & Directory Structure

- **Verification Orchestration:** Receives prescription uploads from the clinical frontend and coordinates OCR extraction with `prescription-ocr-ai-service`.
- **On-Chain Enforcement:** Validates doctor cryptographic signatures, dispense quotas, and prescription expiration states via smart contracts.
- **Privacy-Preserving Audits:** Verifies prescription validity using Zero-Knowledge Proofs without exposing sensitive patient records.

```text
prescription-verification-api/
├── config/          # Environment, database & blockchain network configs
├── controllers/     # Request handlers for prescriptions, verification & audits
├── middleware/      # Authentication, validation & file upload middleware
├── models/          # Data schemas & verification ledger models
├── routes/          # Express REST API route definitions
├── services/        # AI service client, smart contract & ZKP verification logic
├── uploads/         # Temporary prescription upload buffer
├── .env.example     # Environment variable template
├── package.json     # Node.js dependencies & scripts
└── server.js        # Express server entry point
```

---

## 🚀 Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Set `AI_SERVICE_URL`, blockchain RPC credentials, contract addresses, and database connection strings inside `.env`.
3. **Start the API server:**
   ```bash
   node server.js
   ```