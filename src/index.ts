import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { router as agentRouter } from './routes/agent.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', agentRouter);

app.get('/', (req, res) => {
  res.json({
    name: 'VendorLens API',
    description: 'AI-powered procurement intelligence assistant with Hindsight memory & Groq LLM',
    endpoints: {
      health: 'GET /api/health',
      suppliers: 'GET /api/suppliers',
      orders: 'GET /api/orders',
      chat: 'POST /api/chat { "message": "..." }',
      recordExperience: 'POST /api/experiences { supplierId, productName, quantity, totalCostUSD, status, notes }',
      reset: 'POST /api/reset',
    },
  });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, () => {
    console.log(`🛡️ VendorLens backend running on http://localhost:${config.port}`);
  });
}

export default app;
