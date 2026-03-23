# ProfitOracle X: AI Financial Firewall 

ProfitOracle X is a **Sovereign AI Gateway** designed to provide secure, cost-optimized, and governed access to Large Language Models (LLMs). It acts as a middle-layer between enterprise users and AI providers to ensure data privacy and budget control.

##  Project Architecture
The project is built using a **Decoupled Full-Stack Architecture**:
- **`/client-portal`**: A high-performance frontend built with **React + Vite**, focusing on user experience and real-time chat analytics.
- **`/gateway-core`**: A robust backend infrastructure built with **Next.js (App Router)**, handling the core security and routing logic.

##  Key Features (Engineering Logic)
- **PII Redaction Layer:** Custom regex-based middleware to mask sensitive Indian data (Aadhaar, PAN, Emails) before any cloud transmission.
- **Semantic Caching Framework:** Designed to serve repeated queries from local storage to eliminate redundant API costs.
- **Dynamic Model Routing:** Logic implemented to switch between model tiers (Pro vs Flash) based on real-time budget thresholds.
- **Security-First UI:** Includes dedicated components like `SecurityAlertModal` to inform users of data masking in real-time.

##  Tech Stack
- **Frontend:** React.js, Tailwind CSS, Vite
- **Backend Infrastructure:** Next.js 14 (TypeScript)
- **State Management:** Custom Hooks (`useGateway`) for managing API states.
- **Tools:** ESLint, PostCSS, Git for version control.

##   How it Works
1. User sends a prompt through the dashboard.
2. The Gateway intercepts the request and scrubs sensitive data.
3. It checks the local cache for existing answers.
4. If not found, it routes to the most cost-effective AI model.
5. Logs usage and displays cost analytics to the user.
