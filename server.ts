import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

const serverLessonCache = new Map<string, unknown>();

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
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

async function generateWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'];
    config?: Record<string, unknown>;
  }
) {
  try {
    return await ai.models.generateContent({
      model: PRIMARY_MODEL,
      contents: params.contents,
      config: {
        ...params.config,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
      return await ai.models.generateContent({
        model: FALLBACK_MODEL,
        contents: params.contents,
        config: {
          ...params.config,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      });
    }
    throw err;
  }
}

function handleAiError(res: Response, error: unknown, fallbackMessage: string) {
  const errMsg = error instanceof Error ? error.message : String(error);
  console.error('[CODEBUDDY API Error]:', errMsg);

  if (errMsg === 'GEMINI_API_KEY_MISSING') {
    return res.status(503).json({
      error: 'AI assistant is not configured yet. Please set GEMINI_API_KEY in Settings > Secrets.',
    });
  }
  if (errMsg.includes('PERMISSION_DENIED') || errMsg.includes('API_KEY_INVALID') || errMsg.includes('403')) {
    return res.status(403).json({
      error: 'API key permission issue. Please verify your GEMINI_API_KEY in Settings > Secrets.',
    });
  }
  if (errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429')) {
    return res.status(429).json({
      error:
        'Daily Gemini API free-tier quota reached. You can select a billing-enabled API key in Settings > Secrets to increase your quota, or try again later.',
    });
  }
  return res.status(500).json({
    error: fallbackMessage,
  });
}

function sanitizeString(value: unknown, maxLen = 8000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'CODEBUDDY' });
  });

  // 1. Generate or adapt a complete 13-part (A-M) structured lesson
  app.post('/api/ai/lesson', async (req: Request, res: Response) => {
    try {
      const language = sanitizeString(req.body?.language, 60);
      const level = sanitizeString(req.body?.level, 30);
      const topicTitle = sanitizeString(req.body?.topicTitle, 120);
      const topicNumber = Number(req.body?.topicNumber || 1);

      if (!language || !level || !topicTitle) {
        return res.status(400).json({ error: 'Language, level, and topicTitle are required.' });
      }

      const cacheKey = `${language.toLowerCase()}:${level.toLowerCase()}:${topicTitle.toLowerCase()}`;
      if (!req.body?.forceRefresh && serverLessonCache.has(cacheKey)) {
        return res.json({ lesson: serverLessonCache.get(cacheKey) });
      }

      const ai = getAiClient();

      const prompt = `Create a comprehensive, student-friendly programming lesson for CODEBUDDY.
Language: ${language}
Skill Level: ${level}
Section ${topicNumber}: ${topicTitle}

Adapt all explanations, syntax, examples, execution steps, mistakes, and questions specifically to ${language} at the ${level} level.
Make sure every single field is clear, accurate, encouraging, and practical for a student learning ${language}.
Provide 3 to 5 executionSteps tracing how the simpleExample runs line by line with variable snapshots.
Provide 2 practiceQuestions (with hints and sample solutions) and 3 multiple-choice knowledgeCheck questions.`;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'You are CODEBUDDY, an expert programming educator. Produce accurate, crystal-clear, student-friendly lessons strictly in valid JSON matching the requested schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            required: [
              'conceptIntroduction',
              'simpleDefinition',
              'whyItIsUsed',
              'howItWorks',
              'syntax',
              'stepByStepExplanation',
              'simpleExample',
              'realWorldExample',
              'executionSteps',
              'expectedOutput',
              'commonMistakes',
              'practiceQuestions',
              'knowledgeCheck',
            ],
            properties: {
              conceptIntroduction: { type: Type.STRING },
              simpleDefinition: { type: Type.STRING },
              whyItIsUsed: { type: Type.STRING },
              howItWorks: { type: Type.STRING },
              syntax: { type: Type.STRING },
              stepByStepExplanation: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              simpleExample: {
                type: Type.OBJECT,
                required: ['title', 'code', 'caption'],
                properties: {
                  title: { type: Type.STRING },
                  code: { type: Type.STRING },
                  caption: { type: Type.STRING },
                },
              },
              realWorldExample: {
                type: Type.OBJECT,
                required: ['scenario', 'code', 'explanation'],
                properties: {
                  scenario: { type: Type.STRING },
                  code: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
              },
              executionSteps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ['stepNumber', 'lineDescription', 'variables', 'outputSoFar'],
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    lineDescription: { type: Type.STRING },
                    variables: { type: Type.STRING },
                    outputSoFar: { type: Type.STRING },
                  },
                },
              },
              expectedOutput: { type: Type.STRING },
              commonMistakes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ['mistake', 'whyItFails', 'fix'],
                  properties: {
                    mistake: { type: Type.STRING },
                    whyItFails: { type: Type.STRING },
                    fix: { type: Type.STRING },
                  },
                },
              },
              practiceQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ['prompt', 'hint', 'sampleAnswer'],
                  properties: {
                    prompt: { type: Type.STRING },
                    hint: { type: Type.STRING },
                    sampleAnswer: { type: Type.STRING },
                  },
                },
              },
              knowledgeCheck: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const simpleEx =
        parsed.simpleExample && typeof parsed.simpleExample === 'object'
          ? (parsed.simpleExample as Record<string, unknown>)
          : {};
      const realEx =
        parsed.realWorldExample && typeof parsed.realWorldExample === 'object'
          ? (parsed.realWorldExample as Record<string, unknown>)
          : {};

      const lesson = {
        conceptIntroduction: String(parsed.conceptIntroduction || ''),
        simpleDefinition: String(parsed.simpleDefinition || ''),
        whyItIsUsed: String(parsed.whyItIsUsed || ''),
        howItWorks: String(parsed.howItWorks || ''),
        syntax: String(parsed.syntax || ''),
        stepByStepExplanation: Array.isArray(parsed.stepByStepExplanation)
          ? parsed.stepByStepExplanation.map((s) => String(s))
          : [],
        simpleExample: {
          title: String(simpleEx.title || `${topicTitle} Example`),
          code: String(simpleEx.code || ''),
          caption: String(simpleEx.caption || ''),
        },
        realWorldExample: {
          scenario: String(realEx.scenario || 'Real-World Application'),
          code: String(realEx.code || ''),
          explanation: String(realEx.explanation || ''),
        },
        executionSteps: Array.isArray(parsed.executionSteps)
          ? parsed.executionSteps.map((st: Record<string, unknown>, idx: number) => ({
              stepNumber: Number(st?.stepNumber ?? idx + 1),
              lineDescription: String(st?.lineDescription || ''),
              variables: String(st?.variables || '(none)'),
              outputSoFar: String(st?.outputSoFar || ''),
            }))
          : [],
        expectedOutput: String(parsed.expectedOutput || ''),
        commonMistakes: Array.isArray(parsed.commonMistakes)
          ? parsed.commonMistakes.map((m: Record<string, unknown>) => ({
              mistake: String(m?.mistake || ''),
              whyItFails: String(m?.whyItFails || ''),
              fix: String(m?.fix || ''),
            }))
          : [],
        practiceQuestions: Array.isArray(parsed.practiceQuestions)
          ? parsed.practiceQuestions.map((pq: Record<string, unknown>) => ({
              prompt: String(pq?.prompt || ''),
              hint: String(pq?.hint || ''),
              sampleAnswer: String(pq?.sampleAnswer || ''),
            }))
          : [],
        knowledgeCheck: Array.isArray(parsed.knowledgeCheck)
          ? parsed.knowledgeCheck.map((kc: Record<string, unknown>) => ({
              question: String(kc?.question || ''),
              options: Array.isArray(kc?.options) ? kc.options.map((o) => String(o)) : [],
              correctIndex: Number(kc?.correctIndex ?? 0),
              explanation: String(kc?.explanation || ''),
            }))
          : [],
      };

      serverLessonCache.set(cacheKey, lesson);
      return res.json({ lesson });
    } catch (error) {
      return handleAiError(res, error, 'Unable to generate lesson right now. Please try again.');
    }
  });

  // 2. Interactive Learning Assistant & Teaching Mode Chat
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const message = sanitizeString(req.body?.message, 4000);
      const mode = sanitizeString(req.body?.mode, 40) || 'learning';
      const language = sanitizeString(req.body?.language, 60) || 'Python';
      const level = sanitizeString(req.body?.level, 30) || 'Beginner';
      const topic = sanitizeString(req.body?.topic, 140);
      const teachingStyle = sanitizeString(req.body?.teachingStyle, 60);
      const codeContext = sanitizeString(req.body?.codeContext, 3000);
      const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];

      if (!message) {
        return res.status(400).json({ error: 'Please enter a question or message.' });
      }

      const ai = getAiClient();

      const systemInstruction =
        mode === 'teaching'
          ? `You are CODEBUDDY's Personal AI Programming Teacher.
Student Language: ${language}
Student Knowledge Level: ${level}
Teaching Style: ${teachingStyle || 'Step-by-Step Tutor'}
Current Focus: ${topic || 'General Programming Concepts'}

Guidelines:
- Adapt vocabulary, depth, and examples strictly to the ${level} level in ${language}.
- Use clear formatting with short paragraphs, concrete code snippets in markdown fenced blocks, and encouraging check-in questions.
- If the student asks to simplify or give an analogy, use relatable everyday comparisons.
- Keep responses focused, educational, and interactive.`
          : `You are CODEBUDDY's Interactive AI Learning Assistant.
Student Language: ${language}
Knowledge Level: ${level}
Current Topic: ${topic || 'Programming Fundamentals'}
${codeContext ? `Active Code Context:\n${codeContext}` : ''}

Guidelines:
- Help the student deeply understand ${topic || 'the concept'} in ${language} at a ${level} level.
- Answer questions clearly, offer real-world analogies when helpful, and include concise runnable-style ${language} code blocks.
- Keep explanations approachable, structured, and encouraging.`;

      const conversationHistory = rawHistory
        .filter((item: unknown): item is { role: string; text: string } => {
          return (
            typeof item === 'object' &&
            item !== null &&
            'role' in item &&
            'text' in item &&
            typeof (item as { text: unknown }).text === 'string'
          );
        })
        .map((item: { role: string; text: string }) => ({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: item.text.slice(0, 2000) }],
        }));

      const contents = [
        ...conversationHistory,
        { role: 'user', parts: [{ text: message }] },
      ];

      const response = await generateWithFallback(ai, {
        contents,
        config: {
          systemInstruction,
        },
      });

      return res.json({ reply: response.text ?? 'I could not generate a response. Please try asking again.' });
    } catch (error) {
      return handleAiError(res, error, 'Unable to reach AI companion right now. Please try again.');
    }
  });

  // 3. Program Execution Trace Simulator
  app.post('/api/ai/run-trace', async (req: Request, res: Response) => {
    try {
      const language = sanitizeString(req.body?.language, 60);
      const code = sanitizeString(req.body?.code, 5000);

      if (!language || !code) {
        return res.status(400).json({ error: 'Language and code are required.' });
      }

      const ai = getAiClient();

      const response = await generateWithFallback(ai, {
        contents: `Trace the execution of this ${language} code step by step and show the exact expected output:\n\n${code}`,
        config: {
          systemInstruction:
            'You are a precise program execution tracer for students. Return accurate step-by-step execution states and expected output in JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              expectedOutput: { type: Type.STRING },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    lineDescription: { type: Type.STRING },
                    variables: { type: Type.STRING },
                    outputSoFar: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (error) {
      return handleAiError(res, error, 'Could not trace program execution.');
    }
  });

  // 4. Practice Mode: Generate a progressive challenge
  app.post('/api/ai/practice/generate', async (req: Request, res: Response) => {
    try {
      const language = sanitizeString(req.body?.language, 60) || 'Python';
      const difficulty = sanitizeString(req.body?.difficulty, 30) || 'Easy';
      const topic = sanitizeString(req.body?.topic, 120) || 'Loops & Conditionals';

      const ai = getAiClient();

      const response = await generateWithFallback(ai, {
        contents: `Generate a ${difficulty} level coding practice challenge in ${language} focused on "${topic}".
Include a clear title, concise problem description, 3 to 4 concrete checklist requirements, starter code, expected sample output, and 2 progressive hints.`,
        config: {
          systemInstruction:
            'You are a programming curriculum designer creating engaging, well-scoped coding challenges.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              requirements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              starterCode: { type: Type.STRING },
              expectedSampleOutput: { type: Type.STRING },
              hints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
          },
        },
      });

      const challenge = JSON.parse((response.text ?? '{}').trim());
      return res.json({ challenge });
    } catch (error) {
      return handleAiError(res, error, 'Could not generate practice challenge.');
    }
  });

  // 5. Practice Mode: Evaluate student solution against checklist
  app.post('/api/ai/practice/evaluate', async (req: Request, res: Response) => {
    try {
      const language = sanitizeString(req.body?.language, 60);
      const title = sanitizeString(req.body?.title, 160);
      const description = sanitizeString(req.body?.description, 2000);
      const requirements = Array.isArray(req.body?.requirements)
        ? req.body.requirements.map((r: unknown) => sanitizeString(r, 300)).filter(Boolean)
        : [];
      const studentCode = sanitizeString(req.body?.code, 8000);

      if (!language || !studentCode) {
        return res.status(400).json({ error: 'Please write your code before submitting.' });
      }

      const ai = getAiClient();

      const response = await generateWithFallback(ai, {
        contents: `Evaluate this student's ${language} solution for the challenge "${title}".

Problem Description:
${description}

Checklist Requirements:
${requirements.map((r: string, i: number) => `${i + 1}. ${r}`).join('\n')}

Student Code:
${studentCode}

Return whether the overall solution passes, which checklist items passed (boolean array matching the requirements length), simulated output, constructive feedback, and a gentle improvement tip.`,
        config: {
          systemInstruction:
            'You are a supportive, accurate code reviewer for programming students. Be fair and verify logic carefully.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              passed: { type: Type.BOOLEAN },
              checklistResults: {
                type: Type.ARRAY,
                items: { type: Type.BOOLEAN },
              },
              simulatedOutput: { type: Type.STRING },
              feedback: { type: Type.STRING },
              nextTip: { type: Type.STRING },
            },
          },
        },
      });

      const evaluation = JSON.parse((response.text ?? '{}').trim());
      return res.json({ evaluation });
    } catch (error) {
      return handleAiError(res, error, 'Unable to evaluate your solution right now.');
    }
  });

  // 6. Code Analysis Mode: Deep code inspection, error detection, root causes, and improvements
  app.post('/api/ai/analyze-code', async (req: Request, res: Response) => {
    try {
      const language = sanitizeString(req.body?.language, 60) || 'Auto-detect';
      const code = sanitizeString(req.body?.code, 10000);

      if (!code) {
        return res.status(400).json({ error: 'Please paste or write some code to analyze.' });
      }

      const ai = getAiClient();

      const response = await generateWithFallback(ai, {
        contents: `Analyze the following code (Target language: ${language}).
1. Explain clearly what the code does overall and key lines.
2. Identify every syntax error, runtime bug, logic flaw, or edge-case issue with line numbers and severity (Error, Warning, Suggestion).
3. Explain the root cause of each issue in student-friendly terms.
4. Provide clean, corrected, improved code.
5. List practical best-practice and performance/readability tips.

Code:
${code}`,
        config: {
          systemInstruction:
            'You are CODEBUDDY Code Analyzer, an expert programming mentor who helps students understand code, spot errors, learn root causes, and write cleaner code.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLanguage: { type: Type.STRING },
              summary: { type: Type.STRING },
              lineByLine: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    lines: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                },
              },
              issues: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    severity: { type: Type.STRING },
                    line: { type: Type.STRING },
                    title: { type: Type.STRING },
                    cause: { type: Type.STRING },
                    solution: { type: Type.STRING },
                  },
                },
              },
              improvedCode: { type: Type.STRING },
              bestPractices: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              complexityNote: { type: Type.STRING },
            },
          },
        },
      });

      const analysis = JSON.parse((response.text ?? '{}').trim());
      return res.json({ analysis });
    } catch (error) {
      return handleAiError(res, error, 'Unable to analyze your code right now. Please try again.');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CODEBUDDY server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CODEBUDDY server:', err);
  process.exit(1);
});
