import React, { useState } from "react";
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Loader2,
  Hammer,
} from "lucide-react";
import { ProjectPlan, SkillLevel, StudentProfile } from "../types/career";

interface ProjectsAndSkillsViewProps {
  profile: StudentProfile;
  projects: ProjectPlan[];
  isGeneratingProject: boolean;
  projectError: string | null;
  onLogSkillHours: (skillId: string, delta: number) => void;
  onUpdateSkillLevel: (skillId: string, level: SkillLevel) => void;
  onAddSkill: (name: string, level: SkillLevel, targetHours: number) => void;
  onRemoveSkill: (skillId: string) => void;
  onGenerateProject: (focusArea: string) => Promise<void>;
  onToggleProjectTask: (projectId: string, taskId: string) => void;
  onRemoveProject: (projectId: string) => void;
}

export const ProjectsAndSkillsView: React.FC<ProjectsAndSkillsViewProps> = ({
  profile,
  projects,
  isGeneratingProject,
  projectError,
  onLogSkillHours,
  onUpdateSkillLevel,
  onAddSkill,
  onRemoveSkill,
  onGenerateProject,
  onToggleProjectTask,
  onRemoveProject,
}) => {
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState<SkillLevel>("Beginner");
  const [newSkillTarget, setNewSkillTarget] = useState(30);
  const [focusArea, setFocusArea] = useState("");

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    onAddSkill(
      newSkillName.trim(),
      newSkillLevel,
      Math.max(5, Number(newSkillTarget) || 25)
    );
    setNewSkillName("");
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await onGenerateProject(focusArea.trim());
    setFocusArea("");
  };

  return (
    <div className="space-y-8">
      {/* Skills Inventory & Practice Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Skill Tracker · {profile.stage}
            </div>
            <h1 className="text-xl font-semibold text-slate-900 mt-0.5">
              Skills & Practice Log
            </h1>
          </div>

          <form
            onSubmit={handleAddSkill}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Add skill (e.g. SQL, Figma)"
              className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
            <select
              value={newSkillLevel}
              onChange={(e) => setNewSkillLevel(e.target.value as SkillLevel)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <input
              type="number"
              min={5}
              max={300}
              value={newSkillTarget}
              onChange={(e) => setNewSkillTarget(Number(e.target.value))}
              className="w-20 px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-200 rounded-lg"
              title="Target practice hours"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Skill
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-6">Skill</th>
                <th className="py-3 px-4">Proficiency</th>
                <th className="py-3 px-4 text-right">Logged / Target</th>
                <th className="py-3 px-4 w-44">Progress</th>
                <th className="py-3 px-6 text-right">Log Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {profile.skills.map((skill) => {
                const pct = Math.min(
                  100,
                  Math.round(
                    (skill.hoursLogged / Math.max(1, skill.targetHours)) * 100
                  )
                );
                return (
                  <tr
                    key={skill.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-3 px-6 font-medium text-slate-900">
                      {skill.name}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={skill.level}
                        onChange={(e) =>
                          onUpdateSkillLevel(
                            skill.id,
                            e.target.value as SkillLevel
                          )
                        }
                        className="text-xs px-2 py-1 border border-slate-200 rounded-md bg-white text-slate-700"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-600">
                      {skill.hoursLogged}h / {skill.targetHours}h
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-500 w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLogSkillHours(skill.id, 1)}
                          className="px-2 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors tabular-nums"
                        >
                          +1h
                        </button>
                        <button
                          type="button"
                          onClick={() => onLogSkillHours(skill.id, 5)}
                          className="px-2 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors tabular-nums"
                        >
                          +5h
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSkill(skill.id)}
                          className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors ml-1"
                          aria-label={`Remove ${skill.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* AI Project Architect */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-medium text-slate-500">
              AI Project Architect · Tailored for {profile.targetCareer}
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              Build Portfolio-Ready Projects
            </h2>
            <p className="text-sm text-slate-600">
              Generate a concrete, resume-worthy project scoped for {profile.stage} with step-by-step build tasks.
            </p>
          </div>

          <form
            onSubmit={(e) => void handleGenerate(e)}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0"
          >
            <input
              type="text"
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              placeholder="Optional topic (e.g. climate, school)"
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 sm:w-64"
            />
            <button
              type="submit"
              disabled={isGeneratingProject}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {isGeneratingProject ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Hammer className="w-4 h-4" />
              )}
              {isGeneratingProject
                ? "Designing Project..."
                : "Design Project with AI"}
            </button>
          </form>
        </div>

        {projectError && (
          <div className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
            {projectError}
          </div>
        )}
      </section>

      {/* Active Projects Grid */}
      {projects.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            No active portfolio projects yet.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Use the AI Project Architect above to design your first practical build.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((proj) => {
            const doneCount = proj.tasks.filter((t) => t.done).length;
            const totalTasks = proj.tasks.length;
            const projPct =
              totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

            return (
              <article
                key={proj.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">
                        {proj.difficulty} ·{" "}
                        <span className="font-mono tabular-nums">
                          {proj.estimatedHours}h estimate
                        </span>{" "}
                        ·{" "}
                        <span className="font-mono tabular-nums">
                          {projPct}% done
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mt-1">
                        {proj.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveProject(proj.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors shrink-0"
                      aria-label={`Remove project ${proj.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {proj.problemStatement}
                  </p>

                  <div className="text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <span className="font-medium text-slate-800">
                      Why it stands out:{" "}
                    </span>
                    {proj.whyRecruitersLikeIt}
                  </div>

                  <div className="text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Tools: </span>
                    {proj.toolsAndSkills.join(" · ")}
                  </div>
                </div>

                <div className="border-t border-slate-200 divide-y divide-slate-200 bg-slate-50/40">
                  {proj.tasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onToggleProjectTask(proj.id, task.id)}
                      className="w-full text-left px-6 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors"
                    >
                      {task.done ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      )}
                      <span
                        className={`text-xs leading-relaxed ${
                          task.done
                            ? "line-through text-slate-400"
                            : "text-slate-700"
                        }`}
                      >
                        {task.text}
                      </span>
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
