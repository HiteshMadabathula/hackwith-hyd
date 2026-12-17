# 🛡️ VendorLens — AI Procurement Intelligence Assistant

**VendorLens** is an AI-powered procurement intelligence assistant built for businesses to make data-driven supplier decisions. It combines structured supplier data (prices, delivery reliability, quality ratings, and stock) with contextual long-term memory via **Hindsight** and reasoning powered by the **Groq LLM**.

---

## 🏗️ Architecture & Core Tools

VendorLens is built using a modular Node.js, TypeScript, and Express.js backend architecture with Zod input validation and 5 core AI tools:

1. **`search_suppliers`** — Search suppliers by product name and minimum stock availability.
2. **`compare_suppliers`** — Compare price, quality, delivery reliability, and speed using actual structured data.
3. **`retrieve_supplier_memories`** — Retrieve past experiences, delivery delays, and quality feedback through **Hindsight**.
4. **`record_supplier_experience`** — Save new purchase experiences, update supplier metrics, and store contextual memories in Hindsight.
5. **`recommend_supplier`** — Synthesize structured supplier data with Hindsight memories to provide evidence-backed recommendations and trade-off explanations.

---

## 🚀 Quick Start & Local Testing

### 1. Prerequisites
- Node.js (v18+ recommended)
- npm

### 2. Installation
```bash
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env` and configure your API keys (optional: defaults include robust local fallback simulation for offline testing and hackathon zero-friction demos):
```env
PORT=3000
GROQ_API_KEY=your_groq_api_key_here
HINDSIGHT_API_URL=https://api.hindsight.vectorize.io/v1
HINDSIGHT_API_KEY=your_hindsight_api_key_here
HINDSIGHT_BANK_ID=vendorlens-procurement
```

### 4. Running the Demonstration Script
Run the end-to-end demonstration scenario (querying urgent electrical switches, recording a late delivery experience for Supplier B, and observing how Hindsight updates recommendations):
```bash
npm run demo
```

### 5. Running Unit Tests
```bash
npm test
```

### 6. Starting the Express Server
```bash
npm run dev
```

---

## 📋 Example Demonstration Scenario

### Scenario Setup (3 Fictional Electrical Suppliers)
- **Supplier A (VoltCraft Electricals):** Cheapest ($1.20/switch), but delivery reliability is **75%** (history of delayed deliveries).
- **Supplier B (PowerLine Solutions):** Slightly more expensive ($1.50/switch), but consistently reliable (**98%**, avg 2-day delivery).
- **Supplier C (ElectroMax Trading):** Competitive pricing ($1.30/switch), but history of defective products.

### Query 1: Urgent Procurement
> *"Which supplier should I choose for 100 electrical switches? I need them urgently."*

**Agent Process & Recommendation:**
1. Calls `search_suppliers` and `compare_suppliers` to find switch pricing and metrics.
2. Calls `retrieve_supplier_memories` from Hindsight, finding:
   - `mem-001`: VoltCraft delivered 4 days late.
   - `mem-002`: PowerLine Solutions delivered 1 day early in pristine condition.
   - `mem-003`: ElectroMax supplied 15% defective switches.
3. **Recommendation:** **Supplier B (PowerLine Solutions)**.
   - *Reasoning:* Even though Supplier A is cheaper ($1.20 vs $1.50, saving $30), the request is **urgent**. Supplier B's 98% reliability and pristine record in Hindsight justify the small price premium to avoid costly project downtime.

### Recording New Experience & Re-evaluating
When Supplier B experiences a late delivery and the event is recorded via `record_supplier_experience`:
- Hindsight retains the new observation.
- Future procurement recommendations adapt dynamically based on the updated memory.
