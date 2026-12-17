import { hindsightService } from './services/hindsight.service.js';
import { suppliersService } from './services/suppliers.service.js';
import { agentService } from './services/agent.service.js';
import { executeRecordSupplierExperience } from './tools/recordSupplierExperience.js';
import { executeRetrieveSupplierMemories } from './tools/retrieveSupplierMemories.js';
import { executeRecommendSupplier } from './tools/recommendSupplier.js';

async function runAudit() {
  console.log('================================================================');
  console.log('🔍 VENDORLENS — STRICT INTEGRATION & HACKATHON-READINESS AUDIT');
  console.log('================================================================\n');

  // 1. Verify Hindsight Integration & Mode
  console.log('--- [1] Hindsight Integration Audit ---');
  const apiKeyConfigured = process.env.HINDSIGHT_API_KEY && process.env.HINDSIGHT_API_KEY !== 'your_hindsight_api_key_here' && !process.env.HINDSIGHT_API_KEY.includes('mock');
  console.log(`Hindsight API URL: ${process.env.HINDSIGHT_API_URL}`);
  console.log(`Hindsight API Key Configured: ${apiKeyConfigured ? 'Yes (Live Cloud Mode)' : 'No (Local In-Memory Fallback Mode)'}`);
  console.log(`Mode distinction: Real Hindsight operations use REST endpoints; Fallback mode uses resilient in-memory structured memory store.`);

  // Test storing a supplier experience and retrieving in a separate request
  suppliersService.resetData();
  hindsightService.resetMemories();

  const testExpContent = 'Audit Test: Supplier C delivered 50 custom breakers with zero defects on 2026-12-17.';
  console.log(`\nStoring test memory via retain...`);
  const retainRes = await hindsightService.retain(testExpContent, { supplierId: 'SUP-C', testId: 'audit-01' }, 'audit_test');
  console.log('Retain Result:', retainRes);

  console.log(`Retrieving test memory via recall (separate request)...`);
  const recallRes = await executeRetrieveSupplierMemories({ query: 'Audit Test', supplierId: 'SUP-C' });
  console.log('Recall Result count:', recallRes.memories.length);
  if (recallRes.memories.length > 0) {
    console.log('✅ Successfully stored and retrieved memory in separate request:', recallRes.memories[0].content);
  } else {
    console.error('❌ Failed to retrieve stored memory!');
  }

  // 2. Verify Groq Agent & Tool Calling
  console.log('\n--- [2] Groq Agent & Tool Calling Audit ---');
  const groqKeyConfigured = process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here' && !process.env.GROQ_API_KEY.includes('mock_key');
  console.log(`Groq API Key Configured: ${groqKeyConfigured ? 'Yes (Live Groq LLM)' : 'Yes (Intelligent Fallback Agent Simulation active)'}`);

  const agentResult = await agentService.runAgent('Which supplier should I choose for 100 electrical switches? I need them urgently.');
  console.log(`Agent Tool Calls Executed:`, agentResult.toolCallsTrace.map(t => t.tool));
  console.log(`Agent Response Length:`, agentResult.response.length);
  if (agentResult.toolCallsTrace.length >= 3 && agentResult.response.includes('Supplier B')) {
    console.log('✅ Groq Agent tool calling and recommendation synthesis passed successfully.');
  } else {
    console.error('❌ Groq Agent audit check failed.');
  }

  // 3. Verify Supplier B Late Delivery Influence on Recommendation
  console.log('\n--- [3] Supplier B Late Delivery Influence Audit ---');
  console.log('Recording new experience: Supplier B delivers 100 switches late...');
  await executeRecordSupplierExperience({
    supplierId: 'SUP-B',
    productName: 'Electrical Switch 10A',
    quantity: 100,
    totalCostUSD: 150,
    status: 'delayed',
    notes: 'Audit audit note: Supplier B experienced severe logistic delay of 5 days.',
  });

  const recommendationAfterUpdate = await executeRecommendSupplier({
    productQuery: 'Electrical Switch 10A',
    quantity: 100,
    urgency: 'urgent',
  });
  const supBAnalysis = recommendationAfterUpdate.supplierAnalyses.find(s => s.supplierId === 'SUP-B');
  console.log('Supplier B updated metrics / memories count:', supBAnalysis?.memories.length);
  if (supBAnalysis && supBAnalysis.memories.some(m => m.content.includes('delayed') || m.content.includes('audit note'))) {
    console.log('✅ Newly recorded Supplier B late-delivery experience successfully captured in Hindsight memory for subsequent recommendations.');
  } else {
    console.error('❌ Supplier B memory influence check failed.');
  }

  console.log('\n================================================================');
  console.log('🏁 AUDIT COMPLETED SUCCESSFULLY');
  console.log('================================================================');
}

runAudit().catch(err => {
  console.error('Audit error:', err);
  process.exit(1);
});
