import {
  CareerPathOption,
  CareerRoadmap,
  ChatMessage,
  StudentProfile,
} from "../types/career";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchAICareerMatches(
  profile: StudentProfile
): Promise<CareerPathOption[]> {
  const data = await postJson<{
    recommendations: Array<{
      id: string;
      title: string;
      domain: string;
      fitReason: string;
      entryPathFromCurrentStage: string;
      salaryOutlook: string;
      demandLevel: string;
      recommendedSubjects: string[];
      coreSkills: string[];
      firstActionThisWeek: string;
    }>;
  }>("/api/career/match", { profile });

  return (data.recommendations || []).map((rec, index) => ({
    id: rec.id || `ai-career-${Date.now()}-${index}`,
    title: rec.title,
    domain: rec.domain,
    summary: rec.fitReason,
    fitReason: rec.fitReason,
    entryPathFromCurrentStage: rec.entryPathFromCurrentStage,
    salaryOutlook: rec.salaryOutlook,
    demandLevel: rec.demandLevel,
    recommendedSubjects: rec.recommendedSubjects || [],
    coreSkills: rec.coreSkills || [],
    firstActionThisWeek: rec.firstActionThisWeek,
    stages: {
      class10: "Explore foundational subjects and complete beginner curiosity projects.",
      class12: rec.entryPathFromCurrentStage,
      college: `Build projects using ${(rec.coreSkills || []).slice(0, 3).join(", ")} and target internships.`,
      firstJob: `Apply for entry-level ${rec.title} roles with a documented portfolio.`,
    },
  }));
}

export async function generateAIRoadmap(
  profile: StudentProfile,
  targetCareer: string
): Promise<CareerRoadmap> {
  const data = await postJson<{
    roadmap: {
      careerTitle: string;
      overview: string;
      estimatedTimeline: string;
      phases: Array<{
        id: string;
        phaseNumber: number;
        title: string;
        stageLabel: string;
        timeframe: string;
        summary: string;
        milestones: Array<{
          id: string;
          title: string;
          description: string;
          category: string;
          estimatedHours: number;
          resourceHint: string;
        }>;
      }>;
    };
  }>("/api/career/roadmap", { profile, targetCareer });

  const raw = data.roadmap;
  return {
    careerTitle: raw.careerTitle || targetCareer,
    overview: raw.overview || "",
    estimatedTimeline: raw.estimatedTimeline || "3–4 Years",
    phases: (raw.phases || []).map((phase, pIdx) => ({
      id: phase.id || `ai-phase-${pIdx + 1}`,
      phaseNumber: phase.phaseNumber || pIdx + 1,
      title: phase.title,
      stageLabel: phase.stageLabel,
      timeframe: phase.timeframe,
      summary: phase.summary,
      milestones: (phase.milestones || []).map((m, mIdx) => ({
        id: m.id || `ai-m-${pIdx + 1}-${mIdx + 1}-${Date.now()}`,
        title: m.title,
        description: m.description,
        category: m.category,
        estimatedHours: Number(m.estimatedHours) || 10,
        resourceHint: m.resourceHint || "",
        completed: false,
      })),
    })),
  };
}

export async function generateAIProjectIdea(
  profile: StudentProfile,
  targetCareer: string,
  focusArea: string
) {
  const data = await postJson<{
    project: {
      title: string;
      difficulty: string;
      estimatedHours: number;
      problemStatement: string;
      whyRecruitersLikeIt: string;
      toolsAndSkills: string[];
      tasks: string[];
    };
  }>("/api/career/project-idea", { profile, targetCareer, focusArea });

  return {
    id: `proj-ai-${Date.now()}`,
    title: data.project.title,
    difficulty: data.project.difficulty,
    estimatedHours: Number(data.project.estimatedHours) || 20,
    problemStatement: data.project.problemStatement,
    whyRecruitersLikeIt: data.project.whyRecruitersLikeIt,
    toolsAndSkills: data.project.toolsAndSkills || [],
    tasks: (data.project.tasks || []).map((t, idx) => ({
      id: `task-ai-${Date.now()}-${idx}`,
      text: t,
      done: false,
    })),
  };
}

export async function runCareerPrep(payload: {
  profile: StudentProfile;
  targetCareer: string;
  mode: "resume_review" | "generate_question" | "evaluate_answer";
  inputText?: string;
  question?: string;
}) {
  return postJson<{
    question?: string;
    category?: string;
    whatTheyLookFor?: string;
    summaryVerdict?: string;
    strengths?: string[];
    improvements?: string[];
    rewrittenBullets?: string[];
    polishedExample?: string;
  }>("/api/career/prep", payload);
}

export async function streamCoachMessage(
  payload: {
    profile: StudentProfile;
    targetCareer: string;
    progressSummary: string;
    history: ChatMessage[];
    message: string;
  },
  onChunk: (partialText: string) => void
): Promise<string> {
  const res = await fetch("/api/career/coach", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      profile: payload.profile,
      targetCareer: payload.targetCareer,
      progressSummary: payload.progressSummary,
      history: payload.history.map((m) => ({ role: m.role, text: m.text })),
      message: payload.message,
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Coach request failed (${res.status})`);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error("Streaming response unavailable.");
  }

  const decoder = new TextDecoder();
  let accumulated = "";
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const jsonText = trimmed.slice(5).trim();
      if (!jsonText) continue;
      const parsed = JSON.parse(jsonText) as {
        text?: string;
        done?: boolean;
        error?: string;
      };
      if (parsed.error) {
        throw new Error(parsed.error);
      }
      if (parsed.text) {
        accumulated += parsed.text;
        onChunk(accumulated);
      }
    }
  }

  return accumulated;
}
