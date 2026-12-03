export type EducationStage =
  | "Class 10"
  | "Class 11–12"
  | "Undergraduate"
  | "Final Year / Grad";

export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

export interface StudentSkill {
  id: string;
  name: string;
  level: SkillLevel;
  hoursLogged: number;
  targetHours: number;
}

export interface StudentProfile {
  name: string;
  stage: EducationStage;
  stream: string;
  interests: string[];
  skills: StudentSkill[];
  goal: string;
  hoursPerWeek: number;
  locationPreference: string;
  targetCareer: string;
}

export interface CareerPathOption {
  id: string;
  title: string;
  domain: string;
  summary: string;
  fitReason?: string;
  entryPathFromCurrentStage: string;
  salaryOutlook: string;
  demandLevel: string;
  recommendedSubjects: string[];
  coreSkills: string[];
  firstActionThisWeek: string;
  stages: {
    class10: string;
    class12: string;
    college: string;
    firstJob: string;
  };
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  description: string;
  category: string;
  estimatedHours: number;
  resourceHint: string;
  completed: boolean;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  stageLabel: string;
  timeframe: string;
  summary: string;
  milestones: RoadmapMilestone[];
}

export interface CareerRoadmap {
  careerTitle: string;
  overview: string;
  estimatedTimeline: string;
  phases: RoadmapPhase[];
}

export interface ProjectPlan {
  id: string;
  title: string;
  difficulty: string;
  estimatedHours: number;
  problemStatement: string;
  whyRecruitersLikeIt: string;
  toolsAndSkills: string[];
  tasks: { id: string; text: string; done: boolean }[];
}

export type OpportunityStage = "School (Class 10–12)" | "College / Internship" | "Fresh Grad / Entry Job";
export type OpportunityType = "Competition" | "Scholarship" | "Internship" | "Entry Role";
export type ApplicationStatus = "None" | "Saved" | "Applied" | "Interviewing";

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  stage: OpportunityStage;
  domain: string;
  location: string;
  deadlineLabel: string;
  compensationOrAward: string;
  summary: string;
  requirements: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export type WorkspaceTab =
  | "overview"
  | "explore"
  | "roadmap"
  | "projects"
  | "opportunities";
