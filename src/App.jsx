import { useEffect, useState } from 'react';
import { GuidedDemoBar, GuidedDemoLanding } from './components/GuidedDemo';
import HeaderNav, { TopUtilityBar } from './components/HeaderNav';
import ImpactDashboard from './components/ImpactDashboard';
import ProblemExchange from './components/ProblemExchange';
import ProjectWorkspace from './components/ProjectWorkspace';
import ResourceMarketplace from './components/ResourceMarketplace';
import ResourceRequests from './components/ResourceRequests';
import SmartMatching from './components/SmartMatching';
import StudentTeams from './components/StudentTeams';
import {
  createGuidedDemoSnapshot,
  GUIDED_DEMO_STEPS,
} from './data/guidedDemoConfig';
import {
  INITIAL_APPLICATIONS,
  INITIAL_CHALLENGES,
  INITIAL_PROJECTS,
  INITIAL_RESOURCE_REQUESTS,
  INITIAL_RESOURCES,
  INITIAL_TEAMS,
} from './data/seedData';
import {
  clearAllProtoBridgeStorage,
  generateId,
  loadFromStorage,
  saveToStorage,
} from './utils/storage';
import './App.css';

export default function App() {
  const [activeRole, setActiveRole] = useState(() =>
    loadFromStorage('role', 'Industry')
  );
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Normal application state persisted to localStorage
  const [challenges, setChallenges] = useState(() =>
    loadFromStorage('challenges', INITIAL_CHALLENGES)
  );
  const [teams, setTeams] = useState(() =>
    loadFromStorage('teams', INITIAL_TEAMS)
  );
  const [applications, setApplications] = useState(() =>
    loadFromStorage('applications', INITIAL_APPLICATIONS)
  );
  const [resources, setResources] = useState(() =>
    loadFromStorage('resources', INITIAL_RESOURCES)
  );
  const [resourceRequests, setResourceRequests] = useState(() =>
    loadFromStorage('resourceRequests', INITIAL_RESOURCE_REQUESTS)
  );
  const [projects, setProjects] = useState(() =>
    loadFromStorage('projects', INITIAL_PROJECTS)
  );

  // Isolated Guided Demo state (never written to localStorage)
  const [demoMode, setDemoMode] = useState('idle'); // 'idle' | 'landing' | 'running'
  const [demoStepIndex, setDemoStepIndex] = useState(0);
  const [demoPaused, setDemoPaused] = useState(false);
  const [demoCompleted, setDemoCompleted] = useState(false);
  const [stepDurationMs, setStepDurationMs] = useState(8000);
  const [stepElapsedMs, setStepElapsedMs] = useState(0);
  const [demoData, setDemoData] = useState(() => createGuidedDemoSnapshot());
  const [demoLiveNote, setDemoLiveNote] = useState('');
  const [demoExecutedSteps, setDemoExecutedSteps] = useState({});

  const isDemoRunning = demoMode === 'running';
  const currentDemoStep = GUIDED_DEMO_STEPS[demoStepIndex];

  // Sync normal application state to localStorage
  useEffect(() => {
    saveToStorage('role', activeRole);
  }, [activeRole]);

  useEffect(() => {
    saveToStorage('challenges', challenges);
  }, [challenges]);

  useEffect(() => {
    saveToStorage('teams', teams);
  }, [teams]);

  useEffect(() => {
    saveToStorage('applications', applications);
  }, [applications]);

  useEffect(() => {
    saveToStorage('resources', resources);
  }, [resources]);

  useEffect(() => {
    saveToStorage('resourceRequests', resourceRequests);
  }, [resourceRequests]);

  useEffect(() => {
    saveToStorage('projects', projects);
  }, [projects]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Automatic Guided Demo timer & step progression
  useEffect(() => {
    if (demoMode !== 'running' || demoPaused || demoCompleted) {
      return undefined;
    }

    const tickMs = 100;
    const interval = window.setInterval(() => {
      setStepElapsedMs((prev) => prev + tickMs);
    }, tickMs);

    return () => window.clearInterval(interval);
  }, [demoMode, demoPaused, demoCompleted]);

  // Deterministic live workflow actions & auto-advance triggered by stepElapsedMs
  useEffect(() => {
    if (demoMode !== 'running' || demoCompleted) return;

    const stepId = currentDemoStep.id;
    const triggerPoint = Math.round(stepDurationMs * 0.4);

    // Execute real workflow updates once per step in isolated demoData
    if (stepElapsedMs >= triggerPoint && !demoExecutedSteps[stepId]) {
      if (stepId === 'step-4') {
        setDemoData((prev) => ({
          ...prev,
          resourceRequests: prev.resourceRequests.map((req) =>
            req.id === 'req-2'
              ? {
                  ...req,
                  status: 'Approved',
                  decisionNote:
                    'Approved during Guided Demo for MechaPulse Lab CNC sensor enclosure print.',
                }
              : req
          ),
        }));
        setDemoLiveNote(
          'Action Executed: College Coordinator approved MechaPulse Lab Prusa MK4 3D Printer booking.'
        );
        setDemoExecutedSteps((prev) => ({ ...prev, [stepId]: true }));
      } else if (stepId === 'step-5') {
        setDemoData((prev) => ({
          ...prev,
          projects: prev.projects.map((prj) => {
            if (prj.id !== 'prj-1') return prj;
            return {
              ...prj,
              stage: 'Testing',
              milestones: prj.milestones.map((ms) =>
                ms.id === 'ms-3' ? { ...ms, completed: true } : ms
              ),
            };
          }),
        }));
        setDemoLiveNote(
          'Action Executed: Completed enclosure milestone (50% -> 75%) and moved project stage to Testing.'
        );
        setDemoExecutedSteps((prev) => ({ ...prev, [stepId]: true }));
      } else if (stepId === 'step-6') {
        setDemoData((prev) => ({
          ...prev,
          projects: prev.projects.map((prj) => {
            if (prj.id !== 'prj-1') return prj;
            const alreadyLogged = prj.feedback.some(
              (fb) => fb.id === 'demo-fb-kinetix'
            );
            if (alreadyLogged) return prj;
            return {
              ...prj,
              feedback: [
                {
                  id: 'demo-fb-kinetix',
                  author: 'Rohan Mehta (Kinetix Manufacturing)',
                  rating: 5,
                  comment:
                    'Verified v0.2 Alpha Telemetry on CNC spindle test rig. Enclosure thermal shielding meets plant spec.',
                  createdAt: '2026-03-01',
                },
                ...prj.feedback,
              ],
            };
          }),
        }));
        setDemoLiveNote(
          'Action Executed: Kinetix Manufacturing posted a 5/5 mentor evaluation on v0.2 Alpha Telemetry.'
        );
        setDemoExecutedSteps((prev) => ({ ...prev, [stepId]: true }));
      }
    }

    if (stepElapsedMs >= stepDurationMs) {
      if (demoStepIndex < GUIDED_DEMO_STEPS.length - 1) {
        const nextIdx = demoStepIndex + 1;
        setDemoStepIndex(nextIdx);
        setStepElapsedMs(0);
        setDemoLiveNote(GUIDED_DEMO_STEPS[nextIdx].actionStatus);
      } else {
        setDemoCompleted(true);
        setDemoLiveNote(
          'Guided Demo complete. Explore the live Impact Dashboard or click Restart / Exit.'
        );
      }
    }
  }, [
    demoMode,
    demoCompleted,
    demoStepIndex,
    stepElapsedMs,
    stepDurationMs,
    currentDemoStep,
    demoExecutedSteps,
  ]);

  function notify(message, tone = 'success') {
    setToast({ id: Date.now(), message, tone });
  }

  function handleRoleChange(nextRole) {
    setActiveRole(nextRole);
    notify(`Switched demo view to ${nextRole}.`, 'amber');
  }

  function handleOpenGuidedDemo() {
    setDemoMode('landing');
    setDemoPaused(false);
    setDemoCompleted(false);
  }

  function handleStartGuidedDemo() {
    setDemoData(createGuidedDemoSnapshot());
    setDemoExecutedSteps({});
    setDemoStepIndex(0);
    setStepElapsedMs(0);
    setDemoPaused(false);
    setDemoCompleted(false);
    setDemoLiveNote(GUIDED_DEMO_STEPS[0].actionStatus);
    setDemoMode('running');
  }

  function handleSelectDemoStep(idx) {
    const bounded = Math.max(0, Math.min(GUIDED_DEMO_STEPS.length - 1, idx));
    setDemoStepIndex(bounded);
    setStepElapsedMs(0);
    setDemoCompleted(false);
    setDemoLiveNote(GUIDED_DEMO_STEPS[bounded].actionStatus);
  }

  function handleExitGuidedDemo() {
    setDemoMode('idle');
    setDemoPaused(false);
    setDemoCompleted(false);
    setStepElapsedMs(0);
    setDemoLiveNote('');
  }

  // Reset normal localStorage data back to pre-seeded defaults
  function handleResetDemo() {
    clearAllProtoBridgeStorage();
    setActiveRole('Industry');
    setChallenges(INITIAL_CHALLENGES);
    setTeams(INITIAL_TEAMS);
    setApplications(INITIAL_APPLICATIONS);
    setResources(INITIAL_RESOURCES);
    setResourceRequests(INITIAL_RESOURCE_REQUESTS);
    setProjects(INITIAL_PROJECTS);
    notify('Pre-seeded demo data restored.', 'amber');
  }

  // Helper: route mutations to isolated demoData when Guided Demo is active
  function updateTargetSlice(key, updater) {
    if (isDemoRunning) {
      setDemoData((prev) => ({ ...prev, [key]: updater(prev[key]) }));
      return;
    }
    if (key === 'challenges') setChallenges(updater);
    if (key === 'teams') setTeams(updater);
    if (key === 'applications') setApplications(updater);
    if (key === 'resources') setResources(updater);
    if (key === 'resourceRequests') setResourceRequests(updater);
    if (key === 'projects') setProjects(updater);
  }

  const viewChallenges = isDemoRunning ? demoData.challenges : challenges;
  const viewTeams = isDemoRunning ? demoData.teams : teams;
  const viewApplications = isDemoRunning ? demoData.applications : applications;
  const viewResources = isDemoRunning ? demoData.resources : resources;
  const viewRequests = isDemoRunning
    ? demoData.resourceRequests
    : resourceRequests;
  const viewProjects = isDemoRunning ? demoData.projects : projects;

  const viewRole = isDemoRunning ? currentDemoStep.targetRole : activeRole;
  const viewTab = isDemoRunning ? currentDemoStep.targetTab : activeTab;

  // Challenge CRUD handlers
  function handleSaveChallenge(challengeItem) {
    const exists = viewChallenges.some((c) => c.id === challengeItem.id);
    updateTargetSlice('challenges', (prev) => {
      if (exists) {
        return prev.map((c) => (c.id === challengeItem.id ? challengeItem : c));
      }
      return [challengeItem, ...prev];
    });
    notify(
      exists
        ? `Updated challenge "${challengeItem.title}".`
        : `Published new challenge "${challengeItem.title}".`
    );
  }

  function handleDeleteChallenge(challengeId) {
    const target = viewChallenges.find((c) => c.id === challengeId);
    updateTargetSlice('challenges', (prev) =>
      prev.filter((c) => c.id !== challengeId)
    );
    updateTargetSlice('applications', (prev) =>
      prev.filter((a) => a.challengeId !== challengeId)
    );
    notify(
      `Removed challenge "${target ? target.title : challengeId}".`,
      'danger'
    );
  }

  // Student team handlers
  function handleCreateTeam(newTeam) {
    updateTargetSlice('teams', (prev) => [newTeam, ...prev]);
    notify(`Created student team "${newTeam.name}".`);
  }

  function handleAddSkillToTeam(teamId, skill) {
    updateTargetSlice('teams', (prev) =>
      prev.map((team) => {
        if (team.id !== teamId) return team;
        const alreadyExists = team.skills.some(
          (s) => s.toLowerCase() === skill.toLowerCase()
        );
        if (alreadyExists) return team;
        return { ...team, skills: [...team.skills, skill] };
      })
    );
    notify(`Added skill "${skill}" to team profile.`);
  }

  function handleRemoveSkillFromTeam(teamId, skillToRemove) {
    updateTargetSlice('teams', (prev) =>
      prev.map((team) =>
        team.id === teamId
          ? {
              ...team,
              skills: team.skills.filter((s) => s !== skillToRemove),
            }
          : team
      )
    );
  }

  function handleAddMemberToTeam(teamId, memberName) {
    updateTargetSlice('teams', (prev) =>
      prev.map((team) => {
        if (team.id !== teamId) return team;
        if (team.members.includes(memberName)) return team;
        return { ...team, members: [...team.members, memberName] };
      })
    );
    notify(`Added "${memberName}" to team roster.`);
  }

  // Application handlers
  function handleSubmitApplication(newApp) {
    const duplicate = viewApplications.some(
      (a) => a.challengeId === newApp.challengeId && a.teamId === newApp.teamId
    );
    updateTargetSlice('applications', (prev) => {
      if (duplicate) {
        return prev.map((a) =>
          a.challengeId === newApp.challengeId && a.teamId === newApp.teamId
            ? { ...newApp, id: a.id }
            : a
        );
      }
      return [newApp, ...prev];
    });
    notify(
      duplicate
        ? 'Updated existing team application proposal.'
        : 'Submitted team application for industry review.'
    );
  }

  function handleUpdateApplicationStatus(applicationId, nextStatus) {
    const targetApp = viewApplications.find((a) => a.id === applicationId);
    if (!targetApp) return;

    updateTargetSlice('applications', (prev) =>
      prev.map((a) =>
        a.id === applicationId ? { ...a, status: nextStatus } : a
      )
    );

    if (nextStatus === 'Accepted') {
      const targetChallenge = viewChallenges.find(
        (c) => c.id === targetApp.challengeId
      );

      if (targetChallenge && targetChallenge.status === 'Open') {
        updateTargetSlice('challenges', (prev) =>
          prev.map((c) =>
            c.id === targetChallenge.id ? { ...c, status: 'In Progress' } : c
          )
        );
      }

      updateTargetSlice('projects', (prev) => {
        const exists = prev.some(
          (p) =>
            p.challengeId === targetApp.challengeId &&
            p.teamId === targetApp.teamId
        );
        if (exists) return prev;

        return [
          {
            id: generateId('prj'),
            challengeId: targetApp.challengeId,
            teamId: targetApp.teamId,
            title: targetChallenge
              ? targetChallenge.title
              : 'Industry Collaboration Project',
            stage: 'Discovery',
            milestones: [
              {
                id: generateId('ms'),
                title: 'Requirement alignment & architecture plan',
                dueDate: '2026-03-20',
                completed: false,
              },
              {
                id: generateId('ms'),
                title: 'Initial working prototype demo',
                dueDate: '2026-04-05',
                completed: false,
              },
            ],
            submissions: [],
            feedback: [],
          },
          ...prev,
        ];
      });
      notify('Application accepted and Project Workspace initialized.');
    } else {
      notify(`Application marked as ${nextStatus}.`, 'amber');
    }
  }

  // Resource Marketplace handlers
  function handleSaveResource(newResource) {
    updateTargetSlice('resources', (prev) => [newResource, ...prev]);
    notify(`Listed "${newResource.name}" in Resource Marketplace.`);
  }

  function handleUpdateResourceStatus(resourceId, nextAvailability) {
    updateTargetSlice('resources', (prev) =>
      prev.map((res) =>
        res.id === resourceId ? { ...res, availability: nextAvailability } : res
      )
    );
    notify(`Equipment status updated to ${nextAvailability}.`);
  }

  function handleDeleteResource(resourceId) {
    const target = viewResources.find((r) => r.id === resourceId);
    updateTargetSlice('resources', (prev) =>
      prev.filter((res) => res.id !== resourceId)
    );
    notify(
      `Removed "${target ? target.name : resourceId}" from marketplace.`,
      'danger'
    );
  }

  // Resource Request handlers
  function handleCreateResourceRequest(newRequest) {
    updateTargetSlice('resourceRequests', (prev) => [newRequest, ...prev]);
    notify('Equipment reservation request submitted to College Coordinator.');
  }

  function handleDecideResourceRequest(requestId, nextStatus, decisionNote) {
    const targetReq = viewRequests.find((r) => r.id === requestId);
    updateTargetSlice('resourceRequests', (prev) =>
      prev.map((req) =>
        req.id === requestId
          ? { ...req, status: nextStatus, decisionNote }
          : req
      )
    );

    if (targetReq) {
      const resource = viewResources.find(
        (r) => r.id === targetReq.resourceId
      );
      if (resource) {
        if (nextStatus === 'Approved' && resource.quantity <= 1) {
          updateTargetSlice('resources', (prev) =>
            prev.map((res) =>
              res.id === resource.id ? { ...res, availability: 'In Use' } : res
            )
          );
        } else if (nextStatus === 'Returned') {
          updateTargetSlice('resources', (prev) =>
            prev.map((res) =>
              res.id === resource.id
                ? { ...res, availability: 'Available' }
                : res
            )
          );
        }
      }
    }

    notify(
      `Resource request marked as ${nextStatus}.`,
      nextStatus === 'Rejected' ? 'danger' : 'success'
    );
  }

  // Project Workspace handlers
  function handleToggleMilestone(projectId, milestoneId) {
    updateTargetSlice('projects', (prev) =>
      prev.map((prj) => {
        if (prj.id !== projectId) return prj;
        return {
          ...prj,
          milestones: prj.milestones.map((ms) =>
            ms.id === milestoneId ? { ...ms, completed: !ms.completed } : ms
          ),
        };
      })
    );
  }

  function handleAddMilestone(projectId, milestone) {
    updateTargetSlice('projects', (prev) =>
      prev.map((prj) =>
        prj.id === projectId
          ? { ...prj, milestones: [...prj.milestones, milestone] }
          : prj
      )
    );
    notify(`Added milestone "${milestone.title}".`);
  }

  function handleUpdateProjectStage(projectId, stage) {
    updateTargetSlice('projects', (prev) =>
      prev.map((prj) => (prj.id === projectId ? { ...prj, stage } : prj))
    );
    notify(`Project stage updated to ${stage}.`);
  }

  function handleAddSubmission(projectId, submission) {
    updateTargetSlice('projects', (prev) =>
      prev.map((prj) =>
        prj.id === projectId
          ? { ...prj, submissions: [submission, ...prj.submissions] }
          : prj
      )
    );
    notify(`Logged prototype build "${submission.version}".`);
  }

  function handleAddFeedback(projectId, feedbackItem) {
    updateTargetSlice('projects', (prev) =>
      prev.map((prj) =>
        prj.id === projectId
          ? { ...prj, feedback: [feedbackItem, ...prj.feedback] }
          : prj
      )
    );
    notify('Submitted industry mentor evaluation.');
  }

  const pendingRequestsCount = viewRequests.filter(
    (r) => r.status === 'Pending'
  ).length;

  const navBadges = {
    challenges: viewChallenges.length,
    teams: viewTeams.length,
    resources: viewResources.length,
    requests: pendingRequestsCount,
    workspace: viewProjects.length,
  };

  return (
    <div className="app-shell">
      <HeaderNav
        activeRole={viewRole}
        activeTab={viewTab}
        demoMode={demoMode}
        onTabChange={(nextTab) => {
          if (isDemoRunning) handleExitGuidedDemo();
          setActiveTab(nextTab);
        }}
        onOpenGuidedDemo={handleOpenGuidedDemo}
        onResetDemo={handleResetDemo}
        badges={navBadges}
        sidebarOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
      />

      <div className="workspace-shell">
        <TopUtilityBar
          activeRole={viewRole}
          onRoleChange={handleRoleChange}
          activeTab={viewTab}
          demoMode={demoMode}
          onOpenGuidedDemo={handleOpenGuidedDemo}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />

        {isDemoRunning && (
          <GuidedDemoBar
            currentStepIndex={demoStepIndex}
            stepElapsedMs={stepElapsedMs}
            stepDurationMs={stepDurationMs}
            isPaused={demoPaused}
            isCompleted={demoCompleted}
            liveActionNote={demoLiveNote}
            onTogglePause={() => setDemoPaused((p) => !p)}
            onPrevStep={() => handleSelectDemoStep(demoStepIndex - 1)}
            onNextStep={() => handleSelectDemoStep(demoStepIndex + 1)}
            onSkipToEnd={() =>
              handleSelectDemoStep(GUIDED_DEMO_STEPS.length - 1)
            }
            onRestart={handleStartGuidedDemo}
            onExit={handleExitGuidedDemo}
            onSelectStep={handleSelectDemoStep}
            onChangeDuration={(nextMs) => {
              setStepDurationMs(nextMs);
              setStepElapsedMs(0);
            }}
          />
        )}

        {toast && !isDemoRunning && (
          <div className={`toast-banner tone-${toast.tone}`} role="status">
            <span>{toast.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
            >
              &times;
            </button>
          </div>
        )}

        <main
          className={`main-content ${
            isDemoRunning ? 'demo-stage-animate' : ''
          }`}
          key={isDemoRunning ? currentDemoStep.id : 'normal'}
        >
          {demoMode === 'landing' ? (
            <GuidedDemoLanding
              stepDurationMs={stepDurationMs}
              onChangeDuration={setStepDurationMs}
              onStartDemo={handleStartGuidedDemo}
              onExitToApp={handleExitGuidedDemo}
            />
          ) : (
            <>
              {viewTab === 'dashboard' && (
                <ImpactDashboard
                  activeRole={viewRole}
                  challenges={viewChallenges}
                  teams={viewTeams}
                  applications={viewApplications}
                  resources={viewResources}
                  resourceRequests={viewRequests}
                  projects={viewProjects}
                  onNavigateTab={(tabId) => {
                    if (isDemoRunning) handleExitGuidedDemo();
                    setActiveTab(tabId);
                  }}
                />
              )}

              {viewTab === 'challenges' && (
                <ProblemExchange
                  activeRole={viewRole}
                  onSwitchRole={handleRoleChange}
                  challenges={viewChallenges}
                  teams={viewTeams}
                  applications={viewApplications}
                  demoFocusId={isDemoRunning ? currentDemoStep.focusId : null}
                  onSaveChallenge={handleSaveChallenge}
                  onDeleteChallenge={handleDeleteChallenge}
                  onSubmitApplication={handleSubmitApplication}
                  onUpdateApplicationStatus={handleUpdateApplicationStatus}
                />
              )}

              {viewTab === 'teams' && (
                <StudentTeams
                  activeRole={viewRole}
                  onSwitchRole={handleRoleChange}
                  teams={viewTeams}
                  challenges={viewChallenges}
                  applications={viewApplications}
                  demoFocusId={isDemoRunning ? currentDemoStep.focusId : null}
                  onCreateTeam={handleCreateTeam}
                  onAddSkillToTeam={handleAddSkillToTeam}
                  onRemoveSkillFromTeam={handleRemoveSkillFromTeam}
                  onAddMemberToTeam={handleAddMemberToTeam}
                  onSubmitApplication={handleSubmitApplication}
                />
              )}

              {viewTab === 'resources' && (
                <ResourceMarketplace
                  activeRole={viewRole}
                  onSwitchRole={handleRoleChange}
                  resources={viewResources}
                  teams={viewTeams}
                  challenges={viewChallenges}
                  onSaveResource={handleSaveResource}
                  onUpdateResourceStatus={handleUpdateResourceStatus}
                  onDeleteResource={handleDeleteResource}
                  onCreateRequest={handleCreateResourceRequest}
                />
              )}

              {viewTab === 'matching' && (
                <SmartMatching
                  activeRole={viewRole}
                  onSwitchRole={handleRoleChange}
                  challenges={viewChallenges}
                  teams={viewTeams}
                  resources={viewResources}
                  applications={viewApplications}
                  demoFocusId={isDemoRunning ? currentDemoStep.focusId : null}
                  onSubmitApplication={handleSubmitApplication}
                  onCreateRequest={handleCreateResourceRequest}
                  onNavigateTab={(tabId) => {
                    if (isDemoRunning) handleExitGuidedDemo();
                    setActiveTab(tabId);
                  }}
                />
              )}

              {viewTab === 'requests' && (
                <ResourceRequests
                  activeRole={viewRole}
                  onSwitchRole={handleRoleChange}
                  requests={viewRequests}
                  resources={viewResources}
                  teams={viewTeams}
                  challenges={viewChallenges}
                  demoFocusId={isDemoRunning ? currentDemoStep.focusId : null}
                  onCreateRequest={handleCreateResourceRequest}
                  onDecideRequest={handleDecideResourceRequest}
                />
              )}

              {viewTab === 'workspace' && (
                <ProjectWorkspace
                  activeRole={viewRole}
                  onSwitchRole={handleRoleChange}
                  projects={viewProjects}
                  challenges={viewChallenges}
                  teams={viewTeams}
                  demoFocusId={isDemoRunning ? currentDemoStep.focusId : null}
                  demoHighlightMode={
                    isDemoRunning ? currentDemoStep.id : null
                  }
                  onToggleMilestone={handleToggleMilestone}
                  onAddMilestone={handleAddMilestone}
                  onUpdateStage={handleUpdateProjectStage}
                  onAddSubmission={handleAddSubmission}
                  onAddFeedback={handleAddFeedback}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
