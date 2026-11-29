import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ExpenseInput {
  id?: string;
  amount: number;
  category: string;
  note?: string;
  date?: string;
}

interface AdviceRequestBody {
  expenses?: ExpenseInput[];
}

const app = express();
app.use(express.json({ limit: '1mb' }));

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.post('/api/advice', async (req, res) => {
  try {
    const body = req.body as AdviceRequestBody | undefined;
    const rawExpenses = Array.isArray(body?.expenses) ? body.expenses : [];

    const validExpenses = rawExpenses
      .filter(
        (item): item is ExpenseInput =>
          Boolean(item) &&
          typeof item.amount === 'number' &&
          Number.isFinite(item.amount) &&
          item.amount > 0 &&
          typeof item.category === 'string' &&
          item.category.trim().length > 0
      )
      .map((item) => ({
        amount: Math.round(item.amount * 100) / 100,
        category: item.category.trim().slice(0, 60),
        note: typeof item.note === 'string' ? item.note.trim().slice(0, 120) : '',
        date: typeof item.date === 'string' ? item.date.trim().slice(0, 20) : '',
      }));

    if (validExpenses.length === 0) {
      res.status(400).json({
        error: 'Add at least one valid expense before requesting saving advice.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(500).json({
        error:
          'Gemini API key is not configured. Please verify GEMINI_API_KEY in the Settings > Secrets panel.',
      });
      return;
    }

    const totalSpent = validExpenses.reduce((sum, item) => sum + item.amount, 0);
    const categoryTotalsMap = new Map<string, { total: number; count: number }>();

    for (const item of validExpenses) {
      const prev = categoryTotalsMap.get(item.category) ?? { total: 0, count: 0 };
      categoryTotalsMap.set(item.category, {
        total: prev.total + item.amount,
        count: prev.count + 1,
      });
    }

    const categoryBreakdown = Array.from(categoryTotalsMap.entries())
      .map(([category, stats]) => ({
        category,
        total: Math.round(stats.total * 100) / 100,
        count: stats.count,
        sharePercent: Math.round((stats.total / totalSpent) * 1000) / 10,
      }))
      .sort((a, b) => b.total - a.total);

    const recentItems = validExpenses.slice(0, 80);

    const prompt = [
      `Analyze this personal expense ledger and provide practical, personalized saving tips.`,
      `Total spent across ${validExpenses.length} entries: $${totalSpent.toFixed(2)}.`,
      `Category breakdown (highest to lowest):`,
      ...categoryBreakdown.map(
        (c) =>
          `- ${c.category}: $${c.total.toFixed(2)} (${c.sharePercent}% across ${c.count} ${
            c.count === 1 ? 'entry' : 'entries'
          })`
      ),
      `Individual expense entries:`,
      ...recentItems.map(
        (e) =>
          `- ${e.date || 'Undated'} | ${e.category} | $${e.amount.toFixed(2)}${
            e.note ? ` | ${e.note}` : ''
          }`
      ),
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are a pragmatic personal finance advisor. Give concise, specific, encouraging, and realistic saving advice strictly grounded in the provided expense entries and category totals. Avoid generic filler. Reference the user’s actual categories, amounts, and notes when relevant. Return 3 to 4 actionable tips.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description:
                'A concise 1-2 sentence overview of the user’s current spending pattern grounded in their top categories and total.',
            },
            focusCategory: {
              type: Type.STRING,
              description:
                'The single best category to optimize first based on discretionary spending and total cost.',
            },
            tips: {
              type: Type.ARRAY,
              description: '3 to 4 specific, actionable saving tips.',
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: 'Short, action-oriented headline (4-8 words).',
                  },
                  category: {
                    type: Type.STRING,
                    description: 'Related expense category name.',
                  },
                  estimatedSavings: {
                    type: Type.STRING,
                    description:
                      'Realistic potential savings estimate with timeframe (e.g., "Save ~$35/mo" or "Cut by 15%").',
                  },
                  recommendation: {
                    type: Type.STRING,
                    description:
                      'Concrete 1-2 sentence action step referencing the user’s actual spending items or amounts.',
                  },
                },
                required: ['title', 'category', 'estimatedSavings', 'recommendation'],
              },
            },
          },
          required: ['summary', 'focusCategory', 'tips'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      res.status(502).json({
        error: 'Gemini returned an empty response. Please try again.',
      });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      summary?: string;
      focusCategory?: string;
      tips?: Array<{
        title?: string;
        category?: string;
        estimatedSavings?: string;
        recommendation?: string;
      }>;
    };

    res.json({
      summary: parsed.summary || 'Here is a breakdown of saving opportunities from your ledger.',
      focusCategory: parsed.focusCategory || categoryBreakdown[0]?.category || 'General',
      tips: Array.isArray(parsed.tips) ? parsed.tips : [],
      generatedAt: new Date().toISOString(),
    });
  } catch (err: unknown) {
    console.error('Error generating Gemini saving advice:', err);
    const message =
      err instanceof Error ? err.message : 'Unexpected error while generating saving advice.';

    if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
      res.status(403).json({
        error:
          'Unable to authenticate with Gemini API. Please check your API key in Settings > Secrets.',
      });
      return;
    }

    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      res.status(429).json({
        error: 'Gemini API rate limit reached. Please wait a moment and try again.',
      });
      return;
    }

    res.status(500).json({
      error: `Failed to generate saving advice: ${message}`,
    });
  }
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ClearLedger server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
