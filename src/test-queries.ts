import { agentService } from './services/agent.service.js';

async function testQueries() {
  console.log('================================================================');
  console.log('🧪 TESTING ALL 7 REQUIRED AGENT QUERIES');
  console.log('================================================================\n');

  const queries = [
    'Which supplier should I choose for 100 switches urgently?',
    'Which supplier offers the lowest price?',
    'Which supplier has the best product quality?',
    'Which supplier should I avoid and why?',
    'Compare all three suppliers.',
    'I need 100 switches, but my budget is limited. What do you recommend?',
    'What is the capital of France?',
  ];

  for (let i = 0; i < queries.length; i++) {
    const q = queries[i];
    console.log(`\n--- Query ${i + 1}: "${q}" ---`);
    const result = await agentService.runAgent(q);
    console.log(`Tools Executed:`, result.toolCallsTrace.map(t => t.tool));
    console.log(`Response Snippet:`, result.response.split('\n')[0]);
    console.log(`Response Length:`, result.response.length);
  }

  console.log('\n================================================================');
  console.log('✅ ALL QUERIES TESTED SUCCESSFULLY');
  console.log('================================================================');
}

testQueries().catch(err => {
  console.error('Test query error:', err);
  process.exit(1);
});
