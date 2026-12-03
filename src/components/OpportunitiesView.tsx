import React, { useState } from "react";
import { Search, Loader2, FileText, MessageSquare } from "lucide-react";
import { OPPORTUNITIES_CATALOG } from "../data/careerCatalog";
import { runCareerPrep } from "../lib/api";
import {
  ApplicationStatus,
  OpportunityStage,
  OpportunityType,
  StudentProfile,
} from "../types/career";

interface OpportunitiesViewProps {
  profile: StudentProfile;
  opportunityStatuses: Record<string, ApplicationStatus>;
  onSetStatus: (oppId: string, status: ApplicationStatus) => void;
}

export const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({
  profile,
  opportunityStatuses,
  onSetStatus,
}) => {
  const [stageFilter, setStageFilter] = useState<"All" | OpportunityStage>(
    "All"
  );
  const [typeFilter, setTypeFilter] = useState<"All" | OpportunityType>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Prep Studio State
  const [prepTab, setPrepTab] = useState<"resume" | "interview">("resume");
  const [resumeDraft, setResumeDraft] = useState(
    `Built a study revision planner in React for Class 12 exam preparation.\nHelped organize 4 school coding club sessions for 25 junior students.`
  );
  const [resumeResult, setResumeResult] = useState<{
    summaryVerdict?: string;
    strengths?: string[];
    improvements?: string[];
    rewrittenBullets?: string[];
  } | null>(null);
  const [isReviewingResume, setIsReviewingResume] = useState(false);

  const [mockQuestion, setMockQuestion] = useState<{
    question: string;
    category: string;
    whatTheyLookFor: string;
  } | null>(null);
  const [answerDraft, setAnswerDraft] = useState("");
  const [answerFeedback, setAnswerFeedback] = useState<{
    strengths?: string[];
    improvements?: string[];
    polishedExample?: string;
  } | null>(null);
  const [isRunningInterview, setIsRunningInterview] = useState(false);
  const [prepError, setPrepError] = useState<string | null>(null);

  const filteredOpps = OPPORTUNITIES_CATALOG.filter((item) => {
    const matchStage = stageFilter === "All" || item.stage === stageFilter;
    const matchType = typeFilter === "All" || item.type === typeFilter;
    const matchSearch =
      !searchQuery.trim() ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.organization.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStage && matchType && matchSearch;
  });

  const handleReviewResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeDraft.trim()) return;
    setPrepError(null);
    setIsReviewingResume(true);
    try {
      const res = await runCareerPrep({
        profile,
        targetCareer: profile.targetCareer,
        mode: "resume_review",
        inputText: resumeDraft,
      });
      setResumeResult(res);
    } catch (err) {
      setPrepError(
        err instanceof Error ? err.message : "Failed to review draft."
      );
    } finally {
      setIsReviewingResume(false);
    }
  };

  const handleGenerateQuestion = async () => {
    setPrepError(null);
    setAnswerFeedback(null);
    setAnswerDraft("");
    setIsRunningInterview(true);
    try {
      const res = await runCareerPrep({
        profile,
        targetCareer: profile.targetCareer,
        mode: "generate_question",
      });
      if (res.question) {
        setMockQuestion({
          question: res.question,
          category: res.category || "Behavioral & Motivation",
          whatTheyLookFor: res.whatTheyLookFor || "",
        });
      }
    } catch (err) {
      setPrepError(
        err instanceof Error ? err.message : "Failed to generate question."
      );
    } finally {
      setIsRunningInterview(false);
    }
  };

  const handleEvaluateAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mockQuestion || !answerDraft.trim()) return;
    setPrepError(null);
    setIsRunningInterview(true);
    try {
      const res = await runCareerPrep({
        profile,
        targetCareer: profile.targetCareer,
        mode: "evaluate_answer",
        question: mockQuestion.question,
        inputText: answerDraft,
      });
      setAnswerFeedback(res);
    } catch (err) {
      setPrepError(
        err instanceof Error ? err.message : "Failed to evaluate answer."
      );
    } finally {
      setIsRunningInterview(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Opportunities Header & Filters */}
      <section className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Competitions · Scholarships · Internships · Entry Roles
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 mt-0.5">
              Opportunities & Application Tracker
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Discover stage-appropriate programs from Class 10 competitions through fresh-grad roles and track your pipeline.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search programs or roles..."
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                "All",
                "School (Class 10–12)",
                "College / Internship",
                "Fresh Grad / Entry Job",
              ] as const
            ).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  stageFilter === st
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                "All",
                "Competition",
                "Scholarship",
                "Internship",
                "Entry Role",
              ] as const
            ).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === t
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Opportunities Table / List */}
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {filteredOpps.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-600">
              No opportunities match your current filters.
            </div>
          ) : (
            filteredOpps.map((opp) => {
              const status = opportunityStatuses[opp.id] || "None";
              return (
                <div
                  key={opp.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="text-xs text-slate-500">
                      {opp.type} · {opp.stage} · {opp.location} ·{" "}
                      <span className="font-mono tabular-nums">
                        {opp.deadlineLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h2 className="text-base font-semibold text-slate-900">
                        {opp.title}
                      </h2>
                      <span className="text-xs text-slate-500">
                        — {opp.organization}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {opp.summary}
                    </p>
                    <div className="text-xs text-slate-500">
                      <span className="font-medium text-slate-700">
                        Award / Pay:{" "}
                      </span>
                      <span className="font-mono tabular-nums text-slate-700">
                        {opp.compensationOrAward}
                      </span>
                      {" · "}
                      <span>{opp.requirements.join(" · ")}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {(
                      ["None", "Saved", "Applied", "Interviewing"] as const
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onSetStatus(opp.id, st)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                          status === st
                            ? st === "Interviewing"
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : st === "Applied"
                              ? "bg-blue-600 text-white border-blue-600"
                              : st === "Saved"
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-slate-100 text-slate-700 border-slate-200"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {st === "None" ? "Not Tracked" : st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Application & Interview Prep Studio */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              AI Application & Interview Prep Lab
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Polish resume bullets, statements of purpose, or practice stage-tailored interview questions.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setPrepTab("resume")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                prepTab === "resume"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Resume & Bio Review
            </button>
            <button
              type="button"
              onClick={() => setPrepTab("interview")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                prepTab === "interview"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Mock Interview
            </button>
          </div>
        </div>

        <div className="p-6">
          {prepError && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
              {prepError}
            </div>
          )}

          {prepTab === "resume" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={(e) => void handleReviewResume(e)} className="space-y-3">
                <label className="block text-sm font-medium text-slate-700">
                  Paste your resume bullets, project summary, or student bio
                </label>
                <textarea
                  rows={6}
                  value={resumeDraft}
                  onChange={(e) => setResumeDraft(e.target.value)}
                  className="w-full p-3.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 leading-relaxed"
                  placeholder="Paste 2–5 bullets or a short application paragraph..."
                />
                <button
                  type="submit"
                  disabled={isReviewingResume || !resumeDraft.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {isReviewingResume && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  {isReviewingResume ? "Reviewing Draft..." : "Analyze & Rewrite Bullets"}
                </button>
              </form>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                {!resumeResult ? (
                  <div className="h-full flex flex-col justify-center text-sm text-slate-500">
                    Submit your draft to get specific recruiter feedback and stronger, action-oriented bullet rewrites for {profile.targetCareer}.
                  </div>
                ) : (
                  <div className="space-y-4 text-sm">
                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        Reviewer Verdict
                      </div>
                      <p className="text-slate-900 mt-1 leading-relaxed">
                        {resumeResult.summaryVerdict}
                      </p>
                    </div>
                    {resumeResult.rewrittenBullets &&
                      resumeResult.rewrittenBullets.length > 0 && (
                        <div>
                          <div className="text-xs font-medium text-slate-700 mb-1.5">
                            Stronger Rewrites
                          </div>
                          <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                            {resumeResult.rewrittenBullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    {resumeResult.improvements &&
                      resumeResult.improvements.length > 0 && (
                        <div>
                          <div className="text-xs font-medium text-slate-700 mb-1.5">
                            What to Improve Next
                          </div>
                          <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                            {resumeResult.improvements.map((imp, i) => (
                              <li key={i}>{imp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-slate-600">
                  Practice answering real screening questions calibrated to{" "}
                  <span className="font-medium text-slate-900">
                    {profile.stage}
                  </span>
                  .
                </div>
                <button
                  type="button"
                  onClick={() => void handleGenerateQuestion()}
                  disabled={isRunningInterview}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-blue-600 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  {isRunningInterview && !mockQuestion && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  {mockQuestion ? "New Question" : "Generate Interview Question"}
                </button>
              </div>

              {mockQuestion && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                  <form
                    onSubmit={(e) => void handleEvaluateAnswer(e)}
                    className="space-y-3"
                  >
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500">
                        {mockQuestion.category}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 mt-1">
                        {mockQuestion.question}
                      </div>
                      {mockQuestion.whatTheyLookFor && (
                        <div className="text-xs text-slate-600 mt-2">
                          Focus: {mockQuestion.whatTheyLookFor}
                        </div>
                      )}
                    </div>

                    <textarea
                      rows={5}
                      value={answerDraft}
                      onChange={(e) => setAnswerDraft(e.target.value)}
                      placeholder="Write your response as you would speak in an interview..."
                      className="w-full p-3.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                    <button
                      type="submit"
                      disabled={isRunningInterview || !answerDraft.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
                    >
                      {isRunningInterview && (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      )}
                      Evaluate My Answer
                    </button>
                  </form>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                    {!answerFeedback ? (
                      <div className="h-full flex items-center text-sm text-slate-500">
                        Submit your answer to receive feedback on clarity, structure, and a sample improved response.
                      </div>
                    ) : (
                      <div className="space-y-4 text-xs">
                        {answerFeedback.strengths && (
                          <div>
                            <div className="font-semibold text-emerald-700 mb-1">
                              Strengths
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-slate-700">
                              {answerFeedback.strengths.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {answerFeedback.improvements && (
                          <div>
                            <div className="font-semibold text-amber-700 mb-1">
                              Improvements
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-slate-700">
                              {answerFeedback.improvements.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {answerFeedback.polishedExample && (
                          <div className="pt-2 border-t border-slate-200">
                            <div className="font-semibold text-slate-900 mb-1">
                              Polished Example Response
                            </div>
                            <p className="text-slate-700 leading-relaxed">
                              {answerFeedback.polishedExample}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
