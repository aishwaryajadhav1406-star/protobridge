import { useState } from 'react';
import { calculateMatchScore } from '../utils/matching';
import { generateId, todayDateString } from '../utils/storage';

function getScoreTier(score) {
  if (score >= 75) return 'high';
  if (score >= 50) return 'medium';
  return 'low';
}

function getTierLabel(score) {
  if (score >= 75) return 'Strong Match';
  if (score >= 50) return 'Moderate Fit';
  return 'Partial Fit';
}

// Inspect why an equipment keyword is unavailable in the marketplace (In Use, Maintenance, or Not Listed)
function findUnavailableEquipmentStatus(keyword, resources) {
  const normalized = String(keyword || '').trim().toLowerCase();
  if (!normalized) return 'Not Listed';

  const nonAvailableMatch = (resources || []).find((res) => {
    if (res.availability === 'Available') return false;
    const haystack = `${res.name} ${res.category} ${res.specifications}`.toLowerCase();
    return haystack.includes(normalized);
  });

  return nonAvailableMatch ? nonAvailableMatch.availability : 'Not Listed';
}

// Deterministic explanation derived strictly from actual skill and equipment overlap
function buildRecommendationReason(challenge, team, scoreData) {
  const reqSkillsCount = (challenge.requiredSkills || []).length;
  const matchedSkillsCount = scoreData.matchedSkills.length;
  const reqEquipCount = (challenge.requiredEquipment || []).length;
  const matchedEquipCount = scoreData.matchedEquipment.length;

  const parts = [];

  if (reqSkillsCount > 0) {
    if (matchedSkillsCount === reqSkillsCount) {
      parts.push(
        `${team.name} covers all ${reqSkillsCount} required skills (${scoreData.matchedSkills.join(', ')})`
      );
    } else if (matchedSkillsCount > 0) {
      parts.push(
        `${team.name} covers ${matchedSkillsCount} of ${reqSkillsCount} required skills (${scoreData.matchedSkills.join(', ')})`
      );
    } else {
      parts.push(
        `${team.name} currently has 0 overlapping skills with the ${reqSkillsCount} required skills`
      );
    }
  } else {
    parts.push(`${team.name} meets baseline challenge requirements`);
  }

  if (reqEquipCount > 0) {
    if (matchedEquipCount === reqEquipCount) {
      parts.push(
        `and all ${reqEquipCount} required equipment categories are available for booking.`
      );
    } else if (matchedEquipCount > 0) {
      parts.push(
        `with ${matchedEquipCount} of ${reqEquipCount} required equipment items ready (missing: ${scoreData.missingEquipment.join(', ')}).`
      );
    } else {
      parts.push(
        `though none of the ${reqEquipCount} required equipment items are currently available (${scoreData.missingEquipment.join(', ')}).`
      );
    }
  } else {
    parts.push('and no specialized lab hardware is required.');
  }

  return parts.join(' ');
}

export default function SmartMatching({
  activeRole,
  onSwitchRole,
  challenges,
  teams,
  resources,
  applications,
  demoFocusId,
  onSubmitApplication,
  onCreateRequest,
  onNavigateTab,
}) {
  const [selectedChallengeId, setSelectedChallengeId] = useState('all');
  const [minScore, setMinScore] = useState(0);
  const [selectedMatchKey, setSelectedMatchKey] = useState(null);

  // Action drawers for the inspected match
  const [activeActionDrawer, setActiveActionDrawer] = useState(null); // 'team' | 'apply' | 'equipment' | null
  const [quickProposal, setQuickProposal] = useState('');

  // Inline missing equipment request form state
  const [reqResourceId, setReqResourceId] = useState(resources[0]?.id || '');
  const [reqFrom, setReqFrom] = useState(todayDateString());
  const [reqUntil, setReqUntil] = useState('2026-04-30');
  const [reqPurpose, setReqPurpose] = useState('');

  const targetChallenges =
    selectedChallengeId === 'all'
      ? challenges
      : challenges.filter((c) => c.id === selectedChallengeId);

  // Build per-challenge ranked team recommendations using the exact 70:30 calculateMatchScore function
  const challengeGroups = targetChallenges.map((challenge) => {
    const rankedTeams = teams
      .map((team) => {
        const scoreData = calculateMatchScore(challenge, team, resources);
        const existingApp = applications.find(
          (app) => app.challengeId === challenge.id && app.teamId === team.id
        );
        return {
          key: `${challenge.id}__${team.id}`,
          challenge,
          team,
          scoreData,
          existingApp,
        };
      })
      .filter((entry) => entry.scoreData.totalScore >= minScore)
      .sort((a, b) => b.scoreData.totalScore - a.scoreData.totalScore);

    return {
      challenge,
      rankedTeams,
    };
  });

  const allQualifyingMatches = challengeGroups.flatMap((g) => g.rankedTeams);
  const activeMatch =
    (demoFocusId &&
      allQualifyingMatches.find((item) => item.key === demoFocusId)) ||
    allQualifyingMatches.find((item) => item.key === selectedMatchKey) ||
    allQualifyingMatches[0] ||
    null;

  function selectMatch(matchItem) {
    setSelectedMatchKey(matchItem.key);
    setActiveActionDrawer(null);
  }

  function handleOpenApply(matchItem) {
    if (activeActionDrawer === 'apply') {
      setActiveActionDrawer(null);
      return;
    }
    setQuickProposal(
      `Our team (${matchItem.team.name}) brings ${
        matchItem.scoreData.matchedSkills.length > 0
          ? matchItem.scoreData.matchedSkills.join(', ')
          : 'interdisciplinary engineering skills'
      } (${matchItem.scoreData.totalScore}% compatibility) for ${matchItem.challenge.title}.`
    );
    setActiveActionDrawer('apply');
  }

  function handleApplySubmit(e, matchItem) {
    e.preventDefault();
    if (!quickProposal.trim()) return;
    onSubmitApplication({
      id: generateId('app'),
      challengeId: matchItem.challenge.id,
      teamId: matchItem.team.id,
      proposal: quickProposal.trim(),
      status: 'Pending',
      submittedAt: todayDateString(),
    });
    setActiveActionDrawer(null);
    setQuickProposal('');
  }

  function handleOpenEquipmentRequest(matchItem) {
    if (activeActionDrawer === 'equipment') {
      setActiveActionDrawer(null);
      return;
    }
    const missingKeywords = matchItem.scoreData.missingEquipment;
    const suggestedResource =
      resources.find((r) =>
        missingKeywords.some((kw) =>
          `${r.name} ${r.category} ${r.specifications}`
            .toLowerCase()
            .includes(kw.toLowerCase())
        )
      ) || resources[0];

    setReqResourceId(suggestedResource?.id || '');
    setReqFrom(todayDateString());
    setReqUntil('2026-04-30');
    setReqPurpose(
      missingKeywords.length > 0
        ? `Needed to cover missing equipment (${missingKeywords.join(', ')}) for "${matchItem.challenge.title}".`
        : `Supporting prototype validation for "${matchItem.challenge.title}".`
    );
    setActiveActionDrawer('equipment');
  }

  function handleEquipmentRequestSubmit(e, matchItem) {
    e.preventDefault();
    if (!reqResourceId || !reqPurpose.trim() || !onCreateRequest) return;
    onCreateRequest({
      id: generateId('req'),
      resourceId: reqResourceId,
      teamId: matchItem.team.id,
      challengeId: matchItem.challenge.id,
      purpose: reqPurpose.trim(),
      neededFrom: reqFrom || todayDateString(),
      neededUntil: reqUntil || '2026-04-30',
      status: 'Pending',
      decisionNote: '',
      requestedAt: todayDateString(),
    });
    setActiveActionDrawer(null);
    setReqPurpose('');
  }

  return (
    <section className="module-section">
      <div className="page-header">
        <div>
          <h2 className="page-title">Smart Matching Engine</h2>
          <p className="page-subtitle">
            Deterministic compatibility scoring pairs industry problems with student skillsets and available lab hardware.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigateTab('resources')}
          >
            Resource Marketplace
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigateTab('teams')}
          >
            Student Teams
          </button>
        </div>
      </div>

      {/* Scoring Formula Strip */}
      <div className="formula-strip">
        <div className="row-actions">
          <strong>Scoring Formula:</strong>
          <span className="formula-pill">
            Overall Match (100%) = Skill Compatibility (70%) + Equipment Compatibility (30%)
          </span>
        </div>
        <div className="chart-legend" style={{ marginTop: 0 }}>
          <span className="legend-item">
            <span
              className="legend-swatch"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            />
            Skill Weight (70 pts)
          </span>
          <span className="legend-item">
            <span
              className="legend-swatch"
              style={{ backgroundColor: 'var(--brand-secondary)' }}
            />
            Equipment Weight (30 pts)
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="panel filter-toolbar">
        <label className="row-actions">
          <span className="kpi-label">Challenge Scope:</span>
          <select
            value={selectedChallengeId}
            onChange={(e) => {
              setSelectedChallengeId(e.target.value);
              setActiveActionDrawer(null);
            }}
          >
            <option value="all">All Challenges ({challenges.length})</option>
            {challenges.map((chl) => (
              <option key={chl.id} value={chl.id}>
                {chl.title}
              </option>
            ))}
          </select>
        </label>

        <label className="row-actions">
          <span className="kpi-label">Minimum Match:</span>
          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
          >
            <option value={0}>All Matches (0%+)</option>
            <option value={50}>Moderate &amp; Strong (50%+)</option>
            <option value={75}>Strong Matches Only (75%+)</option>
          </select>
        </label>

        <span className="muted-text tabular" style={{ marginLeft: 'auto' }}>
          {allQualifyingMatches.length} qualifying team match(es)
        </span>
      </div>

      {challenges.length === 0 || teams.length === 0 ? (
        <div className="panel empty-state">
          <p>
            Smart Matching requires at least one Industry Challenge and one Student Team.
          </p>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigateTab('challenges')}
            >
              Go to Problem Exchange
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigateTab('teams')}
            >
              Go to Student Teams
            </button>
          </div>
        </div>
      ) : allQualifyingMatches.length === 0 ? (
        <div className="panel empty-state">
          <p>
            No suitable student team matches meet the {minScore}% threshold for the selected challenge scope.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSelectedChallengeId('all');
              setMinScore(0);
            }}
          >
            Reset Matching Filters
          </button>
        </div>
      ) : (
        <>
          {/* Prominent Compatibility Overview for Selected Match */}
          {activeMatch && (() => {
            const { challenge, team, scoreData, existingApp } = activeMatch;
            const tier = getScoreTier(scoreData.totalScore);
            const tierLabel = getTierLabel(scoreData.totalScore);
            const skillPct = Math.round((scoreData.skillScore / 70) * 100);
            const equipPct = Math.round((scoreData.equipmentScore / 30) * 100);
            const reasonText = buildRecommendationReason(
              challenge,
              team,
              scoreData
            );

            return (
              <div
                className={`panel match-overview-panel ${
                  demoFocusId === activeMatch.key ? 'demo-focus-panel' : ''
                }`}
              >
                <div className="match-overview-header">
                  <div>
                    <span className="kpi-label">
                      Compatibility Overview &bull; {challenge.company} ({challenge.domain})
                    </span>
                    <h3 className="match-overview-title">
                      {challenge.title} &harr; {team.name}
                    </h3>
                    <p className="muted-text">
                      Team Lead: <strong>{team.leadName}</strong> &bull; {team.college} &bull;{' '}
                      {team.members.length} members
                    </p>
                  </div>

                  <div className={`match-score-hero ${tier}`}>
                    <span className="match-score-hero-num">
                      {scoreData.totalScore}%
                    </span>
                    <span className="match-score-hero-label">
                      Overall Match &bull; {tierLabel}
                    </span>
                  </div>
                </div>

                {/* Why This Team Is Recommended */}
                <div className="recommendation-callout">
                  <strong>Why {team.name} is recommended:</strong>{' '}
                  <span>{reasonText}</span>
                </div>

                {/* Three Separate Compatibility Sections */}
                <div className="match-three-col">
                  {/* Section 1: Skill Compatibility (70% weight) */}
                  <div className="match-pillar-card">
                    <div className="match-pillar-header">
                      <div>
                        <span className="kpi-label">70% Weight</span>
                        <h4>Skill Compatibility</h4>
                      </div>
                      <span className="mono-num match-pillar-pts forest">
                        {scoreData.skillScore} / 70 pts
                      </span>
                    </div>

                    <div className="chart-track">
                      <div
                        className="chart-fill-forest"
                        style={{ width: `${skillPct}%` }}
                      />
                    </div>
                    <div className="muted-text tabular" style={{ marginBottom: '10px' }}>
                      {scoreData.matchedSkills.length} of{' '}
                      {(challenge.requiredSkills || []).length} required skills matched ({skillPct}%)
                    </div>

                    <div className="match-list-group">
                      <div className="match-sublabel">Matched Skills</div>
                      {scoreData.matchedSkills.length === 0 ? (
                        <p className="muted-text">No matching skills found.</p>
                      ) : (
                        <div className="tag-row">
                          {scoreData.matchedSkills.map((sk) => (
                            <span key={sk} className="tech-tag matched">
                              &#10003; {sk}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="match-list-group">
                      <div className="match-sublabel">Missing Skills</div>
                      {scoreData.missingSkills.length === 0 ? (
                        <p className="muted-text">No skill gaps detected.</p>
                      ) : (
                        <div className="tag-row">
                          {scoreData.missingSkills.map((sk) => (
                            <span key={sk} className="tech-tag missing">
                              Gap: {sk}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Section 2: Equipment Compatibility (30% weight) */}
                  <div className="match-pillar-card">
                    <div className="match-pillar-header">
                      <div>
                        <span className="kpi-label">30% Weight</span>
                        <h4>Equipment Compatibility</h4>
                      </div>
                      <span className="mono-num match-pillar-pts teal">
                        {scoreData.equipmentScore} / 30 pts
                      </span>
                    </div>

                    <div className="chart-track">
                      <div
                        className="chart-fill-teal"
                        style={{ width: `${equipPct}%` }}
                      />
                    </div>
                    <div className="muted-text tabular" style={{ marginBottom: '10px' }}>
                      {scoreData.matchedEquipment.length} of{' '}
                      {(challenge.requiredEquipment || []).length} equipment requirements ready ({equipPct}%)
                    </div>

                    <div className="match-list-group">
                      <div className="match-sublabel">Available Equipment</div>
                      {scoreData.matchedResourceItems.length === 0 ? (
                        <p className="muted-text">
                          {(challenge.requiredEquipment || []).length === 0
                            ? 'No specialized hardware required.'
                            : 'No matching available equipment.'}
                        </p>
                      ) : (
                        <div className="tag-row">
                          {scoreData.matchedResourceItems.map((res) => (
                            <span
                              key={res.id}
                              className="tech-tag matched"
                              title={`${res.ownerName} • ${res.location}`}
                            >
                              &#10003; {res.name} ({res.quantity}x)
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="match-list-group">
                      <div className="match-sublabel">Unavailable Equipment</div>
                      {scoreData.missingEquipment.length === 0 ? (
                        <p className="muted-text">All required equipment is available.</p>
                      ) : (
                        <div className="tag-row">
                          {scoreData.missingEquipment.map((eq) => {
                            const status = findUnavailableEquipmentStatus(
                              eq,
                              resources
                            );
                            return (
                              <span key={eq} className="tech-tag missing">
                                {eq} ({status})
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Section 3: Overall Match Score */}
                  <div className="match-pillar-card match-overall-card">
                    <div className="match-pillar-header">
                      <div>
                        <span className="kpi-label">Combined Result</span>
                        <h4>Overall Match Score</h4>
                      </div>
                      <span className={`score-readout ${tier}`}>
                        {scoreData.totalScore}%
                      </span>
                    </div>

                    <div className="score-bar-dual" style={{ width: '100%', height: '12px' }}>
                      <div
                        className="chart-fill-forest"
                        style={{ width: `${scoreData.skillScore}%` }}
                        title={`Skill Compatibility: ${scoreData.skillScore}/70`}
                      />
                      <div
                        className="chart-fill-teal"
                        style={{ width: `${scoreData.equipmentScore}%` }}
                        title={`Equipment Compatibility: ${scoreData.equipmentScore}/30`}
                      />
                    </div>

                    <div className="overall-breakdown-list">
                      <div className="overall-breakdown-row">
                        <span>Skill Compatibility (70%)</span>
                        <strong className="mono-num">
                          +{scoreData.skillScore} pts
                        </strong>
                      </div>
                      <div className="overall-breakdown-row">
                        <span>Equipment Compatibility (30%)</span>
                        <strong className="mono-num">
                          +{scoreData.equipmentScore} pts
                        </strong>
                      </div>
                      <div className="overall-breakdown-row total">
                        <span>Total Compatibility</span>
                        <strong className="mono-num">
                          {scoreData.totalScore} / 100
                        </strong>
                      </div>
                    </div>

                    <div className="overall-status-row">
                      <span>Application Status:</span>
                      {existingApp ? (
                        <span
                          className={`status-label status-${existingApp.status.toLowerCase()}`}
                        >
                          {existingApp.status}
                        </span>
                      ) : (
                        <span className="muted-text">Not yet applied</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Clear Actions Bar */}
                <div className="match-actions-bar">
                  <button
                    type="button"
                    className={`btn ${
                      activeActionDrawer === 'team' ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() =>
                      setActiveActionDrawer(
                        activeActionDrawer === 'team' ? null : 'team'
                      )
                    }
                  >
                    {activeActionDrawer === 'team' ? 'Hide Team Details' : 'View Team'}
                  </button>

                  {existingApp ? (
                    <span
                      className={`status-label status-${existingApp.status.toLowerCase()}`}
                    >
                      Applied ({existingApp.status})
                    </span>
                  ) : activeRole === 'Student' ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleOpenApply(activeMatch)}
                    >
                      {activeActionDrawer === 'apply'
                        ? 'Cancel Application'
                        : 'Apply to Challenge'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        onSwitchRole('Student');
                        handleOpenApply(activeMatch);
                      }}
                    >
                      Switch to Student &amp; Apply
                    </button>
                  )}

                  <button
                    type="button"
                    className={`btn ${
                      activeActionDrawer === 'equipment'
                        ? 'btn-teal'
                        : 'btn-secondary'
                    }`}
                    onClick={() => handleOpenEquipmentRequest(activeMatch)}
                  >
                    {activeActionDrawer === 'equipment'
                      ? 'Close Equipment Form'
                      : scoreData.missingEquipment.length > 0
                      ? `Request Missing Equipment (${scoreData.missingEquipment.length})`
                      : 'Request Equipment'}
                  </button>
                </div>

                {/* Inline Action Drawer: View Team */}
                {activeActionDrawer === 'team' && (
                  <div className="inset-box match-drawer">
                    <div className="roster-item-top" style={{ marginBottom: '8px' }}>
                      <div>
                        <strong>{team.name}</strong> &bull; {team.college}
                        <span className="cell-secondary">
                          Lead: {team.leadName} &bull; {team.bio}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onNavigateTab('teams')}
                      >
                        Open Student Teams Directory &rarr;
                      </button>
                    </div>
                    <div className="match-breakdown-panel" style={{ marginTop: '10px' }}>
                      <div>
                        <div className="match-sublabel">Members ({team.members.length})</div>
                        <div className="tag-row">
                          {team.members.map((m) => (
                            <span key={m} className="tech-tag">
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="match-sublabel">All Team Skills ({team.skills.length})</div>
                        <div className="tag-row">
                          {team.skills.map((s) => (
                            <span key={s} className="tech-tag teal">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Inline Action Drawer: Apply to Challenge */}
                {activeActionDrawer === 'apply' && !existingApp && (
                  <form
                    className="inset-box match-drawer"
                    onSubmit={(e) => handleApplySubmit(e, activeMatch)}
                  >
                    <div className="kpi-label" style={{ marginBottom: '8px' }}>
                      Apply to "{challenge.title}" as {team.name}
                    </div>
                    <label className="form-field">
                      <span>Prototype Approach / Proposal *</span>
                      <textarea
                        rows="2"
                        required
                        value={quickProposal}
                        onChange={(e) => setQuickProposal(e.target.value)}
                      />
                    </label>
                    <div className="form-actions">
                      <button type="submit" className="btn btn-primary btn-sm">
                        Submit Application
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setActiveActionDrawer(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Inline Action Drawer: Request Missing Equipment */}
                {activeActionDrawer === 'equipment' && (
                  <form
                    className="inset-box match-drawer"
                    onSubmit={(e) => handleEquipmentRequestSubmit(e, activeMatch)}
                  >
                    <div className="roster-item-top" style={{ marginBottom: '10px' }}>
                      <div>
                        <span className="kpi-label">Request Missing Equipment</span>
                        <div style={{ fontWeight: 600 }}>
                          {scoreData.missingEquipment.length > 0
                            ? `Gaps flagged: ${scoreData.missingEquipment.join(', ')}`
                            : 'Book supporting lab hardware for this challenge'}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => onNavigateTab('requests')}
                      >
                        View All Resource Requests &rarr;
                      </button>
                    </div>

                    <div className="form-grid">
                      <label className="form-field">
                        <span>Select Equipment Item *</span>
                        <select
                          value={reqResourceId}
                          onChange={(e) => setReqResourceId(e.target.value)}
                        >
                          {resources.map((res) => (
                            <option key={res.id} value={res.id}>
                              {res.name} ({res.availability})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="form-field">
                        <span>Needed From</span>
                        <input
                          type="date"
                          value={reqFrom}
                          onChange={(e) => setReqFrom(e.target.value)}
                        />
                      </label>
                      <label className="form-field">
                        <span>Needed Until</span>
                        <input
                          type="date"
                          value={reqUntil}
                          onChange={(e) => setReqUntil(e.target.value)}
                        />
                      </label>
                      <label className="form-field full-width">
                        <span>Request Purpose *</span>
                        <textarea
                          rows="2"
                          required
                          value={reqPurpose}
                          onChange={(e) => setReqPurpose(e.target.value)}
                        />
                      </label>
                    </div>

                    <div className="form-actions">
                      <button type="submit" className="btn btn-teal btn-sm">
                        Submit Equipment Request
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setActiveActionDrawer(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })()}

          {/* Ranked List of Recommended Teams per Challenge */}
          <div className="chart-list" style={{ gap: '16px' }}>
            {challengeGroups.map(({ challenge, rankedTeams }) => (
              <div key={challenge.id} className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kpi-label">
                      {challenge.company} &bull; {challenge.domain} &bull; {challenge.status}
                    </span>
                    <h3 className="panel-title" style={{ marginTop: '2px' }}>
                      Ranked Recommended Teams for: {challenge.title}
                    </h3>
                  </div>
                  <span className="muted-text tabular">
                    {rankedTeams.length} team(s) ranked
                  </span>
                </div>

                {rankedTeams.length === 0 ? (
                  <div className="empty-state" style={{ padding: '20px' }}>
                    <p>
                      No teams meet the {minScore}% threshold for this challenge.
                    </p>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Rank</th>
                          <th>Recommended Team</th>
                          <th>Recommendation Summary</th>
                          <th>Skill (70%) / Equip (30%)</th>
                          <th>Overall</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rankedTeams.map((entry, idx) => {
                          const { key, team, scoreData, existingApp } = entry;
                          const tier = getScoreTier(scoreData.totalScore);
                          const isSelected = activeMatch?.key === key;
                          return (
                            <tr
                              key={key}
                              className={isSelected ? 'row-selected' : ''}
                              onClick={() => selectMatch(entry)}
                              style={{ cursor: 'pointer' }}
                            >
                              <td className="mono-num">
                                <strong>#{idx + 1}</strong>
                              </td>
                              <td>
                                <span className="cell-primary">{team.name}</span>
                                <span className="cell-secondary">
                                  {team.college} &bull; Lead: {team.leadName}
                                </span>
                              </td>
                              <td style={{ maxWidth: '320px' }}>
                                <span className="cell-secondary" style={{ marginTop: 0 }}>
                                  {scoreData.matchedSkills.length}/
                                  {(challenge.requiredSkills || []).length} skills matched
                                  {scoreData.missingSkills.length > 0
                                    ? ` (missing: ${scoreData.missingSkills.join(', ')})`
                                    : ' (full skill coverage)'}
                                  {' • '}
                                  {scoreData.matchedEquipment.length}/
                                  {(challenge.requiredEquipment || []).length} hardware ready
                                </span>
                              </td>
                              <td>
                                <div className="score-bar-dual">
                                  <div
                                    className="chart-fill-forest"
                                    style={{ width: `${scoreData.skillScore}%` }}
                                  />
                                  <div
                                    className="chart-fill-teal"
                                    style={{
                                      width: `${scoreData.equipmentScore}%`,
                                    }}
                                  />
                                </div>
                                <span className="cell-secondary mono-num">
                                  {scoreData.skillScore}/70 + {scoreData.equipmentScore}/30
                                </span>
                              </td>
                              <td>
                                <span className={`score-readout ${tier}`}>
                                  {scoreData.totalScore}%
                                </span>
                              </td>
                              <td>
                                {existingApp ? (
                                  <span
                                    className={`status-label status-${existingApp.status.toLowerCase()}`}
                                  >
                                    {existingApp.status}
                                  </span>
                                ) : (
                                  <span className="muted-text">Not applied</span>
                                )}
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className={`btn btn-sm ${
                                    isSelected ? 'btn-primary' : 'btn-secondary'
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    selectMatch(entry);
                                  }}
                                >
                                  {isSelected ? 'Inspecting' : 'Inspect'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
