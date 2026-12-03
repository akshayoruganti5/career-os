import React, { useState } from "react";
import { X, Plus, Loader2 } from "lucide-react";
import {
  EDUCATION_STAGES,
  STARTER_PRESETS,
  SUGGESTED_INTERESTS,
} from "../data/careerCatalog";
import { EducationStage, StudentProfile } from "../types/career";

interface ProfileSetupModalProps {
  isOpen: boolean;
  profile: StudentProfile;
  isGeneratingRoadmap: boolean;
  onClose: () => void;
  onSaveProfile: (
    updated: StudentProfile,
    regenerateRoadmap: boolean
  ) => Promise<void>;
}

export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({
  isOpen,
  profile,
  isGeneratingRoadmap,
  onClose,
  onSaveProfile,
}) => {
  const [draft, setDraft] = useState<StudentProfile>(profile);
  const [newInterest, setNewInterest] = useState("");
  const [regenerateOnSave, setRegenerateOnSave] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleInterest = (interest: string) => {
    setDraft((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  const handleAddCustomInterest = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newInterest.trim();
    if (!cleaned) return;
    if (!draft.interests.includes(cleaned)) {
      setDraft((prev) => ({
        ...prev,
        interests: [...prev.interests, cleaned],
      }));
    }
    setNewInterest("");
  };

  const handleApplyPreset = (presetProfile: StudentProfile) => {
    setDraft(presetProfile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!draft.name.trim() || !draft.targetCareer.trim()) {
      setErrorMsg("Please enter your name and target career direction.");
      return;
    }
    try {
      await onSaveProfile(draft, regenerateOnSave);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not save profile."
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="profile-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              Student Profile & Career Preferences
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Personalize your current class, stream, and goals to tailor your AI roadmap.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Close profile modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <div className="text-xs font-medium text-slate-500 mb-2">
              Quick-load a student stage preset
            </div>
            <div className="flex flex-wrap gap-2">
              {STARTER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleApplyPreset(preset.profile)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Student Name
              </label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Current Education Stage
              </label>
              <select
                value={draft.stage}
                onChange={(e) =>
                  setDraft({ ...draft, stage: e.target.value as EducationStage })
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {EDUCATION_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Academic Stream or Major
              </label>
              <input
                type="text"
                value={draft.stream}
                onChange={(e) => setDraft({ ...draft, stream: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                placeholder="e.g. Science PCM, Commerce, B.S. CS"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Target Career Direction
              </label>
              <input
                type="text"
                value={draft.targetCareer}
                onChange={(e) =>
                  setDraft({ ...draft, targetCareer: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                placeholder="e.g. Product Designer, AI Engineer"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Areas of Interest
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {Array.from(
                new Set([...SUGGESTED_INTERESTS, ...draft.interests])
              ).map((item) => {
                const active = draft.interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      active
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAddCustomInterest(e);
                  }
                }}
                placeholder="Add another interest (e.g. Aerospace, Game Dev)"
                className="flex-1 px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              <button
                type="button"
                onClick={handleAddCustomInterest}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Primary Goal
              </label>
              <input
                type="text"
                value={draft.goal}
                onChange={(e) => setDraft({ ...draft, goal: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                placeholder="What do you want to achieve next?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Study Hours / Week
              </label>
              <input
                type="number"
                min={2}
                max={50}
                value={draft.hoursPerWeek}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    hoursPerWeek: Math.max(2, Number(e.target.value) || 6),
                  })
                }
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={regenerateOnSave}
              onChange={(e) => setRegenerateOnSave(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <div>
              <div className="text-sm font-medium text-slate-900">
                Rebuild my step-by-step AI roadmap to match this profile
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Generates a fresh 4-phase plan from {draft.stage} to your first job in {draft.targetCareer || "your target field"}.
              </div>
            </div>
          </label>

          {errorMsg && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isGeneratingRoadmap}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGeneratingRoadmap}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {isGeneratingRoadmap && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              {isGeneratingRoadmap
                ? "Building AI Roadmap..."
                : "Save Profile & Apply"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
