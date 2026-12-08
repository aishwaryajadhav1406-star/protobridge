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
  demoFocusId,
  onSaveChallenge,
  onDeleteChallenge,
  onSubmitApplication,
  onUpdateApplicationStatus,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedId, setSelectedId] = useState(challenges[0]?.id || null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Create / Edit challenge form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  // Student apply state
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || '');
  const [proposalText, setProposalText] = useState('');

  const filteredChallenges = challenges.filter((chl) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      chl.title.toLowerCase().includes(query) ||
      chl.company.toLowerCase().includes(query) ||
      chl.requiredSkills.some((s) => s.toLowerCase().includes(query));
    const matchesDomain =
      domainFilter === 'All' || chl.domain === domainFilter;
    const matchesStatus =
      statusFilter === 'All' || chl.status === statusFilter;
    return matchesSearch && matchesDomain && matchesStatus;
  });

  const activeChallenge =
    (demoFocusId && filteredChallenges.find((c) => c.id === demoFocusId)) ||
    filteredChallenges.find((c) => c.id === selectedId) ||
    filteredChallenges[0] ||
    null;

  const activeApps = activeChallenge
    ? applications.filter((a) => a.challengeId === activeChallenge.id)
    : [];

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
    setSelectedId(challengePayload.id);
    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
  }

  function handleApplySubmit(e) {
    e.preventDefault();
    if (!activeChallenge || !selectedTeamId || !proposalText.trim()) return;
    onSubmitApplication({
      id: generateId('app'),
      challengeId: activeChallenge.id,
      teamId: selectedTeamId,
      proposal: proposalText.trim(),
      status: 'Pending',
      submittedAt: todayDateString(),
    });
    setShowApplyForm(false);
    setProposalText('');
  }

  function clearFilters() {
    setSearchQuery('');
    setDomainFilter('All');
    setStatusFilter('All');
  }

  return (
    <section className="module-section">
      <div className="page-header">
        <div>
          <h2 className="page-title">Industry Problem Exchange</h2>
          <p className="page-subtitle">
            Browse technical problem statements, inspect requirements, and review campus team applications.
          </p>
        </div>

        <div className="page-actions">
          {activeRole === 'Industry' ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={showForm ? () => setShowForm(false) : openCreateForm}
            >
              {showForm ? 'Close Form' : '+ Post New Challenge'}
            </button>
          ) : (
            <div className="role-callout">
              <span>Industry role manages challenge listings.</span>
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
      </div>

      {showForm && activeRole === 'Industry' && (
        <form className="panel panel-pad" onSubmit={handleFormSubmit}>
          <h3 className="panel-title" style={{ marginBottom: '14px' }}>
            {editingId
              ? 'Edit Industry Challenge'
              : 'Publish New Technical Challenge'}
          </h3>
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
                  setFormData({
                    ...formData,
                    requiredEquipment: e.target.value,
                  })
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
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Publish Challenge'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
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

      <div className="panel filter-toolbar">
        <input
          type="text"
          className="search-box"
          placeholder="Search challenges by title, company, or required skill..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          aria-label="Filter by domain"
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
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {filteredChallenges.length === 0 ? (
        <div className="panel empty-state">
          <p>No challenges match the current search and filters.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="split-layout-wide">
          {/* Left: Structured Directory Table */}
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">
                Challenge Directory ({filteredChallenges.length})
              </h3>
              <span className="muted-text">Select a row to inspect</span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Challenge &amp; Partner</th>
                    <th>Domain</th>
                    <th>Deadline</th>
                    <th>Apps</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredChallenges.map((chl) => {
                    const count = applications.filter(
                      (a) => a.challengeId === chl.id
                    ).length;
                    const isSelected = activeChallenge?.id === chl.id;

                    return (
                      <tr
                        key={chl.id}
                        className={isSelected ? 'row-selected' : ''}
                        onClick={() => {
                          setSelectedId(chl.id);
                          setShowApplyForm(false);
                          setConfirmDeleteId(null);
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>
                          <span className="cell-primary">{chl.title}</span>
                          <span className="cell-secondary">
                            {chl.company} &bull; {chl.difficulty}
                          </span>
                        </td>
                        <td>{chl.domain}</td>
                        <td className="mono-num">{chl.deadline}</td>
                        <td className="mono-num">{count}</td>
                        <td>
                          <span
                            className={`status-label status-${chl.status
                              .toLowerCase()
                              .replace(/\s+/g, '-')}`}
                          >
                            {chl.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Selected Challenge Inspector */}
          {activeChallenge && (
            <aside
              className={`panel ${
                demoFocusId === activeChallenge.id ? 'demo-focus-panel' : ''
              }`}
            >
              <div className="panel-header">
                <div>
                  <span className="kpi-label">{activeChallenge.company}</span>
                  <h3 className="panel-title" style={{ marginTop: '2px' }}>
                    {activeChallenge.title}
                  </h3>
                </div>
                <span
                  className={`status-label status-${activeChallenge.status
                    .toLowerCase()
                    .replace(/\s+/g, '-')}`}
                >
                  {activeChallenge.status}
                </span>
              </div>

              <div className="panel-body">
                <p style={{ marginBottom: '12px' }}>
                  {activeChallenge.description}
                </p>

                <div className="inset-box" style={{ marginBottom: '14px' }}>
                  <div className="chart-bar-labels">
                    <span>
                      <strong>Posted by:</strong> {activeChallenge.postedBy}
                    </span>
                    <span className="mono-num">
                      Due {activeChallenge.deadline}
                    </span>
                  </div>
                  <div style={{ marginTop: '6px', fontSize: '13px' }}>
                    <strong>Grant / Reward:</strong> {activeChallenge.reward}
                  </div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <div className="kpi-label" style={{ marginBottom: '6px' }}>
                    Required Technical Skills
                  </div>
                  <div className="tag-row">
                    {activeChallenge.requiredSkills.map((skill) => (
                      <span key={skill} className="tech-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {activeChallenge.requiredEquipment.length > 0 && (
                  <div style={{ marginBottom: '16px' }}>
                    <div className="kpi-label" style={{ marginBottom: '6px' }}>
                      Required Equipment Keywords
                    </div>
                    <div className="tag-row">
                      {activeChallenge.requiredEquipment.map((eq) => (
                        <span key={eq} className="tech-tag teal">
                          {eq}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Role Actions */}
                <div
                  className="row-actions"
                  style={{
                    paddingBottom: '14px',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  {activeRole === 'Industry' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEditForm(activeChallenge)}
                      >
                        Edit Challenge
                      </button>

                      {confirmDeleteId === activeChallenge.id ? (
                        <div className="confirm-bar">
                          <span>Confirm delete?</span>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => {
                              onDeleteChallenge(activeChallenge.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            Yes, Delete
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setConfirmDeleteId(activeChallenge.id)}
                        >
                          Delete
                        </button>
                      )}
                    </>
                  )}

                  {activeRole === 'Student' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setSelectedTeamId(teams[0]?.id || '');
                        setShowApplyForm((prev) => !prev);
                      }}
                    >
                      {showApplyForm
                        ? 'Cancel Application'
                        : 'Apply with Student Team'}
                    </button>
                  )}
                </div>

                {activeRole === 'Student' && showApplyForm && (
                  <form
                    className="inset-box"
                    style={{ marginTop: '14px' }}
                    onSubmit={handleApplySubmit}
                  >
                    <div className="form-grid">
                      <label className="form-field full-width">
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
                      <label className="form-field full-width">
                        <span>Technical Proposal *</span>
                        <textarea
                          rows="2"
                          required
                          placeholder="Outline your prototype architecture and delivery plan..."
                          value={proposalText}
                          onChange={(e) => setProposalText(e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="form-actions">
                      <button type="submit" className="btn btn-primary btn-sm">
                        Submit Application
                      </button>
                    </div>
                  </form>
                )}

                {/* Incoming Applications */}
                <div style={{ marginTop: '16px' }}>
                  <div className="kpi-label" style={{ marginBottom: '8px' }}>
                    Team Applications ({activeApps.length})
                  </div>

                  {activeApps.length === 0 ? (
                    <p className="muted-text">
                      No student teams have applied to this challenge yet.
                    </p>
                  ) : (
                    <div className="chart-list">
                      {activeApps.map((app) => {
                        const team = teams.find((t) => t.id === app.teamId);
                        return (
                          <div key={app.id} className="inset-box">
                            <div className="roster-item-top">
                              <strong>
                                {team ? team.name : 'Unknown Team'}
                              </strong>
                              <span
                                className={`status-label status-${app.status.toLowerCase()}`}
                              >
                                {app.status}
                              </span>
                            </div>
                            <p
                              className="muted-text"
                              style={{ margin: '6px 0 8px' }}
                            >
                              {app.proposal}
                            </p>
                            {activeRole === 'Industry' &&
                              app.status === 'Pending' && (
                                <div className="row-actions">
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() =>
                                      onUpdateApplicationStatus(
                                        app.id,
                                        'Accepted'
                                      )
                                    }
                                  >
                                    Accept &amp; Launch Workspace
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-danger-outline btn-sm"
                                    onClick={() =>
                                      onUpdateApplicationStatus(
                                        app.id,
                                        'Rejected'
                                      )
                                    }
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </section>
  );
}
