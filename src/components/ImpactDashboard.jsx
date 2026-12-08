import { calculateMatchScore } from '../utils/matching';

export default function ImpactDashboard({
  activeRole,
  challenges,
  teams,
  applications,
  resources,
  resourceRequests,
  projects,
  onNavigateTab,
}) {
  // Real-time computed metrics from application state
  const openChallenges = challenges.filter((c) => c.status === 'Open').length;
  const inProgressChallenges = challenges.filter(
    (c) => c.status === 'In Progress'
  ).length;
  const completedChallenges = challenges.filter(
    (c) => c.status === 'Completed'
  ).length;

  const totalMembers = teams.reduce(
    (sum, team) => sum + (team.members ? team.members.length : 0),
    0
  );

  const availableEquipment = resources.filter(
    (r) => r.availability === 'Available'
  ).length;
  const collegeEquipment = resources.filter(
    (r) => r.ownerType === 'College'
  ).length;
  const industryEquipment = resources.filter(
    (r) => r.ownerType === 'Industry'
  ).length;

  const pendingRequests = resourceRequests.filter(
    (r) => r.status === 'Pending'
  ).length;
  const approvedOrReturnedRequests = resourceRequests.filter(
    (r) => r.status === 'Approved' || r.status === 'Returned'
  ).length;

  const acceptedApplications = applications.filter(
    (a) => a.status === 'Accepted'
  ).length;

  const allMilestones = projects.flatMap((p) => p.milestones || []);
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const milestoneCompletionPct =
    allMilestones.length > 0
      ? Math.round((completedMilestones / allMilestones.length) * 100)
      : 0;

  const totalSubmissions = projects.reduce(
    (sum, p) => sum + (p.submissions ? p.submissions.length : 0),
    0
  );
  const allFeedback = projects.flatMap((p) => p.feedback || []);
  const avgRating =
    allFeedback.length > 0
      ? (
          allFeedback.reduce((sum, f) => sum + Number(f.rating || 0), 0) /
          allFeedback.length
        ).toFixed(1)
      : '—';

  // Find top-scoring Open challenge match
  const openChallengeList = challenges.filter((c) => c.status === 'Open');
  let topMatch = null;
  openChallengeList.forEach((challenge) => {
    teams.forEach((team) => {
      const scoreData = calculateMatchScore(challenge, team, resources);
      if (!topMatch || scoreData.totalScore > topMatch.scoreData.totalScore) {
        topMatch = { challenge, team, scoreData };
      }
    });
  });

  return (
    <section className="module-section">
      <div className="section-header">
        <div>
          <h2>Impact Dashboard</h2>
          <p className="section-subtitle">
            Live collaboration metrics calculated directly from ProtoBridge challenges, teams, resources, and workspaces.
          </p>
        </div>
      </div>

      {/* Role-Aware Quick Actions */}
      <div className="card role-banner-card">
        <div>
          <h3>Welcome, {activeRole} View</h3>
          <p className="muted-text">
            {activeRole === 'Industry' &&
              'Post new technical challenges, review pending student applications, or evaluate prototype submissions.'}
            {activeRole === 'Student' &&
              'Explore high-match challenges, manage your team skills, reserve lab equipment, and log project milestones.'}
            {activeRole === 'College' &&
              'Manage campus lab equipment inventory, approve or reject student resource bookings, and track outcomes.'}
          </p>
        </div>
        <div className="quick-action-buttons">
          {activeRole === 'Industry' && (
            <>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onNavigateTab('challenges')}
              >
                Manage Challenges
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onNavigateTab('workspace')}
              >
                Review Prototypes
              </button>
            </>
          )}
          {activeRole === 'Student' && (
            <>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onNavigateTab('matching')}
              >
                View Smart Matches
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onNavigateTab('requests')}
              >
                Request Equipment
              </button>
            </>
          )}
          {activeRole === 'College' && (
            <>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onNavigateTab('requests')}
              >
                Review Requests ({pendingRequests} Pending)
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onNavigateTab('resources')}
              >
                Manage Equipment
              </button>
            </>
          )}
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="kpi-grid">
        <div className="card kpi-card">
          <span className="kpi-label">Industry Challenges</span>
          <strong className="kpi-value">{challenges.length}</strong>
          <span className="kpi-detail">
            {openChallenges} Open &bull; {inProgressChallenges} Active &bull;{' '}
            {completedChallenges} Done
          </span>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Student Teams</span>
          <strong className="kpi-value">{teams.length}</strong>
          <span className="kpi-detail">
            {totalMembers} participating students &bull; {acceptedApplications}{' '}
            accepted
          </span>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Shared Equipment</span>
          <strong className="kpi-value">{resources.length}</strong>
          <span className="kpi-detail">
            {availableEquipment} available now ({collegeEquipment} College /{' '}
            {industryEquipment} Industry)
          </span>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Resource Requests</span>
          <strong className="kpi-value">{resourceRequests.length}</strong>
          <span className="kpi-detail">
            {approvedOrReturnedRequests} approved/returned &bull;{' '}
            {pendingRequests} pending
          </span>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Milestone Completion</span>
          <strong className="kpi-value">{milestoneCompletionPct}%</strong>
          <span className="kpi-detail">
            {completedMilestones} of {allMilestones.length} milestones across{' '}
            {projects.length} projects
          </span>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Prototypes &amp; Feedback</span>
          <strong className="kpi-value">{totalSubmissions}</strong>
          <span className="kpi-detail">
            {allFeedback.length} industry reviews &bull; Avg rating: {avgRating}
            /5
          </span>
        </div>
      </div>

      <div className="dashboard-two-col">
        {/* Project Milestone Progress Breakdown */}
        <div className="card">
          <h3>Active Project Progress</h3>
          {projects.length === 0 ? (
            <p className="muted-text">No active project workspaces yet.</p>
          ) : (
            <div className="stack-list">
              {projects.map((project) => {
                const total = project.milestones.length;
                const done = project.milestones.filter((m) => m.completed).length;
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                const team = teams.find((t) => t.id === project.teamId);

                return (
                  <div key={project.id} className="metric-bar-block">
                    <div className="metric-bar-header">
                      <strong>{project.title}</strong>
                      <span>
                        {team ? team.name : 'Team'} &bull; {pct}%
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill score-high"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Smart Match Spotlight */}
        <div className="card">
          <h3>Top Open Challenge Match</h3>
          {!topMatch ? (
            <p className="muted-text">
              Add an open challenge and a student team to compute recommendations.
            </p>
          ) : (
            <div className="spotlight-box">
              <div className="match-header">
                <div>
                  <span className="match-kicker">
                    {topMatch.challenge.company}
                  </span>
                  <h4>{topMatch.challenge.title}</h4>
                  <p className="card-org">
                    Best-Fit Team: <strong>{topMatch.team.name}</strong>
                  </p>
                </div>
                <div className="score-badge score-high">
                  <span className="score-number">
                    {topMatch.scoreData.totalScore}%
                  </span>
                  <span className="score-label">Fit</span>
                </div>
              </div>

              <div className="tag-group">
                {topMatch.scoreData.matchedSkills.map((sk) => (
                  <span key={sk} className="tag tag-matched">
                    &#10003; {sk}
                  </span>
                ))}
              </div>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => onNavigateTab('matching')}
              >
                Open Smart Matching &rarr;
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
