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
  // Real-time computed metrics from stored state
  const openChallenges = challenges.filter((c) => c.status === 'Open').length;
  const inProgressChallenges = challenges.filter(
    (c) => c.status === 'In Progress'
  ).length;
  const completedChallenges = challenges.filter(
    (c) => c.status === 'Completed'
  ).length;
  const totalChallenges = challenges.length || 1;

  const totalMembers = teams.reduce(
    (sum, team) => sum + (team.members ? team.members.length : 0),
    0
  );

  const availableEquipment = resources.filter(
    (r) => r.availability === 'Available'
  ).length;
  const pendingRequests = resourceRequests.filter(
    (r) => r.status === 'Pending'
  ).length;
  const pendingApps = applications.filter((a) => a.status === 'Pending');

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

  // Domain distribution counts for analytics chart
  const domainMap = {};
  challenges.forEach((chl) => {
    domainMap[chl.domain] = (domainMap[chl.domain] || 0) + 1;
  });
  const domainEntries = Object.entries(domainMap).sort((a, b) => b[1] - a[1]);
  const maxDomainCount = Math.max(1, ...domainEntries.map(([, c]) => c));

  // Top-scoring Open challenge match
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

  // Build Role-Aware Priority Queue rows
  const priorityRows = [];
  if (activeRole === 'Industry') {
    pendingApps.forEach((app) => {
      const chl = challenges.find((c) => c.id === app.challengeId);
      const team = teams.find((t) => t.id === app.teamId);
      priorityRows.push({
        id: app.id,
        item: chl ? chl.title : 'Challenge Application',
        detail: `Team ${team ? team.name : 'Unknown'} awaiting review`,
        status: 'Pending',
        actionLabel: 'Review in Exchange',
        tab: 'challenges',
      });
    });
    projects.forEach((prj) => {
      priorityRows.push({
        id: prj.id,
        item: prj.title,
        detail: `${prj.submissions.length} build(s) logged • Stage: ${prj.stage}`,
        status: prj.stage,
        actionLabel: 'Open Workspace',
        tab: 'workspace',
      });
    });
  } else if (activeRole === 'Student') {
    if (topMatch) {
      priorityRows.push({
        id: 'top-match',
        item: topMatch.challenge.title,
        detail: `Top match for ${topMatch.team.name} (${topMatch.scoreData.totalScore}% fit)`,
        status: 'Open',
        actionLabel: 'Inspect Match',
        tab: 'matching',
      });
    }
    projects.forEach((prj) => {
      const openMs = prj.milestones.filter((m) => !m.completed).length;
      priorityRows.push({
        id: prj.id,
        item: prj.title,
        detail: `${openMs} milestone(s) remaining • Stage: ${prj.stage}`,
        status: prj.stage,
        actionLabel: 'Update Progress',
        tab: 'workspace',
      });
    });
  } else {
    resourceRequests
      .filter((r) => r.status === 'Pending' || r.status === 'Approved')
      .forEach((req) => {
        const res = resources.find((r) => r.id === req.resourceId);
        const team = teams.find((t) => t.id === req.teamId);
        priorityRows.push({
          id: req.id,
          item: res ? res.name : 'Equipment Booking',
          detail: `${team ? team.name : 'Team'} • ${req.neededFrom} to ${req.neededUntil}`,
          status: req.status,
          actionLabel: 'Manage Request',
          tab: 'requests',
        });
      });
  }

  return (
    <section className="module-section">
      <div className="page-header">
        <div>
          <h2 className="page-title">Overview &amp; Impact Analytics</h2>
          <p className="page-subtitle">
            Live operational telemetry across industry challenges, student teams, shared equipment, and prototype builds.
          </p>
        </div>

        <div className="page-actions">
          {activeRole === 'Industry' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigateTab('challenges')}
            >
              Manage Challenges
            </button>
          )}
          {activeRole === 'Student' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigateTab('matching')}
            >
              Explore Smart Matches
            </button>
          )}
          {activeRole === 'College' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigateTab('requests')}
            >
              Review Equipment Queue ({pendingRequests})
            </button>
          )}
        </div>
      </div>

      {/* Unified 4-Metric KPI Strip */}
      <div className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-label">Industry Challenges</span>
          <span className="kpi-number">{challenges.length}</span>
          <span className="kpi-meta tabular">
            {openChallenges} Open &bull; {inProgressChallenges} Active &bull;{' '}
            {completedChallenges} Done
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Campus Participation</span>
          <span className="kpi-number">{teams.length} Teams</span>
          <span className="kpi-meta tabular">
            {totalMembers} innovators &bull; {applications.length} applications
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Equipment Readiness</span>
          <span className="kpi-number">
            {availableEquipment}/{resources.length}
          </span>
          <span className="kpi-meta tabular">
            Ready to book &bull; {pendingRequests} pending approvals
          </span>
        </div>

        <div className="kpi-cell">
          <span className="kpi-label">Prototype Velocity</span>
          <span className="kpi-number">{milestoneCompletionPct}%</span>
          <span className="kpi-meta tabular">
            {totalSubmissions} builds logged &bull; Avg mentor rating {avgRating}/5
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="analytics-grid">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Challenge Pipeline &amp; Domain Mix</h3>
            <span className="muted-text tabular">
              {challenges.length} total challenges
            </span>
          </div>
          <div className="panel-body">
            <div className="chart-bar-row">
              <div className="chart-bar-labels">
                <strong>Pipeline Stage Distribution</strong>
                <span className="muted-text tabular">
                  Open / In Progress / Completed
                </span>
              </div>
              <div className="chart-track" aria-label="Challenge status distribution">
                <div
                  className="chart-fill-forest"
                  style={{
                    width: `${(openChallenges / totalChallenges) * 100}%`,
                  }}
                />
                <div
                  className="chart-fill-amber"
                  style={{
                    width: `${(inProgressChallenges / totalChallenges) * 100}%`,
                  }}
                />
                <div
                  className="chart-fill-teal"
                  style={{
                    width: `${(completedChallenges / totalChallenges) * 100}%`,
                  }}
                />
              </div>
              <div className="chart-legend">
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  />
                  Open ({openChallenges})
                </span>
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ backgroundColor: 'var(--accent-amber)' }}
                  />
                  In Progress ({inProgressChallenges})
                </span>
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ backgroundColor: 'var(--brand-secondary)' }}
                  />
                  Completed ({completedChallenges})
                </span>
              </div>
            </div>

            <div className="chart-list" style={{ marginTop: '20px' }}>
              {domainEntries.map(([domain, count]) => (
                <div key={domain} className="chart-bar-row">
                  <div className="chart-bar-labels">
                    <span>{domain}</span>
                    <span className="mono-num">{count}</span>
                  </div>
                  <div className="chart-track">
                    <div
                      className="chart-fill-teal"
                      style={{ width: `${(count / maxDomainCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Active Prototype Completion</h3>
            <span className="muted-text tabular">
              {completedMilestones}/{allMilestones.length} milestones
            </span>
          </div>
          <div className="panel-body">
            {projects.length === 0 ? (
              <div className="empty-state">
                <p>No active collaboration workspaces yet.</p>
              </div>
            ) : (
              <div className="chart-list">
                {projects.map((project) => {
                  const total = project.milestones.length;
                  const done = project.milestones.filter((m) => m.completed).length;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                  const team = teams.find((t) => t.id === project.teamId);

                  return (
                    <div key={project.id} className="chart-bar-row">
                      <div className="chart-bar-labels">
                        <span>
                          <strong>{project.title}</strong>
                          <span className="cell-secondary">
                            {team ? team.name : 'Student Team'} &bull; Stage:{' '}
                            {project.stage}
                          </span>
                        </span>
                        <span className="mono-num">{pct}%</span>
                      </div>
                      <div className="chart-track">
                        <div
                          className="chart-fill-forest"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {topMatch && (
              <div className="inset-box" style={{ marginTop: '18px' }}>
                <div className="roster-item-top">
                  <span className="kpi-label">Top Open Challenge Match</span>
                  <span className="score-readout high">
                    {topMatch.scoreData.totalScore}% Fit
                  </span>
                </div>
                <div style={{ marginTop: '4px', fontWeight: 600 }}>
                  {topMatch.challenge.title} &harr; {topMatch.team.name}
                </div>
                <div style={{ marginTop: '8px' }}>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => onNavigateTab('matching')}
                  >
                    Open Smart Matching Matrix &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Role-Aware Action Queue Table */}
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">
            Priority Queue ({activeRole} Perspective)
          </h3>
          <span className="muted-text">
            Immediate workflows requiring attention in your active role
          </span>
        </div>

        {priorityRows.length === 0 ? (
          <div className="empty-state">
            <p>All caught up—no pending items in your queue.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Context</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {priorityRows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <span className="cell-primary">{row.item}</span>
                    </td>
                    <td>{row.detail}</td>
                    <td>
                      <span
                        className={`status-label status-${row.status
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onNavigateTab(row.tab)}
                      >
                        {row.actionLabel}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
