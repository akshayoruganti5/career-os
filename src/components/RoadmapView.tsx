import React, { useState } from "react";
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { CareerRoadmap, StudentProfile } from "../types/career";

interface RoadmapViewProps {
  profile: StudentProfile;
  roadmap: CareerRoadmap;
  isGenerating: boolean;
  errorMsg: string | null;
  onRegenerateRoadmap: () => Promise<void>;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onAddMilestone: (
    phaseId: string,
    title: string,
    description: string,
    category: string,
    estimatedHours: number
  ) => void;
  onDeleteMilestone: (phaseId: string, milestoneId: string) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  profile,
  roadmap,
  isGenerating,
  errorMsg,
  onRegenerateRoadmap,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
}) => {
  const [filter, setFilter] = useState<"all" | "remaining" | "completed">(
    "all"
  );
  const [addingPhaseId, setAddingPhaseId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState("Core Skill");
  const [newHours, setNewHours] = useState(10);

  const allMilestones = roadmap.phases.flatMap((p) => p.milestones);
  const completedCount = allMilestones.filter((m) => m.completed).length;
  const totalCount = allMilestones.length;
  const pct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleSaveMilestone = (e: React.FormEvent, phaseId: string) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddMilestone(
      phaseId,
      newTitle.trim(),
      newDesc.trim() || "Custom personal milestone.",
      newCategory,
      Math.max(1, Number(newHours) || 6)
    );
    setNewTitle("");
    setNewDesc("");
    setAddingPhaseId(null);
  };

  return (
    <div className="space-y-6">
      {/* Roadmap Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-medium text-slate-500">
              {profile.stage} to First Job · {roadmap.estimatedTimeline}
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900">
              {roadmap.careerTitle} Roadmap
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {roadmap.overview}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-right">
              <div className="text-[11px] text-slate-500">Overall Progress</div>
              <div className="text-base font-semibold text-slate-900 font-mono tabular-nums">
                {pct}% ({completedCount}/{totalCount})
              </div>
            </div>

            <button
              type="button"
              onClick={() => void onRegenerateRoadmap()}
              disabled={isGenerating}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {isGenerating ? "Rebuilding Roadmap..." : "Regenerate with AI"}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {errorMsg && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {errorMsg}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: "all", label: "All Steps" },
              { id: "remaining", label: "Remaining" },
              { id: "completed", label: "Completed" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500 tabular-nums hidden sm:block">
          Planned at {profile.hoursPerWeek} hrs/week
        </div>
      </div>

      {/* Phases List */}
      <div className="space-y-6">
        {roadmap.phases.map((phase) => {
          const visibleMilestones = phase.milestones.filter((m) => {
            if (filter === "remaining") return !m.completed;
            if (filter === "completed") return m.completed;
            return true;
          });
          const phaseDone = phase.milestones.filter((m) => m.completed).length;

          return (
            <section
              key={phase.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                <div>
                  <div className="text-xs text-slate-500">
                    {phase.stageLabel} · {phase.timeframe} ·{" "}
                    <span className="font-mono tabular-nums">
                      {phaseDone}/{phase.milestones.length} done
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900 mt-1">
                    0{phase.phaseNumber}. {phase.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    {phase.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setAddingPhaseId(
                      addingPhaseId === phase.id ? null : phase.id
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap self-start sm:self-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Step
                </button>
              </div>

              {addingPhaseId === phase.id && (
                <form
                  onSubmit={(e) => handleSaveMilestone(e, phase.id)}
                  className="p-5 bg-slate-50 border-b border-slate-200 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Milestone title"
                      className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                    <div className="flex gap-2">
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="flex-1 px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                      >
                        <option value="Core Skill">Core Skill</option>
                        <option value="Project">Project</option>
                        <option value="Internship">Internship</option>
                        <option value="Interview Prep">Interview Prep</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={newHours}
                        onChange={(e) => setNewHours(Number(e.target.value))}
                        className="w-20 px-2.5 py-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-lg"
                        title="Estimated hours"
                      />
                    </div>
                  </div>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Short description or learning outcome..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setAddingPhaseId(null)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                    >
                      Save Milestone
                    </button>
                  </div>
                </form>
              )}

              {visibleMilestones.length === 0 ? (
                <div className="px-6 py-5 text-xs text-slate-500">
                  No milestones match the selected filter in this phase.
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {visibleMilestones.map((m) => (
                    <div
                      key={m.id}
                      className="px-6 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onToggleMilestone(phase.id, m.id)}
                          className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors shrink-0"
                          aria-label={`Toggle ${m.title}`}
                        >
                          {m.completed ? (
                            <CheckSquare className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Square className="w-5 h-5" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs text-slate-500">
                            {m.category} ·{" "}
                            <span className="font-mono tabular-nums">
                              {m.estimatedHours}h
                            </span>
                            {m.resourceHint ? ` · ${m.resourceHint}` : ""}
                          </div>
                          <div
                            className={`text-sm font-medium mt-0.5 ${
                              m.completed
                                ? "line-through text-slate-400"
                                : "text-slate-900"
                            }`}
                          >
                            {m.title}
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {m.description}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteMilestone(phase.id, m.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors shrink-0"
                        aria-label={`Delete ${m.title}`}
                        title="Remove milestone"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
