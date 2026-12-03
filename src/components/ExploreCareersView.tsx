import React, { useState } from "react";
import { Loader2, Search, ArrowRight, Check } from "lucide-react";
import { CareerPathOption, StudentProfile } from "../types/career";

interface ExploreCareersViewProps {
  profile: StudentProfile;
  careers: CareerPathOption[];
  aiCareersCount: number;
  isMatching: boolean;
  isGeneratingRoadmap: boolean;
  matchError: string | null;
  onRunAIMatchmaker: () => Promise<void>;
  onSelectCareerAndBuildRoadmap: (careerTitle: string) => Promise<void>;
}

export const ExploreCareersView: React.FC<ExploreCareersViewProps> = ({
  profile,
  careers,
  aiCareersCount,
  isMatching,
  isGeneratingRoadmap,
  matchError,
  onRunAIMatchmaker,
  onSelectCareerAndBuildRoadmap,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("All");
  const [expandedStageId, setExpandedStageId] = useState<string | null>(
    careers[0]?.id || null
  );
  const [buildingTitle, setBuildingTitle] = useState<string | null>(null);

  const domains = [
    "All",
    ...Array.from(new Set(careers.map((c) => c.domain.split("&")[0].trim()))),
  ];

  const filteredCareers = careers.filter((c) => {
    const matchesSearch =
      !searchQuery.trim() ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.coreSkills.some((sk) =>
        sk.toLowerCase().includes(searchQuery.toLowerCase())
      );
    const matchesDomain =
      selectedDomain === "All" ||
      c.domain.toLowerCase().includes(selectedDomain.toLowerCase());
    return matchesSearch && matchesDomain;
  });

  const handleChooseCareer = async (title: string) => {
    setBuildingTitle(title);
    try {
      await onSelectCareerAndBuildRoadmap(title);
    } finally {
      setBuildingTitle(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & AI Matchmaker Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-medium text-slate-500">
            Career Discovery · Matched to {profile.stage}
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900">
            Explore Careers & Entry Pathways
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Compare real career paths from Class 10 through university to your first job, or let AI analyze your interests ({profile.interests.slice(0, 3).join(", ")}) for personalized recommendations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onRunAIMatchmaker()}
          disabled={isMatching}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          {isMatching && <Loader2 className="w-4 h-4 animate-spin" />}
          {isMatching
            ? "Analyzing Your Profile..."
            : aiCareersCount > 0
            ? "Refresh AI Career Matches"
            : "Run AI Career Matchmaker"}
        </button>
      </section>

      {matchError && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {matchError}
        </div>
      )}

      {/* Search & Domain Filter Bar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {domains.slice(0, 5).map((dom) => (
            <button
              key={dom}
              type="button"
              onClick={() => setSelectedDomain(dom)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedDomain === dom
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {dom}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roles or skills..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
      </section>

      {/* Career Matrix Grid */}
      {filteredCareers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            No career paths match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedDomain("All");
            }}
            className="mt-3 px-3.5 py-1.5 text-xs font-medium text-blue-600 hover:underline"
          >
            Clear search & filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCareers.map((career) => {
            const isTarget =
              profile.targetCareer.toLowerCase() === career.title.toLowerCase();
            const isExpanded = expandedStageId === career.id;
            const isBuildingThis =
              isGeneratingRoadmap && buildingTitle === career.title;

            return (
              <article
                key={career.id}
                className={`bg-white border rounded-xl p-6 flex flex-col justify-between gap-5 ${
                  isTarget ? "border-blue-600" : "border-slate-200"
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <div className="text-xs text-slate-500">
                      {career.domain} · {career.demandLevel} ·{" "}
                      <span className="font-mono tabular-nums">
                        {career.salaryOutlook}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3 mt-1.5">
                      <h2 className="text-lg font-semibold text-slate-900">
                        {career.title}
                      </h2>
                      {isTarget && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          Active Target
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {career.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                    <div>
                      <span className="font-medium text-slate-700">
                        Recommended Subjects:{" "}
                      </span>
                      <span className="text-slate-600">
                        {career.recommendedSubjects.join(" · ")}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-slate-700">
                        Core Skills:{" "}
                      </span>
                      <span className="text-slate-600">
                        {career.coreSkills.join(" · ")}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-slate-700">
                        First Action This Week:{" "}
                      </span>
                      <span className="text-slate-600">
                        {career.firstActionThisWeek}
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-3 border-t border-slate-100 space-y-2.5">
                      <div className="text-xs font-medium text-slate-800">
                        Progression from Class 10 to First Job
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-lg bg-slate-50">
                          <div className="font-medium text-slate-700">
                            Class 10
                          </div>
                          <div className="text-slate-600 mt-0.5 leading-relaxed">
                            {career.stages.class10}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-50">
                          <div className="font-medium text-slate-700">
                            Class 11–12
                          </div>
                          <div className="text-slate-600 mt-0.5 leading-relaxed">
                            {career.stages.class12}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-50">
                          <div className="font-medium text-slate-700">
                            College / Degree
                          </div>
                          <div className="text-slate-600 mt-0.5 leading-relaxed">
                            {career.stages.college}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-50">
                          <div className="font-medium text-slate-700">
                            First Job
                          </div>
                          <div className="text-slate-600 mt-0.5 leading-relaxed">
                            {career.stages.firstJob}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedStageId(isExpanded ? null : career.id)
                    }
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                  >
                    {isExpanded
                      ? "Hide stage breakdown"
                      : "Preview Class 10 to Job path"}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleChooseCareer(career.title)}
                    disabled={isGeneratingRoadmap}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-blue-600 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {isBuildingThis ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Building Roadmap...
                      </>
                    ) : (
                      <>
                        Set Target & Generate Roadmap
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
