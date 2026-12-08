import {
  INITIAL_APPLICATIONS,
  INITIAL_CHALLENGES,
  INITIAL_PROJECTS,
  INITIAL_RESOURCE_REQUESTS,
  INITIAL_RESOURCES,
  INITIAL_TEAMS,
} from './seedData';

export const GUIDED_DEMO_STEPS = [
  {
    id: 'step-1',
    number: 1,
    title: 'Industry Challenge',
    shortLabel: 'Challenge',
    targetTab: 'challenges',
    targetRole: 'Industry',
    focusId: 'chl-1',
    actionStatus: 'Showing Kinetix Manufacturing challenge in Problem Exchange',
    explanation:
      'Industry partners publish real engineering problems. Here, Kinetix Manufacturing posted "Smart Factory Predictive Maintenance Sensor Node" with required skills and lab equipment.',
  },
  {
    id: 'step-2',
    number: 2,
    title: 'Student Team Application',
    shortLabel: 'Team Apply',
    targetTab: 'teams',
    targetRole: 'Student',
    focusId: 'team-1',
    actionStatus: 'Inspecting MechaPulse Lab profile & challenge application',
    explanation:
      'Student teams register verified technical skills and apply to open challenges. MechaPulse Lab brings Embedded C, IoT, ESP32, MQTT, and PCB Design skills.',
  },
  {
    id: 'step-3',
    number: 3,
    title: 'Smart Matching',
    shortLabel: 'Matching',
    targetTab: 'matching',
    targetRole: 'Student',
    focusId: 'chl-1__team-1',
    actionStatus: 'Running deterministic 70:30 calculateMatchScore() engine',
    explanation:
      'ProtoBridge scores every challenge–team pair using real skill overlap (70%) and available equipment readiness (30%), explaining matched skills, gaps, and hardware fit.',
  },
  {
    id: 'step-4',
    number: 4,
    title: 'College Resource Access',
    shortLabel: 'Resources',
    targetTab: 'requests',
    targetRole: 'College',
    focusId: 'req-2',
    actionStatus: 'Reviewing & approving MechaPulse Lab Prusa MK4 3D Printer request',
    explanation:
      'Students request campus or industry equipment needed for prototyping. College Coordinators review booking windows and approve access directly in the ledger.',
  },
  {
    id: 'step-5',
    number: 5,
    title: 'Project Workspace',
    shortLabel: 'Workspace',
    targetTab: 'workspace',
    targetRole: 'Student',
    focusId: 'prj-1',
    actionStatus: 'Updating milestone progress & inspecting prototype build log',
    explanation:
      'Once accepted, teams collaborate in a structured Project Workspace tracking stage progression, milestone deliverables, completion percentage, and prototype build logs.',
  },
  {
    id: 'step-6',
    number: 6,
    title: 'Industry Evaluation',
    shortLabel: 'Evaluation',
    targetTab: 'workspace',
    targetRole: 'Industry',
    focusId: 'prj-1',
    actionStatus: 'Submitting industry mentor review on v0.2 Alpha Telemetry',
    explanation:
      'Industry engineers inspect logged prototype builds and submit structured ratings and technical feedback to guide the student team toward deployment.',
  },
  {
    id: 'step-7',
    number: 7,
    title: 'Impact Dashboard',
    shortLabel: 'Impact',
    targetTab: 'dashboard',
    targetRole: 'College',
    focusId: null,
    actionStatus: 'Aggregating live ecosystem metrics across the platform',
    explanation:
      'ProtoBridge calculates measurable campus–industry impact in real time: active challenges, participating teams, hardware utilization, successful matches, and project velocity.',
  },
];

// Deep-clone seed records so Guided Demo runs in complete isolation from localStorage.
export function createGuidedDemoSnapshot() {
  return {
    challenges: INITIAL_CHALLENGES.map((c) => ({
      ...c,
      requiredSkills: [...c.requiredSkills],
      requiredEquipment: [...c.requiredEquipment],
    })),
    teams: INITIAL_TEAMS.map((t) => ({
      ...t,
      members: [...t.members],
      skills: [...t.skills],
    })),
    applications: INITIAL_APPLICATIONS.map((a) => ({ ...a })),
    resources: INITIAL_RESOURCES.map((r) => ({ ...r })),
    resourceRequests: INITIAL_RESOURCE_REQUESTS.map((r) => ({ ...r })),
    projects: INITIAL_PROJECTS.map((p) => ({
      ...p,
      milestones: p.milestones.map((m) => ({ ...m })),
      submissions: p.submissions.map((s) => ({ ...s })),
      feedback: p.feedback.map((f) => ({ ...f })),
    })),
  };
}

