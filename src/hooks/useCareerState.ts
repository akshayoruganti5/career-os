import { useEffect, useState } from "react";
import {
  CAREER_CATALOG,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_ROADMAP,
} from "../data/careerCatalog";
import {
  ApplicationStatus,
  CareerPathOption,
  CareerRoadmap,
  ChatMessage,
  ProjectPlan,
  SkillLevel,
  StudentProfile,
} from "../types/career";

const STORAGE_KEY = "careeros_workspace_v1";

interface PersistedWorkspace {
  profile: StudentProfile;
  roadmap: CareerRoadmap;
  projects: ProjectPlan[];
  aiCareers: CareerPathOption[];
  opportunityStatuses: Record<string, ApplicationStatus>;
  chatHistory: ChatMessage[];
}

function loadInitialState(): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
      if (parsed.profile && parsed.roadmap) {
        return {
          profile: parsed.profile,
          roadmap: parsed.roadmap,
          projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PROJECTS,
          aiCareers: Array.isArray(parsed.aiCareers) ? parsed.aiCareers : [],
          opportunityStatuses: parsed.opportunityStatuses || {
            "opp-2": "Saved",
            "opp-3": "Applied",
          },
          chatHistory: Array.isArray(parsed.chatHistory) ? parsed.chatHistory : [],
        };
      }
    }
  } catch {
    // Ignore malformed local storage
  }
  return {
    profile: DEFAULT_PROFILE,
    roadmap: DEFAULT_ROADMAP,
    projects: DEFAULT_PROJECTS,
    aiCareers: [],
    opportunityStatuses: {
      "opp-2": "Saved",
      "opp-3": "Applied",
    },
    chatHistory: [],
  };
}

export function useCareerState() {
  const [state, setState] = useState<PersistedWorkspace>(() => loadInitialState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setProfile = (profile: StudentProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const setRoadmap = (roadmap: CareerRoadmap) => {
    setState((prev) => ({
      ...prev,
      roadmap,
      profile: { ...prev.profile, targetCareer: roadmap.careerTitle },
    }));
  };

  const toggleMilestone = (phaseId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: {
        ...prev.roadmap,
        phases: prev.roadmap.phases.map((phase) =>
          phase.id === phaseId
            ? {
                ...phase,
                milestones: phase.milestones.map((m) =>
                  m.id === milestoneId ? { ...m, completed: !m.completed } : m
                ),
              }
            : phase
        ),
      },
    }));
  };

  const addCustomMilestone = (
    phaseId: string,
    title: string,
    description: string,
    category: string,
    estimatedHours: number
  ) => {
    setState((prev) => ({
      ...prev,
      roadmap: {
        ...prev.roadmap,
        phases: prev.roadmap.phases.map((phase) =>
          phase.id === phaseId
            ? {
                ...phase,
                milestones: [
                  ...phase.milestones,
                  {
                    id: `m-custom-${Date.now()}`,
                    title,
                    description,
                    category,
                    estimatedHours,
                    resourceHint: "Personal Milestone",
                    completed: false,
                  },
                ],
              }
            : phase
        ),
      },
    }));
  };

  const deleteMilestone = (phaseId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: {
        ...prev.roadmap,
        phases: prev.roadmap.phases.map((phase) =>
          phase.id === phaseId
            ? {
                ...phase,
                milestones: phase.milestones.filter((m) => m.id !== milestoneId),
              }
            : phase
        ),
      },
    }));
  };

  const logSkillHours = (skillId: string, deltaHours: number) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        skills: prev.profile.skills.map((s) =>
          s.id === skillId
            ? { ...s, hoursLogged: Math.max(0, s.hoursLogged + deltaHours) }
            : s
        ),
      },
    }));
  };

  const updateSkillLevel = (skillId: string, level: SkillLevel) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        skills: prev.profile.skills.map((s) =>
          s.id === skillId ? { ...s, level } : s
        ),
      },
    }));
  };

  const addSkill = (name: string, level: SkillLevel, targetHours: number) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        skills: [
          ...prev.profile.skills,
          {
            id: `sk-${Date.now()}`,
            name,
            level,
            hoursLogged: 0,
            targetHours,
          },
        ],
      },
    }));
  };

  const removeSkill = (skillId: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        skills: prev.profile.skills.filter((s) => s.id !== skillId),
      },
    }));
  };

  const addProject = (project: ProjectPlan) => {
    setState((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
    }));
  };

  const toggleProjectTask = (projectId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) =>
        proj.id === projectId
          ? {
              ...proj,
              tasks: proj.tasks.map((t) =>
                t.id === taskId ? { ...t, done: !t.done } : t
              ),
            }
          : proj
      ),
    }));
  };

  const removeProject = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((proj) => proj.id !== projectId),
    }));
  };

  const setAiCareers = (aiCareers: CareerPathOption[]) => {
    setState((prev) => ({ ...prev, aiCareers }));
  };

  const setOpportunityStatus = (oppId: string, status: ApplicationStatus) => {
    setState((prev) => ({
      ...prev,
      opportunityStatuses: {
        ...prev.opportunityStatuses,
        [oppId]: status,
      },
    }));
  };

  const setChatHistory = (
    updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])
  ) => {
    setState((prev) => ({
      ...prev,
      chatHistory:
        typeof updater === "function" ? updater(prev.chatHistory) : updater,
    }));
  };

  const applyPresetProfile = (presetProfile: StudentProfile) => {
    setState((prev) => ({
      ...prev,
      profile: presetProfile,
      aiCareers: [],
    }));
  };

  const allCareers = [...state.aiCareers, ...CAREER_CATALOG];

  return {
    profile: state.profile,
    roadmap: state.roadmap,
    projects: state.projects,
    aiCareers: state.aiCareers,
    allCareers,
    opportunityStatuses: state.opportunityStatuses,
    chatHistory: state.chatHistory,
    setProfile,
    setRoadmap,
    toggleMilestone,
    addCustomMilestone,
    deleteMilestone,
    logSkillHours,
    updateSkillLevel,
    addSkill,
    removeSkill,
    addProject,
    toggleProjectTask,
    removeProject,
    setAiCareers,
    setOpportunityStatus,
    setChatHistory,
    applyPresetProfile,
  };
}
