import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Shared Gemini client lazy-initializer (with recommended safety check)
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY is not configured in environment variables.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// 1. API Endpoint: Create a custom Smart Contract with Gemini AI
app.post('/api/compile-contract', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Parameter "prompt" is required in request body.' });
  }

  try {
    const ai = getAiClient();
    
    const systemInstruction = `
You are a financial engineering co-pilot expert in Thought Machine's Vault Core Smart Contracts.
Your task is to design, generate, and compile a Vault Core-style Smart Contract in JSON format based on the user's request.
All output text (names, descriptions, parameters, error reasons) MUST be in professional English.

The response MUST be a single, valid JSON object matching this schema exactly:
- id: A short unique lowercase snake_case identifier (e.g. "term_deposit").
- name: Readable display name (e.g. "Syariah Mudharabah Term Deposit").
- version: "1.0.0"
- description: Concise English explanation of what the product does and its fee/interest structure.
- parameters: Array of configurable parameters for the product, where each parameter has:
  - name: snake_case parameter name (e.g. "interest_rate" or "nisbah_ratio").
  - displayName: Clean readable label.
  - type: Must be one of "STRING", "DECIMAL", "INTEGER", or "BOOLEAN".
  - defaultValue: A string representation of default value.
  - description: Clear English description.
- code: A clean, syntax-highlighted pythonic pseudo-code representing the Smart Contract. Mimic Thought Machine's actual python API (pre_posting_hook, scheduled_event_hook, parameters, etc.) to make it look professional.
- prePostingHookJS: An executable string of JavaScript body representing prePostingHook(posting, account, allAccounts).
  - This function validates incoming posting legs.
  - It MUST return an object: { allowed: boolean, reason?: string }.
  - It accesses:
    - posting (e.g., posting.legs array with accountId, address, asset, amount).
    - account (current account object: id, name, balances map, instanceParameters map).
    - allAccounts (the map of all active ledger accounts).
  - Debit amounts are negative. To prevent overdrafts, make sure to check: (balances['DEFAULT'] || 0) + proposedImpact >= 0.
- scheduledEventHookJS: An executable string of JavaScript body representing scheduledEventHook(eventName, account, currentDate, allAccounts).
  - This function returns an array of PostingLegs representing interest/fees generated during scheduled runs.
  - Constants available internally:
    - INTERNAL_REVENUE_ACC = 'INTERNAL-REVENUE'
    - INTERNAL_EXPENSE_ACC = 'INTERNAL-EXPENSE'
  - The eventNames are:
    - 'ACCRUE_INTEREST': daily accrual. Returns legs to credit the account's accrued address (e.g., 'ACCRUED_INTEREST_PAYABLE' or 'ACCRUED_INTEREST_RECEIVABLE') and debit the bank's GL (e.g. 'INTERNAL-EXPENSE').
    - 'PAY_INTEREST': monthly payout. Returns legs to debit accrued address and credit customer 'DEFAULT' cash address.
    - 'CHARGE_FEES': monthly maintenance fee. Returns legs to debit customer 'DEFAULT' and credit 'INTERNAL-REVENUE'.
  - IMPORTANT: The returned array must contain a balanced double-entry (sum of all amounts is 0!).
  - Ensure all numeric values parsed from parameters are handled safely (e.g., using parseFloat() or parseInt()).

Keep the logic simple, functional, and clean. Ensure prePostingHookJS and scheduledEventHookJS are syntactically valid JavaScript blocks that can be directly executed inside a "new Function(...)" wrapper.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Design and construct a new financial product based on the following specification: ${prompt}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['id', 'name', 'version', 'description', 'parameters', 'code', 'prePostingHookJS', 'scheduledEventHookJS'],
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            version: { type: Type.STRING },
            description: { type: Type.STRING },
            parameters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['name', 'displayName', 'type', 'defaultValue', 'description'],
                properties: {
                  name: { type: Type.STRING },
                  displayName: { type: Type.STRING },
                  type: { type: Type.STRING },
                  defaultValue: { type: Type.STRING },
                  description: { type: Type.STRING },
                }
              }
            },
            code: { type: Type.STRING },
            prePostingHookJS: { type: Type.STRING },
            scheduledEventHookJS: { type: Type.STRING },
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error('Received empty response from AI model.');
    }

    const compiledContract = JSON.parse(resultText.trim());
    return res.json(compiledContract);
  } catch (error: any) {
    console.error('Error compiling contract:', error);
    return res.status(500).json({
      error: 'Failed to compile smart contract using AI.',
      details: error.message
    });
  }
});

// Serve health status
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Configure Vite middleware in development or serve static build in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // SPA routing fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Core Banking Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
