import { agentService } from './services/agent.service.js';
import { suppliersService } from './services/suppliers.service.js';
import { hindsightService } from './services/hindsight.service.js';

async function runDemo() {
  console.log('================================================================');
  console.log('🛡️ VENDORLENS — AI PROCUREMENT INTELLIGENCE DEMONSTRATION');
  console.log('================================================================\n');

  // Reset state
  suppliersService.resetData();
  hindsightService.resetMemories();

  console.log('--- Step 1: Initial Procurement Query ---');
  const query1 = 'Which supplier should I choose for 100 electrical switches? I need them urgently.';
  console.log(`User: "${query1}"\n`);

  const result1 = await agentService.runAgent(query1);
  console.log('--- Agent Tool Calls Trace ---');
  result1.toolCallsTrace.forEach((t, i) => {
    console.log(`[Tool ${i + 1}] ${t.tool}`);
  });

  console.log('\n--- Agent Recommendation Response ---');
  console.log(result1.response);
  console.log('\n----------------------------------------------------------------\n');

  console.log('--- Step 2: Record New Experience (Supplier B delivers late) ---');
  const newExpPrompt = 'Record a new purchase experience: Supplier B (PowerLine Solutions) delivered 100 electrical switches late by 4 days due to supply chain issues.';
  console.log(`User: "${newExpPrompt}"\n`);

  const result2 = await agentService.runAgent(newExpPrompt);
  console.log('--- Agent Response ---');
  console.log(result2.response);
  console.log('\n----------------------------------------------------------------\n');

  console.log('--- Step 3: Re-evaluating the Same Urgent Query after New Memory ---');
  const query2 = 'Which supplier should I choose for 100 electrical switches? I need them urgently.';
  console.log(`User: "${query2}"\n`);

  const result3 = await agentService.runAgent(query2);
  console.log('--- Agent Tool Calls Trace ---');
  result3.toolCallsTrace.forEach((t, i) => {
    console.log(`[Tool ${i + 1}] ${t.tool}`);
  });

  console.log('\n--- Updated Agent Recommendation Response (Influenced by Hindsight) ---');
  console.log(result3.response);
  console.log('\n================================================================');
  console.log('✅ DEMONSTRATION COMPLETED SUCCESSFULLY');
  console.log('================================================================');
}

runDemo().catch(err => {
  console.error('Demo error:', err);
  process.exit(1);
});
