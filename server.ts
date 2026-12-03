import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedAi: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedAi;
}

const MODEL_NAME = "gemini-4-hydrogen";

interface StudentProfileInput {
  name?: string;
  stage?: string;
  stream?: string;
  interests?: string[];
  skills?: { name: string; level: string }[];
  goal?: string;
  hoursPerWeek?: number;
  locationPreference?: string;
}

function formatProfileContext(profile: StudentProfileInput | undefined): string {
  if (!profile) return "Student at an early exploration stage.";
  const skillsList =
    Array.isArray(profile.skills) && profile.skills.length > 0
      ? profile.skills.map((s) => `${s.name} (${s.level})`).join(", ")
      : "None listed yet";
  const interestsList =
    Array.isArray(profile.interests) && profile.interests.length > 0
      ? profile.interests.join(", ")
      : "General technology & problem solving";
  return [
    `Name: ${profile.name || "Student"}`,
    `Current Education Stage: ${profile.stage || "Class 10"}`,
    `Academic Stream / Major: ${profile.stream || "Undecided"}`,
    `Interests: ${interestsList}`,
    `Current Skills: ${skillsList}`,
    `Primary Goal: ${profile.goal || "Choose a career and build a roadmap"}`,
    `Weekly Study Commitment: ${profile.hoursPerWeek || 8} hours/week`,
    profile.locationPreference ? `Target Region: ${profile.locationPreference}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function handleGeminiError(err: unknown, res: Response) {
  console.error("Gemini API error:", err);
  const message =
    err instanceof Error ? err.message : "Failed to communicate with AI service.";
  const status =
    typeof (err as { status?: number })?.status === "number"
      ? (err as { status: number }).status
      : 500;
  res.status(status >= 400 && status < 600 ? status : 500).json({
    error: message,
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 1. AI Career Matchmaker
  app.post("/api/career/match", async (req: Request, res: Response) => {
    try {
      const { profile } = req.body as { profile?: StudentProfileInput };
      if (!profile) {
        res.status(400).json({ error: "Student profile is required." });
        return;
      }

      const response = await getAiClient().models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze this student's profile and recommend 3 distinct, realistic career paths tailored specifically to their education stage and interests. Explain how they start from their current stage (${profile.stage || "Class 10"}) all the way to their first job.\n\nStudent Profile:\n${formatProfileContext(profile)}`,
        config: {
          systemInstruction:
            "You are an expert student career counselor guiding learners from Class 10 through university to their first job. Keep guidance grounded, practical, encouraging, and concise.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                domain: { type: Type.STRING },
                fitReason: { type: Type.STRING },
                entryPathFromCurrentStage: { type: Type.STRING },
                salaryOutlook: { type: Type.STRING },
                demandLevel: { type: Type.STRING },
                recommendedSubjects: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                coreSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                firstActionThisWeek: { type: Type.STRING },
              },
              required: [
                "id",
                "title",
                "domain",
                "fitReason",
                "entryPathFromCurrentStage",
                "salaryOutlook",
                "demandLevel",
                "recommendedSubjects",
                "coreSkills",
                "firstActionThisWeek",
              ],
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "[]").trim());
      res.json({ recommendations: parsed });
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  // 2. AI Personalized Step-by-Step Roadmap Generator
  app.post("/api/career/roadmap", async (req: Request, res: Response) => {
    try {
      const { profile, targetCareer } = req.body as {
        profile?: StudentProfileInput;
        targetCareer?: string;
      };
      if (!profile || !targetCareer) {
        res.status(400).json({ error: "Profile and targetCareer are required." });
        return;
      }

      const response = await getAiClient().models.generateContent({
        model: MODEL_NAME,
        contents: `Build a personalized 4-phase step-by-step career roadmap from the student's current stage (${profile.stage}) to landing their first role in "${targetCareer}".\n\nStudent Profile:\n${formatProfileContext(profile)}\n\nEach phase must have 3-4 concrete, actionable milestones appropriate for their current education level and ${profile.hoursPerWeek || 8} hrs/week pace.`,
        config: {
          systemInstruction:
            "You are CareerOS, a practical academic and career architect. Ensure Phase 1 immediately matches the student's current class or year (e.g., if Class 10, cover stream/subject choices and foundational curiosity; if Undergraduate, cover core skills, projects, and summer internships), progressing cleanly to Phase 4 (First Job & Applications).",
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              careerTitle: { type: Type.STRING },
              overview: { type: Type.STRING },
              estimatedTimeline: { type: Type.STRING },
              phases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    phaseNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    stageLabel: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    milestones: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          description: { type: Type.STRING },
                          category: { type: Type.STRING },
                          estimatedHours: { type: Type.INTEGER },
                          resourceHint: { type: Type.STRING },
                        },
                        required: [
                          "id",
                          "title",
                          "description",
                          "category",
                          "estimatedHours",
                          "resourceHint",
                        ],
                      },
                    },
                  },
                  required: [
                    "id",
                    "phaseNumber",
                    "title",
                    "stageLabel",
                    "timeframe",
                    "summary",
                    "milestones",
                  ],
                },
              },
            },
            required: ["careerTitle", "overview", "estimatedTimeline", "phases"],
          },
        },
      });

      const roadmap = JSON.parse((response.text ?? "{}").trim());
      res.json({ roadmap });
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  // 3. AI Portfolio Project Architect
  app.post("/api/career/project-idea", async (req: Request, res: Response) => {
    try {
      const { profile, targetCareer, focusArea } = req.body as {
        profile?: StudentProfileInput;
        targetCareer?: string;
        focusArea?: string;
      };
      if (!profile) {
        res.status(400).json({ error: "Profile is required." });
        return;
      }

      const response = await getAiClient().models.generateContent({
        model: MODEL_NAME,
        contents: `Design one concrete, portfolio-ready student project for someone pursuing "${targetCareer || "Software & AI"}"${focusArea ? ` with a focus on "${focusArea}"` : ""}. Match the complexity to their current stage (${profile.stage}).\n\nStudent Profile:\n${formatProfileContext(profile)}`,
        config: {
          systemInstruction:
            "You design real-world, non-generic student projects that stand out on college applications or internship resumes. Avoid cliché todo apps unless radically scoped to a real niche.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              estimatedHours: { type: Type.INTEGER },
              problemStatement: { type: Type.STRING },
              whyRecruitersLikeIt: { type: Type.STRING },
              toolsAndSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              tasks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "title",
              "difficulty",
              "estimatedHours",
              "problemStatement",
              "whyRecruitersLikeIt",
              "toolsAndSkills",
              "tasks",
            ],
          },
        },
      });

      const project = JSON.parse((response.text ?? "{}").trim());
      res.json({ project });
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  // 4. AI Interview & Resume / Application Prep
  app.post("/api/career/prep", async (req: Request, res: Response) => {
    try {
      const { profile, targetCareer, mode, inputText, question } = req.body as {
        profile?: StudentProfileInput;
        targetCareer?: string;
        mode: "resume_review" | "generate_question" | "evaluate_answer";
        inputText?: string;
        question?: string;
      };

      if (!mode) {
        res.status(400).json({ error: "Prep mode is required." });
        return;
      }

      if (mode === "generate_question") {
        const response = await getAiClient().models.generateContent({
          model: MODEL_NAME,
          contents: `Generate 1 realistic interview or college/internship screening question for a ${profile?.stage || "student"} aiming for "${targetCareer || "early career role"}". Include what the interviewer is looking for.\n\nStudent Profile:\n${formatProfileContext(profile)}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                category: { type: Type.STRING },
                whatTheyLookFor: { type: Type.STRING },
              },
              required: ["question", "category", "whatTheyLookFor"],
            },
          },
        });
        res.json(JSON.parse((response.text ?? "{}").trim()));
        return;
      }

      if (mode === "evaluate_answer") {
        if (!inputText || !question) {
          res.status(400).json({ error: "Question and answer are required." });
          return;
        }
        const response = await getAiClient().models.generateContent({
          model: MODEL_NAME,
          contents: `Question asked: "${question}"\nStudent's answer: "${inputText}"\nTarget path: ${targetCareer}\nStudent stage: ${profile?.stage}\n\nProvide structured, constructive feedback and a stronger sample rewrite.`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                improvements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                polishedExample: { type: Type.STRING },
              },
              required: ["strengths", "improvements", "polishedExample"],
            },
          },
        });
        res.json(JSON.parse((response.text ?? "{}").trim()));
        return;
      }

      // resume_review
      if (!inputText) {
        res.status(400).json({ error: "Resume or bio text is required." });
        return;
      }

      const response = await getAiClient().models.generateContent({
        model: MODEL_NAME,
        contents: `Review this student's resume bullet points, bio, or statement of purpose for "${targetCareer || "internships & entry roles"}".\n\nStudent Stage: ${profile?.stage}\nDraft Text:\n${inputText}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryVerdict: { type: Type.STRING },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              improvements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              rewrittenBullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "summaryVerdict",
              "strengths",
              "improvements",
              "rewrittenBullets",
            ],
          },
        },
      });

      res.json(JSON.parse((response.text ?? "{}").trim()));
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  // 5. Streaming AI Career Coach Chat
  app.post("/api/career/coach", async (req: Request, res: Response) => {
    try {
      const { profile, targetCareer, progressSummary, history, message } = req.body as {
        profile?: StudentProfileInput;
        targetCareer?: string;
        progressSummary?: string;
        history?: { role: "user" | "model"; text: string }[];
        message?: string;
      };

      if (!message || !message.trim()) {
        res.status(400).json({ error: "Message is required." });
        return;
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const systemInstruction = [
        "You are CareerOS Companion, a warm, sharp, practical personal career mentor for students from Class 10 to their first job.",
        "Always ground your advice in the student's actual stage, stream, skills, and target career below.",
        "Keep answers concise, structured with clear short paragraphs or plain numbered steps, and immediately actionable. Avoid buzzwords or fluff.",
        `Target Career: ${targetCareer || "Exploring options"}`,
        progressSummary ? `Current Progress: ${progressSummary}` : "",
        `Student Profile:\n${formatProfileContext(profile)}`,
      ]
        .filter(Boolean)
        .join("\n\n");

      const chatHistory = (history ?? []).slice(-10).map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      }));

      const chat = getAiClient().chats.create({
        model: MODEL_NAME,
        history: chatHistory,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const stream = await chat.sendMessageStream({ message: message.trim() });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      console.error("Coach stream error:", err);
      const msg =
        err instanceof Error ? err.message : "Failed to generate coach response.";
      if (!res.headersSent) {
        res.status(500).json({ error: msg });
      } else {
        res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start CareerOS server:", err);
  process.exit(1);
});
