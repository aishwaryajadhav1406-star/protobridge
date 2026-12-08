import { useEffect, useState } from 'react';
import HeaderNav from './components/HeaderNav';
import ImpactDashboard from './components/ImpactDashboard';
import ProblemExchange from './components/ProblemExchange';
import ProjectWorkspace from './components/ProjectWorkspace';
import ResourceMarketplace from './components/ResourceMarketplace';
import ResourceRequests from './components/ResourceRequests';
import SmartMatching from './components/SmartMatching';
import StudentTeams from './components/StudentTeams';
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

  // Sync state changes to localStorage so changes persist across browser refreshes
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

  // Reset all data back to pre-seeded demo defaults
  function handleResetDemo() {
    clearAllProtoBridgeStorage();
    setActiveRole('Industry');
    setChallenges(INITIAL_CHALLENGES);
    setTeams(INITIAL_TEAMS);
    setApplications(INITIAL_APPLICATIONS);
    setResources(INITIAL_RESOURCES);
    setResourceRequests(INITIAL_RESOURCE_REQUESTS);
    setProjects(INITIAL_PROJECTS);
  }

  // Challenge CRUD handlers
  function handleSaveChallenge(challengeItem) {
    setChallenges((prev) => {
      const exists = prev.some((c) => c.id === challengeItem.id);
      if (exists) {
        return prev.map((c) => (c.id === challengeItem.id ? challengeItem : c));
      }
      return [challengeItem, ...prev];
    });
  }

  function handleDeleteChallenge(challengeId) {
    setChallenges((prev) => prev.filter((c) => c.id !== challengeId));
    setApplications((prev) => prev.filter((a) => a.challengeId !== challengeId));
  }

  // Student team handlers
  function handleCreateTeam(newTeam) {
    setTeams((prev) => [newTeam, ...prev]);
  }

  function handleAddSkillToTeam(teamId, skill) {
    setTeams((prev) =>
      prev.map((team) => {
        if (team.id !== teamId) return team;
        const alreadyExists = team.skills.some(
          (s) => s.toLowerCase() === skill.toLowerCase()
        );
        if (alreadyExists) return team;
        return { ...team, skills: [...team.skills, skill] };
      })
    );
  }

  function handleRemoveSkillFromTeam(teamId, skillToRemove) {
    setTeams((prev) =>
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
    setTeams((prev) =>
      prev.map((team) => {
        if (team.id !== teamId) return team;
        if (team.members.includes(memberName)) return team;
        return { ...team, members: [...team.members, memberName] };
      })
    );
  }

  // Application handlers
  function handleSubmitApplication(newApp) {
    setApplications((prev) => {
      const duplicate = prev.some(
        (a) =>
          a.challengeId === newApp.challengeId && a.teamId === newApp.teamId
      );
      if (duplicate) {
        return prev.map((a) =>
          a.challengeId === newApp.challengeId && a.teamId === newApp.teamId
            ? { ...newApp, id: a.id }
            : a
        );
      }
      return [newApp, ...prev];
    });
  }

  function handleUpdateApplicationStatus(applicationId, nextStatus) {
    const targetApp = applications.find((a) => a.id === applicationId);
    if (!targetApp) return;

    setApplications((prev) =>
      prev.map((a) =>
        a.id === applicationId ? { ...a, status: nextStatus } : a
      )
    );

    if (nextStatus === 'Accepted') {
      const targetChallenge = challenges.find(
        (c) => c.id === targetApp.challengeId
      );

      // Move Open challenge to In Progress
      if (targetChallenge && targetChallenge.status === 'Open') {
        setChallenges((prev) =>
          prev.map((c) =>
            c.id === targetChallenge.id ? { ...c, status: 'In Progress' } : c
          )
        );
      }

      // Create a Project Workspace if one doesn't already exist for this pair
      setProjects((prev) => {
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
    }
  }

  // Resource Marketplace handlers
  function handleSaveResource(newResource) {
    setResources((prev) => [newResource, ...prev]);
  }

  function handleUpdateResourceStatus(resourceId, nextAvailability) {
    setResources((prev) =>
      prev.map((res) =>
        res.id === resourceId ? { ...res, availability: nextAvailability } : res
      )
    );
  }

  function handleDeleteResource(resourceId) {
    setResources((prev) => prev.filter((res) => res.id !== resourceId));
  }

  // Resource Request handlers
  function handleCreateResourceRequest(newRequest) {
    setResourceRequests((prev) => [newRequest, ...prev]);
  }

  function handleDecideResourceRequest(requestId, nextStatus, decisionNote) {
    const targetReq = resourceRequests.find((r) => r.id === requestId);
    setResourceRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? { ...req, status: nextStatus, decisionNote }
          : req
      )
    );

    if (!targetReq) return;
    const resource = resources.find((r) => r.id === targetReq.resourceId);
    if (!resource) return;

    if (nextStatus === 'Approved' && resource.quantity <= 1) {
      handleUpdateResourceStatus(resource.id, 'In Use');
    } else if (nextStatus === 'Returned') {
      handleUpdateResourceStatus(resource.id, 'Available');
    }
  }

  // Project Workspace handlers
  function handleToggleMilestone(projectId, milestoneId) {
    setProjects((prev) =>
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
    setProjects((prev) =>
      prev.map((prj) =>
        prj.id === projectId
          ? { ...prj, milestones: [...prj.milestones, milestone] }
          : prj
      )
    );
  }

  function handleUpdateProjectStage(projectId, stage) {
    setProjects((prev) =>
      prev.map((prj) => (prj.id === projectId ? { ...prj, stage } : prj))
    );
  }

  function handleAddSubmission(projectId, submission) {
    setProjects((prev) =>
      prev.map((prj) =>
        prj.id === projectId
          ? { ...prj, submissions: [submission, ...prj.submissions] }
          : prj
      )
    );
  }

  function handleAddFeedback(projectId, feedbackItem) {
    setProjects((prev) =>
      prev.map((prj) =>
        prj.id === projectId
          ? { ...prj, feedback: [feedbackItem, ...prj.feedback] }
          : prj
      )
    );
  }

  const pendingRequestsCount = resourceRequests.filter(
    (r) => r.status === 'Pending'
  ).length;

  const navBadges = {
    challenges: challenges.length,
    teams: teams.length,
    resources: resources.length,
    requests: pendingRequestsCount,
    workspace: projects.length,
  };

  return (
    <div className="app-layout">
      <HeaderNav
        activeRole={activeRole}
        onRoleChange={setActiveRole}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onResetDemo={handleResetDemo}
        badges={navBadges}
      />

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <ImpactDashboard
            activeRole={activeRole}
            challenges={challenges}
            teams={teams}
            applications={applications}
            resources={resources}
            resourceRequests={resourceRequests}
            projects={projects}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'challenges' && (
          <ProblemExchange
            activeRole={activeRole}
            onSwitchRole={setActiveRole}
            challenges={challenges}
            teams={teams}
            applications={applications}
            onSaveChallenge={handleSaveChallenge}
            onDeleteChallenge={handleDeleteChallenge}
            onSubmitApplication={handleSubmitApplication}
            onUpdateApplicationStatus={handleUpdateApplicationStatus}
          />
        )}

        {activeTab === 'teams' && (
          <StudentTeams
            activeRole={activeRole}
            onSwitchRole={setActiveRole}
            teams={teams}
            challenges={challenges}
            applications={applications}
            onCreateTeam={handleCreateTeam}
            onAddSkillToTeam={handleAddSkillToTeam}
            onRemoveSkillFromTeam={handleRemoveSkillFromTeam}
            onAddMemberToTeam={handleAddMemberToTeam}
            onSubmitApplication={handleSubmitApplication}
          />
        )}

        {activeTab === 'resources' && (
          <ResourceMarketplace
            activeRole={activeRole}
            onSwitchRole={setActiveRole}
            resources={resources}
            teams={teams}
            challenges={challenges}
            onSaveResource={handleSaveResource}
            onUpdateResourceStatus={handleUpdateResourceStatus}
            onDeleteResource={handleDeleteResource}
            onCreateRequest={handleCreateResourceRequest}
          />
        )}

        {activeTab === 'matching' && (
          <SmartMatching
            activeRole={activeRole}
            challenges={challenges}
            teams={teams}
            resources={resources}
            applications={applications}
            onSubmitApplication={handleSubmitApplication}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'requests' && (
          <ResourceRequests
            activeRole={activeRole}
            onSwitchRole={setActiveRole}
            requests={resourceRequests}
            resources={resources}
            teams={teams}
            challenges={challenges}
            onCreateRequest={handleCreateResourceRequest}
            onDecideRequest={handleDecideResourceRequest}
          />
        )}

        {activeTab === 'workspace' && (
          <ProjectWorkspace
            activeRole={activeRole}
            onSwitchRole={setActiveRole}
            projects={projects}
            challenges={challenges}
            teams={teams}
            onToggleMilestone={handleToggleMilestone}
            onAddMilestone={handleAddMilestone}
            onUpdateStage={handleUpdateProjectStage}
            onAddSubmission={handleAddSubmission}
            onAddFeedback={handleAddFeedback}
          />
        )}
      </main>
    </div>
  );
}
