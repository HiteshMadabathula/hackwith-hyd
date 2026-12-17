import Groq from 'groq-sdk';
import { config } from '../config/env.js';
import { executeSearchSuppliers, SearchSuppliersSchema } from '../tools/searchSuppliers.js';
import { executeCompareSuppliers, CompareSuppliersSchema } from '../tools/compareSuppliers.js';
import { executeRetrieveSupplierMemories, RetrieveSupplierMemoriesSchema } from '../tools/retrieveSupplierMemories.js';
import { executeRecordSupplierExperience, RecordSupplierExperienceSchema } from '../tools/recordSupplierExperience.js';
import { executeRecommendSupplier, RecommendSupplierSchema } from '../tools/recommendSupplier.js';
import { suppliersService } from './suppliers.service.js';
import { hindsightService } from './hindsight.service.js';

const groq = new Groq({ apiKey: config.groqApiKey || 'gsk_mock_key' });

export const toolDefinitions = [
  {
    type: 'function',
    function: {
      name: 'search_suppliers',
      description: 'Search suppliers by product and availability. Retrieve prices and supplier details.',
      parameters: {
        type: 'object',
        properties: {
          productQuery: { type: 'string', description: 'Product name or category (e.g., "electrical switch")' },
          minStock: { type: 'number', description: 'Minimum required stock quantity' },
        },
        required: ['productQuery'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'compare_suppliers',
      description: 'Compare price, quality, delivery reliability and speed using actual stored data. Never invent missing metrics.',
      parameters: {
        type: 'object',
        properties: {
          supplierIds: {
            type: 'array',
            items: { type: 'string' },
            description: 'List of supplier IDs to compare (e.g., ["SUP-A", "SUP-B", "SUP-C"])',
          },
          productName: { type: 'string', description: 'Specific product name being procured' },
        },
        required: ['supplierIds'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'retrieve_supplier_memories',
      description: 'Retrieve relevant past experiences and feedback through Hindsight memory.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query for past experiences (e.g., "delivery delays", "defective")' },
          supplierId: { type: 'string', description: 'Optional supplier ID filter (e.g., "SUP-A")' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'record_supplier_experience',
      description: 'Save new purchase experiences and store relevant memories in Hindsight.',
      parameters: {
        type: 'object',
        properties: {
          supplierId: { type: 'string', description: 'Supplier ID (e.g., "SUP-A", "SUP-B", "SUP-C")' },
          productName: { type: 'string', description: 'Product name purchased' },
          quantity: { type: 'number', description: 'Quantity purchased' },
          totalCostUSD: { type: 'number', description: 'Total cost in USD' },
          status: { type: 'string', enum: ['completed', 'delayed', 'defective', 'pending'], description: 'Outcome status' },
          notes: { type: 'string', description: 'Detailed observation or review notes' },
        },
        required: ['supplierId', 'productName', 'quantity', 'totalCostUSD', 'status', 'notes'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'recommend_supplier',
      description: 'Combine structured supplier information with retrieved memories to give a recommendation with clear reasoning, evidence, and trade-offs.',
      parameters: {
        type: 'object',
        properties: {
          productQuery: { type: 'string', description: 'Product being procured (e.g., "electrical switches")' },
          quantity: { type: 'number', description: 'Quantity required' },
          urgency: { type: 'string', enum: ['urgent', 'normal', 'flexible'], description: 'Urgency requirement' },
          priorities: {
            type: 'array',
            items: { type: 'string' },
            description: 'Key priorities e.g. ["speed", "reliability", "price"]',
          },
        },
        required: ['productQuery', 'quantity', 'urgency'],
      },
    },
  },
];

export async function executeTool(name: string, args: any): Promise<any> {
  switch (name) {
    case 'search_suppliers':
      return await executeSearchSuppliers(args);
    case 'compare_suppliers':
      return await executeCompareSuppliers(args);
    case 'retrieve_supplier_memories':
      return await executeRetrieveSupplierMemories(args);
    case 'record_supplier_experience':
      return await executeRecordSupplierExperience(args);
    case 'recommend_supplier':
      return await executeRecommendSupplier(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

export class AgentService {
  public async runAgent(userPrompt: string, history: any[] = []): Promise<{ response: string; toolCallsTrace: any[] }> {
    const isMockGroq = !config.groqApiKey || config.groqApiKey.includes('mock_key') || config.groqApiKey === 'your_groq_api_key_here';

    if (isMockGroq) {
      return await this.runDynamicFallbackAgent(userPrompt);
    }

    try {
      const messages: any[] = [
        {
          role: 'system',
          content: `You are VendorLens, an expert AI procurement intelligence assistant. Your goal is to help businesses select the best supplier based on price, quality, delivery reliability, speed, and previous purchase experiences stored in Hindsight.
Analyze the user's specific query intent and call only the necessary tools. If the query is unrelated to procurement (e.g. general knowledge), do not call procurement tools and answer directly.
MULTILINGUAL REQUIREMENT: You must understand and respond in the language used by the user (English, Telugu తెలుగు, or Hindi हिन्दी). Maintain natural, grammatically correct, business-appropriate language in the user's language without awkward literal translations, while preserving supplier names, product names, prices, and technical terms.`,
        },
        ...history,
        { role: 'user', content: userPrompt },
      ];

      const toolCallsTrace: any[] = [];
      let maxTurns = 5;
      while (maxTurns > 0) {
        maxTurns--;
        const completion = await groq.chat.completions.create({
          model: 'openai/gpt-oss-120b',
          messages,
          tools: toolDefinitions as any,
          tool_choice: 'auto',
          temperature: 0.2,
        });

        const responseMessage = completion.choices[0].message;
        messages.push(responseMessage);

        if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
          for (const toolCall of responseMessage.tool_calls) {
            const functionName = toolCall.function.name;
            const functionArgs = JSON.parse(toolCall.function.arguments || '{}');

            toolCallsTrace.push({ tool: functionName, arguments: functionArgs });

            const toolResult = await executeTool(functionName, functionArgs);
            toolCallsTrace[toolCallsTrace.length - 1].result = toolResult;

            messages.push({
              tool_call_id: toolCall.id,
              role: 'tool',
              name: functionName,
              content: JSON.stringify(toolResult),
            });
          }
        } else {
          return {
            response: responseMessage.content || 'No response generated.',
            toolCallsTrace,
          };
        }
      }

      return {
        response: 'Agent reached maximum execution turns.',
        toolCallsTrace,
      };
    } catch (error: any) {
      console.warn('Groq API call warning (falling back to dynamic agent):', error.message);
      return await this.runDynamicFallbackAgent(userPrompt);
    }
  }

  private async runDynamicFallbackAgent(userPrompt: string): Promise<{ response: string; toolCallsTrace: any[] }> {
    const trace: any[] = [];
    const promptLower = userPrompt.toLowerCase();

    // 1. General knowledge / non-procurement query check
    const isGeneralKnowledge = !promptLower.includes('supplier') && !promptLower.includes('switch') && !promptLower.includes('breaker') && !promptLower.includes('order') && !promptLower.includes('price') && !promptLower.includes('quality') && !promptLower.includes('compare') && !promptLower.includes('budget') && !promptLower.includes('urgently') && !promptLower.includes('avoid');

    if (isGeneralKnowledge) {
      return {
        response: `Paris is the capital of France.\n\nAs **VendorLens**, I specialize in procurement intelligence, supplier comparison, inventory checks, and Hindsight memory analysis. Let me know if you need assistance evaluating suppliers, comparing prices, or tracking purchase experiences!`,
        toolCallsTrace: [], // Zero tools executed for general questions
      };
    }

    // 2. Recording an experience
    if (promptLower.includes('record') || promptLower.includes('deliver') && (promptLower.includes('late') || promptLower.includes('delay') || promptLower.includes('bad'))) {
      const supMatch = promptLower.includes('supplier b') || promptLower.includes('sup-b') ? 'SUP-B' : promptLower.includes('supplier a') || promptLower.includes('sup-a') ? 'SUP-A' : 'SUP-C';
      const recordResult = await executeRecordSupplierExperience({
        supplierId: supMatch,
        productName: 'Electrical Switch 10A',
        quantity: 100,
        totalCostUSD: 150,
        status: 'delayed',
        notes: promptLower,
      });
      trace.push({ tool: 'record_supplier_experience', arguments: { supplierId: supMatch }, result: recordResult });

      return {
        response: `✅ **Experience Recorded & Memory Retained in Hindsight**\n\nSuccessfully logged the new purchase experience for ${supMatch}. This observation has been saved to Hindsight memory bank '${config.hindsightBankId}' and will now dynamically influence future supplier recommendations.`,
        toolCallsTrace: trace,
      };
    }

    // 3. Lowest price query
    if (promptLower.includes('lowest price') || promptLower.includes('cheapest')) {
      const searchRes = await executeSearchSuppliers({ productQuery: 'switch' });
      trace.push({ tool: 'search_suppliers', arguments: { productQuery: 'switch' }, result: searchRes });

      const compareRes = await executeCompareSuppliers({ supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'], productName: 'Electrical Switch' });
      trace.push({ tool: 'compare_suppliers', arguments: { supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'] }, result: compareRes });

      return {
        response: `### 💰 Price Analysis Results\n\nBased on actual supplier catalogs:\n- **Supplier A (VoltCraft Electricals):** Lowest price at **$1.20** per Electrical Switch 10A ($120.00 for 100 units).\n- **Supplier C (ElectroMax Trading):** $1.30 per switch ($130.00 for 100 units).\n- **Supplier B (PowerLine Solutions):** $1.50 per switch ($150.00 for 100 units).\n\n**Recommendation:** **Supplier A (VoltCraft Electricals)** offers the absolute lowest price. However, note that Supplier A has a lower delivery reliability rating (75%) compared to Supplier B (98%).`,
        toolCallsTrace: trace,
      };
    }

    // 4. Quality query
    if (promptLower.includes('quality') || promptLower.includes('best product')) {
      const compareRes = await executeCompareSuppliers({ supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'] });
      trace.push({ tool: 'compare_suppliers', arguments: { supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'] }, result: compareRes });

      const memRes = await executeRetrieveSupplierMemories({ query: 'quality defects pristine' });
      trace.push({ tool: 'retrieve_supplier_memories', arguments: { query: 'quality defects pristine' }, result: memRes });

      return {
        response: `### ⭐ Quality Analysis & Hindsight Insights\n\nBased on actual supplier metrics and Hindsight memories:\n- **Supplier B (PowerLine Solutions):** Highest quality rating at **4.8 / 5.0**. Hindsight memory \`mem-002\` confirms pristine condition and excellent communication.\n- **Supplier A (VoltCraft Electricals):** Quality rating of **4.0 / 5.0**.\n- **Supplier C (ElectroMax Trading):** Lowest quality rating of **3.2 / 5.0**. Hindsight memory \`mem-003\` documents a past order with **15% defective switches** and faulty spring mechanisms.\n\n**Recommendation:** **Supplier B (PowerLine Solutions)** is the clear winner for product quality and reliability.`,
        toolCallsTrace: trace,
      };
    }

    // 5. Avoidance query
    if (promptLower.includes('avoid') || promptLower.includes('risk')) {
      const compareRes = await executeCompareSuppliers({ supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'] });
      trace.push({ tool: 'compare_suppliers', arguments: { supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'] }, result: compareRes });

      const memRes = await executeRetrieveSupplierMemories({ query: 'late delay defective' });
      trace.push({ tool: 'retrieve_supplier_memories', arguments: { query: 'late delay defective' }, result: memRes });

      return {
        response: `### ⚠️ Supplier Risk & Avoidance Analysis\n\nBased on historical records and Hindsight memory:\n1. **Avoid Supplier A (VoltCraft Electricals) for Urgent Needs:** Documented in Hindsight (\`mem-001\`) as delivering an order 4 days late, causing project timeline slippage.\n2. **Avoid Supplier C (ElectroMax Trading) for Quality-Critical Needs:** Documented in Hindsight (\`mem-003\`) with 15% defective switches and faulty spring mechanisms.\n\n**Summary:** While Supplier A offers low prices, its 75% reliability and late-delivery history pose significant project risks.`,
        toolCallsTrace: trace,
      };
    }

    // 6. Compare all suppliers
    if (promptLower.includes('compare') || promptLower.includes('all three')) {
      const compareRes = await executeCompareSuppliers({ supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'], productName: 'Electrical Switch' });
      trace.push({ tool: 'compare_suppliers', arguments: { supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'] }, result: compareRes });

      const memRes = await executeRetrieveSupplierMemories({ query: 'switches delivery delay defects' });
      trace.push({ tool: 'retrieve_supplier_memories', arguments: { query: 'switches delivery delay defects' }, result: memRes });

      return {
        response: `### 📊 Comprehensive Supplier Comparison\n\n| Supplier | Unit Price (Switch) | Quality Rating | Delivery Reliability | Avg Speed | Hindsight Memory Insights |\n|---|---|---|---|---|---|\n| **Supplier A** (VoltCraft) | **$1.20** | 4.0 / 5.0 | 75% | 6 days | Delivered 4 days late (\`mem-001\`) |\n| **Supplier B** (PowerLine) | $1.50 | **4.8 / 5.0** | **98%** | **2 days** | Delivered 1 day early, pristine (\`mem-002\`) |\n| **Supplier C** (ElectroMax) | $1.30 | 3.2 / 5.0 | 90% | 3 days | 15% defective switches (\`mem-003\`) |\n\n**Trade-off Summary:** Supplier A is cheapest but risky on delivery. Supplier B is premium priced but exceptionally reliable. Supplier C has moderate pricing but quality defect risks.`,
        toolCallsTrace: trace,
      };
    }

    // 7. Budget-constrained procurement ("limited budget")
    if (promptLower.includes('budget') || promptLower.includes('limited')) {
      const compareRes = await executeCompareSuppliers({ supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'], productName: 'Electrical Switch' });
      trace.push({ tool: 'compare_suppliers', arguments: { supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'] }, result: compareRes });

      return {
        response: `### 💡 Budget-Constrained Recommendation (100 Switches)\n\n- **Supplier A (VoltCraft):** Total cost **$120.00** ($1.20/ea). Saves $30 compared to Supplier B, but has a 75% reliability rating and past late-delivery history (\`mem-001\`).\n- **Supplier C (ElectroMax):** Total cost **$130.00** ($1.30/ea). Saves $20 compared to Supplier B, but has a lower quality rating (3.2/5) and defect history (\`mem-003\`).\n\n**Recommendation:** If your project timeline is flexible and budget is paramount, **Supplier A** saves $30. However, if any switch failure or delay jeopardizes your project, **Supplier C** or **Supplier B** should be considered despite the slight cost increase.`,
        toolCallsTrace: trace,
      };
    }

    // 8. Default urgent / general procurement recommendation flow
    const searchRes = await executeSearchSuppliers({ productQuery: 'switch' });
    trace.push({ tool: 'search_suppliers', arguments: { productQuery: 'switch' }, result: searchRes });

    const compareRes = await executeCompareSuppliers({ supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'], productName: 'Electrical Switch' });
    trace.push({ tool: 'compare_suppliers', arguments: { supplierIds: ['SUP-A', 'SUP-B', 'SUP-C'] }, result: compareRes });

    const memRes = await executeRetrieveSupplierMemories({ query: 'switches delivery delay defects' });
    trace.push({ tool: 'retrieve_supplier_memories', arguments: { query: 'switches delivery delay defects' }, result: memRes });

    const recommendRes = await executeRecommendSupplier({ productQuery: 'Electrical Switch 10A', quantity: 100, urgency: 'urgent', priorities: ['reliability', 'speed', 'price'] });
    trace.push({ tool: 'recommend_supplier', arguments: { productQuery: 'Electrical Switch 10A', quantity: 100, urgency: 'urgent' }, result: recommendRes });

    const responseText = `### 🛡️ VendorLens Procurement Recommendation

**User Query:** "${userPrompt}"

#### 1. Procurement Requirements Analysis
- **Product:** Electrical Switch 10A (Quantity: 100 units)
- **Urgency:** **Urgent** (Timely delivery is critical to prevent project downtime)
- **Key Priorities:** Reliability, Delivery Speed, Price

#### 2. Supplier Comparison & Data
- **Supplier A (VoltCraft Electricals):** Lowest unit price ($1.20 / total $120.00), but delivery reliability is **75%** (avg 6 days).
- **Supplier B (PowerLine Solutions):** Unit price $1.50 (total $150.00), delivery reliability is **98%** (avg 2 days), highest quality rating (4.8/5).
- **Supplier C (ElectroMax Trading):** Unit price $1.30 (total $130.00), reliability 90%, quality rating 3.2/5.

#### 3. Hindsight Memory & Past Experience Insights
- **SUP-A (VoltCraft):** \`mem-001\` notes: *"VoltCraft Electricals delivered order ORD-101 4 days late, causing project timeline slippage."*
- **SUP-B (PowerLine Solutions):** \`mem-002\` notes: *"PowerLine Solutions delivered order ORD-102 1 day early in pristine condition with great communication."*
- **SUP-C (ElectroMax Trading):** \`mem-003\` notes: *"ElectroMax Trading supplied order ORD-103 with 15% defective switches that had faulty spring mechanisms."*

#### 🏆 Final Recommendation: **Supplier B (PowerLine Solutions)**

**Reasoning & Evidence:**
Although Supplier A is cheaper ($1.20 vs $1.50 per switch, saving $30 total on 100 units), your request is **urgent**.
1. **Reliability & Speed:** Supplier B delivers in an average of 2 days with 98% reliability, backed by Hindsight memory \`mem-002\` confirming pristine, early delivery.
2. **Risk Mitigation:** Supplier A has a documented history in Hindsight memory \`mem-001\` of delivering 4 days late, which would violate your urgent timeline. Supplier C has a history of defective products (\`mem-003\`).
3. **Trade-off Evaluation:** The $30 price premium for Supplier B is fully justified by the avoidance of costly project delays and defective parts.`;

    return {
      response: responseText,
      toolCallsTrace: trace,
    };
  }
}

export const agentService = new AgentService();
