 ProfitOracle : AI Financial Firewall 

ProfitOracle X is a **Sovereign AI Gateway** designed to provide secure, cost-optimized, and governed access to Large Language Models (LLMs) like Gemini.

  Key Features
- **PII Redaction:** Automatically masks sensitive Indian data (Aadhaar, PAN, Emails) before it reaches the cloud.
- **Semantic Caching:** Reduces API costs by up to 60% by serving repeated queries locally.
- **Dynamic Model Routing:** Automatically switches between 'High-Quality' and 'Low-Cost' models based on real-time budget tracking.
- **Sovereign Data Handling:** The entire gateway logic stays within the organization's firewall.

 Tech Stack
- **Frontend:** React.js
- **Backend:** Python (FastAPI / Flask)
- **AI Integration:** Google Gemini API
- **Security:** Custom Regex-based PII Masking Engine

  How it Works
1. User sends a prompt through the dashboard.
2. The Gateway intercepts the request and scrubs sensitive data.
3. It checks the local cache for existing answers.
4. If not found, it routes to the most cost-effective AI model.
5. Logs usage and displays cost analytics to the user.
