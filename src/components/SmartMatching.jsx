import { useState } from 'react';
import { calculateMatchScore } from '../utils/matching';
import { generateId, todayDateString } from '../utils/storage';

export default function SmartMatching({
  activeRole,
  challenges,
  teams,
  resources,
  applications,
  onSubmitApplication,
  onNavigateTab,
}) {
  const [selectedChallengeId, setSelectedChallengeId] = useState('all');
  const [minScore, setMinScore] = useState(0);
  const [quickApplyKey, setQuickApplyKey] = useState(null);
  const [quickProposal, setQuickProposal] = useState('');

  const targetChallenges =
    selectedChallengeId === 'all'
      ? challenges
      : challenges.filter((c) => c.id === selectedChallengeId);

  // Build scored pairs for every (challenge, team) combination
  const matchResults = [];
  targetChallenges.forEach((challenge) => {
    teams.forEach((team) => {
      const scoreData = calculateMatchScore(challenge, team, resources);
      if (scoreData.totalScore >= minScore) {
        const existingApp = applications.find(
          (app) => app.challengeId === challenge.id && app.teamId === team.id
        );
        matchResults.push({
          key: `${challenge.id}__${team.id}`,
          challenge,
          team,
          scoreData,
          existingApp,
        });
      }
    });
  });

  matchResults.sort((a, b) => b.scoreData.totalScore - a.scoreData.totalScore);

  function handleQuickApply(e, challenge, team) {
    e.preventDefault();
    if (!quickProposal.trim()) return;
    onSubmitApplication({
      id: generateId('app'),
      challengeId: challenge.id,
      teamId: team.id,
      proposal: quickProposal.trim(),
      status: 'Pending',
      submittedAt: todayDateString(),
    });
    setQuickApplyKey(null);
    setQuickProposal('');
  }

  return (
    <section className="module-section">
      <div className="section-header">
        <div>
          <h2>Smart Matching</h2>
          <p className="section-subtitle">
            Rule-based scoring connects industry challenges with best-fit student skills (70%) and available equipment (30%).
          </p>
        </div>
      </div>

      <div className="filter-bar card">
        <label className="inline-select-label">
          <span>Challenge:</span>
          <select
            value={selectedChallengeId}
            onChange={(e) => setSelectedChallengeId(e.target.value)}
          >
            <option value="all">All Challenges ({challenges.length})</option>
            {challenges.map((chl) => (
              <option key={chl.id} value={chl.id}>
                {chl.title}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-select-label">
          <span>Minimum Score:</span>
          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
          >
            <option value={0}>All Matches (0%+)</option>
            <option value={50}>Good Fit (50%+)</option>
            <option value={75}>Strong Fit (75%+)</option>
          </select>
        </label>
      </div>

      {matchResults.length === 0 ? (
        <div className="card empty-state">
          <p>No team-challenge pairs meet the selected score threshold.</p>
        </div>
      ) : (
        <div className="stack-list">
          {matchResults.map(({ key, challenge, team, scoreData, existingApp }) => {
            const scoreTier =
              scoreData.totalScore >= 75
                ? 'high'
                : scoreData.totalScore >= 50
                ? 'medium'
                : 'low';

            return (
              <article key={key} className="card match-card">
                <div className="match-header">
                  <div>
                    <div className="match-kicker">
                      {challenge.company} &bull; {challenge.domain}
                    </div>
                    <h3>
                      {challenge.title} &harr; {team.name}
                    </h3>
                    <p className="card-org">
                      Team Lead: {team.leadName} ({team.college})
                    </p>
                  </div>

                  <div className={`score-badge score-${scoreTier}`}>
                    <span className="score-number">{scoreData.totalScore}%</span>
                    <span className="score-label">Match Score</span>
                  </div>
                </div>

                <div className="progress-track">
                  <div
                    className={`progress-fill score-${scoreTier}`}
                    style={{ width: `${scoreData.totalScore}%` }}
                  />
                </div>

                <div className="match-breakdown-grid">
                  <div className="subpanel">
                    <div className="subpanel-header">
                      <strong>Skill Alignment ({scoreData.skillScore}/70 pts)</strong>
                    </div>
                    <div className="tag-group">
                      {scoreData.matchedSkills.map((sk) => (
                        <span key={sk} className="tag tag-matched">
                          &#10003; {sk}
                        </span>
                      ))}
                      {scoreData.missingSkills.map((sk) => (
                        <span key={sk} className="tag tag-missing">
                          Missing: {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="subpanel">
                    <div className="subpanel-header">
                      <strong>
                        Available Equipment ({scoreData.equipmentScore}/30 pts)
                      </strong>
                    </div>
                    {scoreData.matchedResourceItems.length > 0 && (
                      <div className="tag-group">
                        {scoreData.matchedResourceItems.map((res) => (
                          <span key={res.id} className="tag tag-matched">
                            &#10003; {res.name}
                          </span>
                        ))}
                      </div>
                    )}
                    {scoreData.missingEquipment.length > 0 && (
                      <div className="tag-group">
                        {scoreData.missingEquipment.map((eq) => (
                          <span key={eq} className="tag tag-missing">
                            Unavailable: {eq}
                          </span>
                        ))}
                      </div>
                    )}
                    {scoreData.matchedResourceItems.length === 0 &&
                      scoreData.missingEquipment.length === 0 && (
                        <p className="muted-text">
                          No specific equipment requirements listed.
                        </p>
                      )}
                  </div>
                </div>

                <div className="card-footer-actions">
                  {existingApp ? (
                    <span
                      className={`status-pill status-${existingApp.status.toLowerCase()}`}
                    >
                      Application: {existingApp.status}
                    </span>
                  ) : activeRole === 'Student' ? (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => {
                        if (quickApplyKey === key) {
                          setQuickApplyKey(null);
                        } else {
                          setQuickApplyKey(key);
                          setQuickProposal(
                            `Our team (${team.name}) matches ${scoreData.matchedSkills.join(', ')} and is ready to prototype ${challenge.title}.`
                          );
                        }
                      }}
                    >
                      {quickApplyKey === key
                        ? 'Cancel'
                        : `Apply as ${team.name}`}
                    </button>
                  ) : (
                    <span className="muted-text">
                      Switch to Student role to apply directly from this match.
                    </span>
                  )}

                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onNavigateTab('resources')}
                  >
                    Inspect Lab Equipment
                  </button>
                </div>

                {activeRole === 'Student' && quickApplyKey === key && (
                  <form
                    className="inline-subform"
                    onSubmit={(e) => handleQuickApply(e, challenge, team)}
                  >
                    <label className="form-field">
                      <span>Application Proposal *</span>
                      <textarea
                        rows="2"
                        required
                        value={quickProposal}
                        onChange={(e) => setQuickProposal(e.target.value)}
                      />
                    </label>
                    <button type="submit" className="btn-primary">
                      Confirm Application
                    </button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
