import { useState } from "react";
import {
  LayoutDashboard,
  Compass,
  Map,
  Hammer,
  Briefcase,
  MessageCircle,
  Menu,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { CoachDrawer } from "./components/CoachDrawer";
import { ExploreCareersView } from "./components/ExploreCareersView";
import { OpportunitiesView } from "./components/OpportunitiesView";
import { OverviewView } from "./components/OverviewView";
import { ProfileSetupModal } from "./components/ProfileSetupModal";
import { ProjectsAndSkillsView } from "./components/ProjectsAndSkillsView";
import { RoadmapView } from "./components/RoadmapView";
import { STUDENT_AVATAR_URL } from "./data/careerCatalog";
import { useCareerState } from "./hooks/useCareerState";
import {
  fetchAICareerMatches,
  generateAIProjectIdea,
  generateAIRoadmap,
} from "./lib/api";
import { StudentProfile, WorkspaceTab } from "./types/career";

const NAV_ITEMS: {
  id: WorkspaceTab;
  label: string;
  breadcrumb: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: "overview",
    label: "Overview",
    breadcrumb: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "explore",
    label: "Explore Careers",
    breadcrumb: "Explore Careers",
    icon: Compass,
  },
  {
    id: "roadmap",
    label: "My Roadmap",
    breadcrumb: "Step-by-Step Roadmap",
    icon: Map,
  },
  {
    id: "projects",
    label: "Skills & Projects",
    breadcrumb: "Skills & Projects",
    icon: Hammer,
  },
  {
    id: "opportunities",
    label: "Opportunities",
    breadcrumb: "Opportunities & Prep",
    icon: Briefcase,
  },
];

export default function App() {
  const {
    profile,
    roadmap,
    projects,
    aiCareers,
    allCareers,
    opportunityStatuses,
    chatHistory,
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
  } = useCareerState();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);
  const [coachInitialPrompt, setCoachInitialPrompt] = useState<string | null>(
    null
  );
  const [avatarError, setAvatarError] = useState(false);

  // Async AI operation states
  const [isMatching, setIsMatching] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [isGeneratingProject, setIsGeneratingProject] = useState(false);
  const [projectError, setProjectError] = useState<string | null>(null);

  const allMilestones = roadmap.phases.flatMap((p) => p.milestones);
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const progressSummary = `${completedMilestones} of ${allMilestones.length} roadmap milestones completed for ${roadmap.careerTitle}.`;

  const activeNav =
    NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  const handleNavigate = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleSaveProfile = async (
    updated: StudentProfile,
    regenerateRoadmap: boolean
  ) => {
    setProfile(updated);
    if (regenerateRoadmap) {
      setIsGeneratingRoadmap(true);
      setRoadmapError(null);
      try {
        const nextRoadmap = await generateAIRoadmap(
          updated,
          updated.targetCareer
        );
        setRoadmap(nextRoadmap);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Could not regenerate roadmap right now.";
        setRoadmapError(msg);
        throw err;
      } finally {
        setIsGeneratingRoadmap(false);
      }
    }
  };

  const handleRunAIMatchmaker = async () => {
    setIsMatching(true);
    setMatchError(null);
    try {
      const recommendations = await fetchAICareerMatches(profile);
      setAiCareers(recommendations);
    } catch (err) {
      setMatchError(
        err instanceof Error
          ? err.message
          : "Unable to analyze career matches right now."
      );
    } finally {
      setIsMatching(false);
    }
  };

  const handleSelectCareerAndBuildRoadmap = async (careerTitle: string) => {
    setIsGeneratingRoadmap(true);
    setRoadmapError(null);
    setMatchError(null);
    try {
      const updatedProfile = { ...profile, targetCareer: careerTitle };
      setProfile(updatedProfile);
      const nextRoadmap = await generateAIRoadmap(updatedProfile, careerTitle);
      setRoadmap(nextRoadmap);
      setActiveTab("roadmap");
    } catch (err) {
      setMatchError(
        err instanceof Error
          ? err.message
          : "Unable to generate roadmap for that career."
      );
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  const handleRegenerateCurrentRoadmap = async () => {
    setIsGeneratingRoadmap(true);
    setRoadmapError(null);
    try {
      const nextRoadmap = await generateAIRoadmap(
        profile,
        profile.targetCareer
      );
      setRoadmap(nextRoadmap);
    } catch (err) {
      setRoadmapError(
        err instanceof Error
          ? err.message
          : "Failed to regenerate roadmap."
      );
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  const handleGenerateProject = async (focusArea: string) => {
    setIsGeneratingProject(true);
    setProjectError(null);
    try {
      const newProj = await generateAIProjectIdea(
        profile,
        profile.targetCareer,
        focusArea
      );
      addProject(newProj);
    } catch (err) {
      setProjectError(
        err instanceof Error
          ? err.message
          : "Could not design a new project right now."
      );
    } finally {
      setIsGeneratingProject(false);
    }
  };

  const handleOpenCoachWithPrompt = (prompt?: string) => {
    if (prompt) {
      setCoachInitialPrompt(prompt);
    }
    setCoachOpen(true);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 bg-white border-r border-slate-200">
      <div className="space-y-6">
        <div className="px-2 pt-1 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavigate("overview")}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap"
          >
            CareerOS
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Workspace sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Student Profile Summary Footer */}
      <div className="pt-4 border-t border-slate-200 space-y-3">
        <div className="flex items-center gap-3 px-1">
          {!avatarError ? (
            <img
              src={STUDENT_AVATAR_URL}
              alt={profile.name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold shrink-0">
              {profile.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-sm font-medium text-slate-900 truncate">
              {profile.name}
            </div>
            <div className="text-xs text-slate-500 truncate">
              {profile.stage}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setProfileModalOpen(true);
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Edit Stage & Goals
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                CareerOS
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-medium text-slate-900 truncate">
                {activeNav.breadcrumb}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleOpenCoachWithPrompt()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            Ask Career Coach
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1280px] w-full mx-auto">
          {activeTab === "overview" && (
            <OverviewView
              profile={profile}
              roadmap={roadmap}
              projects={projects}
              opportunityStatuses={opportunityStatuses}
              onToggleMilestone={toggleMilestone}
              onLogSkillHours={logSkillHours}
              onNavigate={handleNavigate}
              onOpenProfileModal={() => setProfileModalOpen(true)}
              onAskCoach={handleOpenCoachWithPrompt}
            />
          )}

          {activeTab === "explore" && (
            <ExploreCareersView
              profile={profile}
              careers={allCareers}
              aiCareersCount={aiCareers.length}
              isMatching={isMatching}
              isGeneratingRoadmap={isGeneratingRoadmap}
              matchError={matchError}
              onRunAIMatchmaker={handleRunAIMatchmaker}
              onSelectCareerAndBuildRoadmap={handleSelectCareerAndBuildRoadmap}
            />
          )}

          {activeTab === "roadmap" && (
            <RoadmapView
              profile={profile}
              roadmap={roadmap}
              isGenerating={isGeneratingRoadmap}
              errorMsg={roadmapError}
              onRegenerateRoadmap={handleRegenerateCurrentRoadmap}
              onToggleMilestone={toggleMilestone}
              onAddMilestone={addCustomMilestone}
              onDeleteMilestone={deleteMilestone}
            />
          )}

          {activeTab === "projects" && (
            <ProjectsAndSkillsView
              profile={profile}
              projects={projects}
              isGeneratingProject={isGeneratingProject}
              projectError={projectError}
              onLogSkillHours={logSkillHours}
              onUpdateSkillLevel={updateSkillLevel}
              onAddSkill={addSkill}
              onRemoveSkill={removeSkill}
              onGenerateProject={handleGenerateProject}
              onToggleProjectTask={toggleProjectTask}
              onRemoveProject={removeProject}
            />
          )}

          {activeTab === "opportunities" && (
            <OpportunitiesView
              profile={profile}
              opportunityStatuses={opportunityStatuses}
              onSetStatus={setOpportunityStatus}
            />
          )}
        </main>
      </div>

      <ProfileSetupModal
        key={`${profile.name}-${profile.stage}-${profileModalOpen ? "open" : "closed"}`}
        isOpen={profileModalOpen}
        profile={profile}
        isGeneratingRoadmap={isGeneratingRoadmap}
        onClose={() => setProfileModalOpen(false)}
        onSaveProfile={handleSaveProfile}
      />

      <CoachDrawer
        isOpen={coachOpen}
        onClose={() => setCoachOpen(false)}
        profile={profile}
        progressSummary={progressSummary}
        history={chatHistory}
        setHistory={setChatHistory}
        initialPrompt={coachInitialPrompt}
        clearInitialPrompt={() => setCoachInitialPrompt(null)}
      />
    </div>
  );
}
