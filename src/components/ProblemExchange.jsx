import { useState } from 'react';
import { generateId, todayDateString } from '../utils/storage';

const EMPTY_FORM = {
  title: '',
  company: '',
  domain: 'IoT & Robotics',
  difficulty: 'Intermediate',
  deadline: '',
  reward: '',
  status: 'Open',
  description: '',
  requiredSkills: '',
  requiredEquipment: '',
  postedBy: '',
};

const DOMAINS = [
  'IoT & Robotics',
  'AI & Vision',
  'HealthTech',
  'Robotics',
  'CleanTech',
  'FinTech',
];

function parseCommaList(text) {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function ProblemExchange({
  activeRole,
  onSwitchRole,
  challenges,
  teams,
  applications,
  onSaveChallenge,
  onDeleteChallenge,
  onSubmitApplication,
  onUpdateApplicationStatus,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Create / Edit challenge form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  // Student quick-apply state per challenge
  const [applyingChallengeId, setApplyingChallengeId] = useState(null);
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || '');
  const [proposalText, setProposalText] = useState('');

  const filteredChallenges = challenges.filter((chl) => {
    const matchesSearch =
      chl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chl.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chl.requiredSkills.some((s) =>
        s.toLowerCase().includes(searchQuery.toLowerCase())
      );
    const matchesDomain =
      domainFilter === 'All' || chl.domain === domainFilter;
    const matchesStatus =
      statusFilter === 'All' || chl.status === statusFilter;
    return matchesSearch && matchesDomain && matchesStatus;
  });

  function openCreateForm() {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
  }

  function openEditForm(challenge) {
    setEditingId(challenge.id);
    setFormData({
      title: challenge.title,
      company: challenge.company,
      domain: challenge.domain,
      difficulty: challenge.difficulty,
      deadline: challenge.deadline,
      reward: challenge.reward,
      status: challenge.status,
      description: challenge.description,
      requiredSkills: challenge.requiredSkills.join(', '),
      requiredEquipment: challenge.requiredEquipment.join(', '),
      postedBy: challenge.postedBy,
    });
    setShowForm(true);
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    if (!formData.title.trim() || !formData.company.trim()) return;

    const existing = editingId
      ? challenges.find((c) => c.id === editingId)
      : null;

    const challengePayload = {
      id: editingId || generateId('chl'),
      title: formData.title.trim(),
      company: formData.company.trim(),
      domain: formData.domain,
      difficulty: formData.difficulty,
      deadline: formData.deadline || '2026-06-30',
      reward: formData.reward.trim() || 'Certificate & Mentorship',
      status: formData.status,
      description: formData.description.trim(),
      requiredSkills: parseCommaList(formData.requiredSkills),
      requiredEquipment: parseCommaList(formData.requiredEquipment),
      postedBy: formData.postedBy.trim() || 'Industry Partner',
      createdAt: existing ? existing.createdAt : todayDateString(),
    };

    onSaveChallenge(challengePayload);
    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
  }

  function handleStartApply(challengeId) {
    setApplyingChallengeId(challengeId);
    setSelectedTeamId(teams[0]?.id || '');
    setProposalText('');
  }

  function handleApplySubmit(e, challengeId) {
    e.preventDefault();
    if (!selectedTeamId || !proposalText.trim()) return;
    onSubmitApplication({
      id: generateId('app'),
      challengeId,
      teamId: selectedTeamId,
      proposal: proposalText.trim(),
      status: 'Pending',
      submittedAt: todayDateString(),
    });
    setApplyingChallengeId(null);
    setProposalText('');
  }

  return (
    <section className="module-section">
      <div className="section-header">
        <div>
          <h2>Industry Problem Exchange</h2>
          <p className="section-subtitle">
            Real technical challenges posted by industry partners for campus prototype teams.
          </p>
        </div>

        {activeRole === 'Industry' ? (
          <button
            type="button"
            className="btn-primary"
            onClick={showForm ? () => setShowForm(false) : openCreateForm}
          >
            {showForm ? 'Close Form' : '+ Post New Challenge'}
          </button>
        ) : (
          <div className="role-hint-pill">
            <span>Industry role posts &amp; edits challenges.</span>
            <button
              type="button"
              className="btn-link"
              onClick={() => onSwitchRole('Industry')}
            >
              Switch to Industry
            </button>
          </div>
        )}
      </div>

      {showForm && activeRole === 'Industry' && (
        <form className="card form-card" onSubmit={handleFormSubmit}>
          <h3>{editingId ? 'Edit Industry Challenge' : 'Post a New Technical Challenge'}</h3>
          <div className="form-grid">
            <label className="form-field">
              <span>Challenge Title *</span>
              <input
                type="text"
                required
                placeholder="e.g., Smart Campus Water Leak Detector"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </label>

            <label className="form-field">
              <span>Company / Organization *</span>
              <input
                type="text"
                required
                placeholder="e.g., AquaSense Systems"
                value={formData.company}
                onChange={(e) =>
                  setFormData({ ...formData, company: e.target.value })
                }
              />
            </label>

            <label className="form-field">
              <span>Domain</span>
              <select
                value={formData.domain}
                onChange={(e) =>
                  setFormData({ ...formData, domain: e.target.value })
                }
              >
                {DOMAINS.map((domain) => (
                  <option key={domain} value={domain}>
                    {domain}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Difficulty</span>
              <select
                value={formData.difficulty}
                onChange={(e) =>
                  setFormData({ ...formData, difficulty: e.target.value })
                }
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>

            <label className="form-field">
              <span>Submission Deadline</span>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) =>
                  setFormData({ ...formData, deadline: e.target.value })
                }
              />
            </label>

            <label className="form-field">
              <span>Status</span>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </label>

            <label className="form-field">
              <span>Grant / Reward</span>
              <input
                type="text"
                placeholder="e.g., $2,000 Prototype Grant"
                value={formData.reward}
                onChange={(e) =>
                  setFormData({ ...formData, reward: e.target.value })
                }
              />
            </label>

            <label className="form-field">
              <span>Posted By</span>
              <input
                type="text"
                placeholder="e.g., Priya Nair (Engineering Lead)"
                value={formData.postedBy}
                onChange={(e) =>
                  setFormData({ ...formData, postedBy: e.target.value })
                }
              />
            </label>

            <label className="form-field full-width">
              <span>Required Skills (comma-separated)</span>
              <input
                type="text"
                placeholder="e.g., React, Python, IoT, ESP32"
                value={formData.requiredSkills}
                onChange={(e) =>
                  setFormData({ ...formData, requiredSkills: e.target.value })
                }
              />
            </label>

            <label className="form-field full-width">
              <span>Required Equipment Keywords (comma-separated)</span>
              <input
                type="text"
                placeholder="e.g., 3D Printer, Oscilloscope, Jetson"
                value={formData.requiredEquipment}
                onChange={(e) =>
                  setFormData({ ...formData, requiredEquipment: e.target.value })
                }
              />
            </label>

            <label className="form-field full-width">
              <span>Problem Description *</span>
              <textarea
                rows="3"
                required
                placeholder="Describe technical constraints, deliverables, and expected prototype outcome..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {editingId ? 'Save Changes' : 'Publish Challenge'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="filter-bar card">
        <input
          type="text"
          className="search-input"
          placeholder="Search challenges by title, company, or skill..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
        >
          <option value="All">All Domains</option>
          {DOMAINS.map((domain) => (
            <option key={domain} value={domain}>
              {domain}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {filteredChallenges.length === 0 ? (
        <div className="card empty-state">
          <p>No challenges match the current filters.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {filteredChallenges.map((chl) => {
            const challengeApps = applications.filter(
              (app) => app.challengeId === chl.id
            );

            return (
              <article key={chl.id} className="card challenge-card">
                <div className="card-top-row">
                  <span className={`status-pill status-${chl.status.toLowerCase().replace(/\s+/g, '-')}`}>
                    {chl.status}
                  </span>
                  <span className="meta-chip">{chl.domain}</span>
                  <span className="meta-chip">{chl.difficulty}</span>
                </div>

                <h3>{chl.title}</h3>
                <p className="card-org">
                  {chl.company} &bull; Posted by {chl.postedBy}
                </p>
                <p className="card-desc">{chl.description}</p>

                <div className="detail-rows">
                  <div>
                    <strong>Deadline:</strong> {chl.deadline}
                  </div>
                  <div>
                    <strong>Reward:</strong> {chl.reward}
                  </div>
                </div>

                <div className="tag-group">
                  <span className="tag-label">Skills:</span>
                  {chl.requiredSkills.map((skill) => (
                    <span key={skill} className="tag">
                      {skill}
                    </span>
                  ))}
                </div>

                {chl.requiredEquipment.length > 0 && (
                  <div className="tag-group">
                    <span className="tag-label">Equipment:</span>
                    {chl.requiredEquipment.map((eq) => (
                      <span key={eq} className="tag tag-equip">
                        {eq}
                      </span>
                    ))}
                  </div>
                )}

                {/* Incoming Applications list */}
                <div className="subpanel">
                  <div className="subpanel-header">
                    <strong>Team Applications ({challengeApps.length})</strong>
                  </div>

                  {challengeApps.length === 0 ? (
                    <p className="muted-text">No student team applications yet.</p>
                  ) : (
                    <ul className="mini-list">
                      {challengeApps.map((app) => {
                        const team = teams.find((t) => t.id === app.teamId);
                        return (
                          <li key={app.id} className="mini-list-item">
                            <div>
                              <div className="mini-item-title">
                                <strong>{team ? team.name : 'Unknown Team'}</strong>
                                <span
                                  className={`status-pill status-${app.status.toLowerCase()}`}
                                >
                                  {app.status}
                                </span>
                              </div>
                              <p className="mini-item-desc">{app.proposal}</p>
                            </div>

                            {activeRole === 'Industry' && app.status === 'Pending' && (
                              <div className="inline-actions">
                                <button
                                  type="button"
                                  className="btn-small btn-success"
                                  onClick={() =>
                                    onUpdateApplicationStatus(app.id, 'Accepted')
                                  }
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  className="btn-small btn-danger"
                                  onClick={() =>
                                    onUpdateApplicationStatus(app.id, 'Rejected')
                                  }
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Role-based actions */}
                <div className="card-footer-actions">
                  {activeRole === 'Industry' && (
                    <>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => openEditForm(chl)}
                      >
                        Edit Challenge
                      </button>
                      <button
                        type="button"
                        className="btn-danger-outline"
                        onClick={() => onDeleteChallenge(chl.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}

                  {activeRole === 'Student' && (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() =>
                        applyingChallengeId === chl.id
                          ? setApplyingChallengeId(null)
                          : handleStartApply(chl.id)
                      }
                    >
                      {applyingChallengeId === chl.id
                        ? 'Cancel Application'
                        : 'Apply with Student Team'}
                    </button>
                  )}
                </div>

                {activeRole === 'Student' && applyingChallengeId === chl.id && (
                  <form
                    className="inline-subform"
                    onSubmit={(e) => handleApplySubmit(e, chl.id)}
                  >
                    <label className="form-field">
                      <span>Select Team</span>
                      <select
                        value={selectedTeamId}
                        onChange={(e) => setSelectedTeamId(e.target.value)}
                      >
                        {teams.map((team) => (
                          <option key={team.id} value={team.id}>
                            {team.name} ({team.college})
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="form-field">
                      <span>Prototype Approach / Proposal *</span>
                      <textarea
                        rows="2"
                        required
                        placeholder="Summarize your technical approach and timeline..."
                        value={proposalText}
                        onChange={(e) => setProposalText(e.target.value)}
                      />
                    </label>
                    <button type="submit" className="btn-primary">
                      Submit Application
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
