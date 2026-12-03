import React, { useState } from "react";
import {
  ArrowRight,
  CheckSquare,
  Square,
  Plus,
  Compass,
  BookOpen,
} from "lucide-react";
import { WORKSPACE_BANNER_URL } from "../data/careerCatalog";
import {
  ApplicationStatus,
  CareerRoadmap,
  ProjectPlan,
  StudentProfile,
  WorkspaceTab,
} from "../types/career";

interface OverviewViewProps {
  profile: StudentProfile;
  roadmap: CareerRoadmap;
  projects: ProjectPlan[];
  opportunityStatuses: Record<string, ApplicationStatus>;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onLogSkillHours: (skillId: string, delta: number) => void;
  onNavigate: (tab: WorkspaceTab) => void;
  onOpenProfileModal: () => void;
  onAskCoach: (prompt?: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  profile,
  roadmap,
  projects,
  opportunityStatuses,
  onToggleMilestone,
  onLogSkillHours,
  onNavigate,
  onOpenProfileModal,
  onAskCoach,
}) => {
  const [bannerError, setBannerError] = useState(false);

  const allMilestones = roadmap.phases.flatMap((phase) =>
    phase.milestones.map((m) => ({
      ...m,
      phaseId: phase.id,
      phaseTitle: phase.title,
      phaseNumber: phase.phaseNumber,
    }))
  );

  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const totalMilestones = allMilestones.length;
  const progressPct =
    totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;

  const nextMilestones = allMilestones.filter((m) => !m.completed).slice(0, 3);

  const totalSkillHoursLogged = profile.skills.reduce(
    (sum, s) => sum + s.hoursLogged,
    0
  );
  const totalSkillHoursTarget = profile.skills.reduce(
    (sum, s) => sum + s.targetHours,
    0
  );

  const trackedOppCount = Object.values(opportunityStatuses).filter(
    (st) => st && st !== "None"
  ).length;

  const stagesFlow = [
    { label: "Class 10", desc: "Stream & Curiosity" },
    { label: "Class 11–12", desc: "Core Subjects & Basics" },
    { label: "Undergraduate", desc: "Projects & Internships" },
    { label: "Final Year / Grad", desc: "Interviews & First Job" },
  ];

  const currentStageIndex = stagesFlow.findIndex(
    (s) => s.label === profile.stage
  );

  return (
    <div className="space-y-8">
      {/* Top Split Hero + Studio Visual */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-slate-500">
              {profile.stage} · {profile.stream}
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
              {profile.name}, here is your path to {profile.targetCareer}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              {profile.goal}
            </p>
          </div>

          {/* 4-Stage Trajectory Strip */}
          <div className="pt-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {stagesFlow.map((step, idx) => {
                const isCurrent = idx === currentStageIndex;
                const isPast = idx < currentStageIndex;
                return (
                  <div
                    key={step.label}
                    className={`p-3 rounded-lg border ${
                      isCurrent
                        ? "border-blue-600 bg-blue-50/50"
                        : "border-slate-200 bg-slate-50/60"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span
                        className={
                          isCurrent ? "text-blue-700" : "text-slate-700"
                        }
                      >
                        {step.label}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-slate-400">
                        {isCurrent ? "Now" : isPast ? "Done" : `0${idx + 1}`}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1 truncate">
                      {step.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate("roadmap")}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
            >
              Open Step-by-Step Roadmap
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenProfileModal}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              Update Class & Goals
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[220px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200 relative">
          {!bannerError ? (
            <img
              src={WORKSPACE_BANNER_URL}
              alt="Minimalist student study workspace with notebook and laptop"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100">
              <BookOpen className="w-8 h-8 text-slate-400 mb-2" />
              <div className="text-sm font-medium text-slate-700">
                CareerOS Planning Desk
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {profile.hoursPerWeek} hrs/week study rhythm
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Roadmap Completion
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {progressPct}%
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {completedMilestones} of {totalMilestones} steps
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Skill Practice Logged
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {totalSkillHoursLogged}h
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              / {totalSkillHoursTarget}h target
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Portfolio Projects
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {projects.length}
            </span>
            <span className="text-xs text-slate-500">active builds</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Tracked Opportunities
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {trackedOppCount}
            </span>
            <span className="text-xs text-slate-500">
              {profile.hoursPerWeek}h/wk pace
            </span>
          </div>
        </div>
      </section>

      {/* Main Two-Column Action Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Next Recommended Actions */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Up Next on Your Roadmap
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Check off milestones as you complete them
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("roadmap")}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              View all phases
            </button>
          </div>

          {nextMilestones.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-900">
                All current roadmap milestones are completed.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Generate a next-level roadmap or explore new target roles.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="mt-4 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Open Roadmap Generator
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {nextMilestones.map((item) => (
                <div
                  key={item.id}
                  className="px-6 py-4 flex items-start gap-3.5 hover:bg-slate-50/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleMilestone(item.phaseId, item.id)}
                    className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors shrink-0"
                    aria-label={`Mark ${item.title} complete`}
                  >
                    {item.completed ? (
                      <CheckSquare className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-500">
                      Phase 0{item.phaseNumber} · {item.category} ·{" "}
                      <span className="font-mono tabular-nums">
                        {item.estimatedHours}h
                      </span>
                    </div>
                    <div className="text-sm font-medium text-slate-900 mt-0.5">
                      {item.title}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Skills Progress & Quick Coach Prompts */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Core Skill Momentum
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Log practice hours quickly
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("projects")}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                Manage skills
              </button>
            </div>

            <div className="divide-y divide-slate-200">
              {profile.skills.slice(0, 4).map((skill) => {
                const pct = Math.min(
                  100,
                  Math.round((skill.hoursLogged / Math.max(1, skill.targetHours)) * 100)
                );
                return (
                  <div key={skill.id} className="px-6 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {skill.name}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums">
                          {skill.level} · {skill.hoursLogged}h / {skill.targetHours}h
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLogSkillHours(skill.id, 2)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                      >
                        <Plus className="w-3 h-3" />
                        2h
                      </button>
                    </div>
                    <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Compass className="w-4 h-4 text-blue-600" />
              Quick Guidance from Your AI Coach
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Launch a personalized coaching session based on your {profile.stage} profile.
            </p>
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() =>
                  onAskCoach(
                    `I am currently in ${profile.stage} (${profile.stream}). What should I focus on over the next 30 days to move closer to ${profile.targetCareer}?`
                  )
                }
                className="w-full text-left px-3.5 py-2.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
              >
                Build my 30-day action plan for {profile.targetCareer}
              </button>
              <button
                type="button"
                onClick={() =>
                  onAskCoach(
                    `What college degrees, entrance routes, or alternative pathways make the most sense from ${profile.stage} for ${profile.targetCareer}?`
                  )
                }
                className="w-full text-left px-3.5 py-2.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
              >
                Recommend degrees & entry routes from {profile.stage}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
