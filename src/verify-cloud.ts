import Groq from 'groq-sdk';
import axios from 'axios';
import { config } from './config/env.js';
import { agentService } from './services/agent.service.js';
import { hindsightService } from './services/hindsight.service.js';

async function verifyCloudIntegrations() {
  console.log('================================================================');
  console.log('☁️ VENDORLENS — LIVE CLOUD INTEGRATION & HINDSIGHT VERIFICATION');
  console.log('================================================================\n');

  // 1. Confirm Active Mode
  const isCloud = hindsightService.isLiveCloudMode();
  console.log(`--- [1] Active Memory Mode ---`);
  console.log(`Active Mode: ${isCloud ? 'Live Cloud Mode (Hindsight API)' : 'Local Resilient In-Memory Fallback Mode'}`);
  if (!isCloud) {
    console.error('❌ Expected Live Cloud Mode based on .env credentials, but detected fallback.');
    process.exit(1);
  } else {
    console.log('✅ Confirmed Live Cloud Mode.');
  }

  // 2. Verify Groq Authentication & Real LLM Request
  console.log('\n--- [2] Verifying Groq API Authentication & LLM Request ---');
  try {
    const groq = new Groq({ apiKey: config.groqApiKey });
    const completion = await groq.chat.completions.create({
      model: 'openai/gpt-oss-120b',
      messages: [{ role: 'user', content: 'Say "Groq API Connected Successfully" and nothing else.' }],
      temperature: 0.1,
    });
    const reply = completion.choices[0]?.message?.content?.trim();
    console.log(`✅ Groq LLM Connected. Response: "${reply}"`);
  } catch (error: any) {
    console.error('❌ Groq API Authentication Failed:', error.message);
    process.exit(1);
  }

  // 3. Verify Hindsight Cloud Authentication & Bank Creation
  console.log('\n--- [3] Verifying Hindsight Cloud Authentication & Bank ---');
  console.log(`Hindsight URL: ${config.hindsightApiUrl}`);
  console.log(`Bank ID: ${config.hindsightBankId}`);

  try {
    const retainResult = await hindsightService.retain(
      `Cloud Verification Test Memory: Supplier B delivered 100 electrical switches successfully on ${new Date().toISOString()}`,
      { supplierId: 'SUP-B', testRun: true },
      'cloud_verification'
    );
    console.log('✅ Real Hindsight Retain Operation Successful:', retainResult);
  } catch (error: any) {
    console.error('❌ Hindsight Retain Failed:', error.message);
    process.exit(1);
  }

  // 4. Retrieve That Memory in a Separate Request (Recall)
  console.log('\n--- [4] Retrieving Memory in a Separate Request (Recall) ---');
  try {
    await new Promise(r => setTimeout(r, 1000));
    const recalledMemories = await hindsightService.recall('electrical switches', 'SUP-B');
    console.log(`✅ Real Hindsight Recall Operation Successful. Retrieved ${recalledMemories.length} memories.`);
    if (recalledMemories.length > 0) {
      console.log('Sample recalled memory content:', recalledMemories[0].content);
    }
  } catch (error: any) {
    console.error('❌ Hindsight Recall Failed:', error.message);
    process.exit(1);
  }

  // 5. Test Complete Procurement Agent with Groq Tool Calling & Hindsight
  console.log('\n--- [5] Testing Complete Procurement Agent with Groq & Hindsight ---');
  const agentQuery = 'Which supplier should I choose for 100 electrical switches urgently?';
  console.log(`Query: "${agentQuery}"`);

  try {
    const agentResult = await agentService.runAgent(agentQuery);
    console.log(`Agent Tool Calls Executed:`, agentResult.toolCallsTrace.map(t => t.tool));
    console.log(`Agent Response Preview:\n`, agentResult.response.slice(0, 400) + '...');
    console.log('✅ Complete agent execution with live Groq tool calling and Hindsight retrieval passed successfully.');
  } catch (error: any) {
    console.error('❌ Agent Execution Failed:', error.message);
    process.exit(1);
  }

  console.log('\n================================================================');
  console.log('☁️ ALL LIVE CLOUD VERIFICATION CHECKS PASSED SUCCESSFULLY');
  console.log('================================================================');
}

verifyCloudIntegrations().catch(err => {
  console.error('Verification error:', err);
  process.exit(1);
});
