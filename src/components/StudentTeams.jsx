import { useState } from 'react';
import { generateId, todayDateString } from '../utils/storage';

const EMPTY_TEAM = {
  name: '',
  college: '',
  leadName: '',
  members: '',
  skills: '',
  bio: '',
};

export default function StudentTeams({
  activeRole,
  onSwitchRole,
  teams,
  challenges,
  applications,
  demoFocusId,
  onCreateTeam,
  onAddSkillToTeam,
  onRemoveSkillFromTeam,
  onAddMemberToTeam,
  onSubmitApplication,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [teamForm, setTeamForm] = useState(EMPTY_TEAM);

  const [newSkill, setNewSkill] = useState('');
  const [newMember, setNewMember] = useState('');
  const [showApplyBox, setShowApplyBox] = useState(false);
  const [applyChallengeId, setApplyChallengeId] = useState(
    challenges[0]?.id || ''
  );
  const [applyProposal, setApplyProposal] = useState('');

  const filteredTeams = teams.filter((team) => {
    const q = searchQuery.toLowerCase();
    return (
      team.name.toLowerCase().includes(q) ||
      team.college.toLowerCase().includes(q) ||
      team.leadName.toLowerCase().includes(q) ||
      team.skills.some((sk) => sk.toLowerCase().includes(q))
    );
  });

  const activeTeam =
    (demoFocusId && filteredTeams.find((t) => t.id === demoFocusId)) ||
    filteredTeams.find((t) => t.id === selectedTeamId) ||
    filteredTeams[0] ||
    null;

  const activeTeamApps = activeTeam
    ? applications.filter((a) => a.teamId === activeTeam.id)
    : [];

  function handleCreateSubmit(e) {
    e.preventDefault();
    if (!teamForm.name.trim() || !teamForm.college.trim()) return;

    const parsedMembers = teamForm.members
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);

    if (
      teamForm.leadName.trim() &&
      !parsedMembers.includes(teamForm.leadName.trim())
    ) {
      parsedMembers.unshift(teamForm.leadName.trim());
    }

    const parsedSkills = teamForm.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const createdTeam = {
      id: generateId('team'),
      name: teamForm.name.trim(),
      college: teamForm.college.trim(),
      leadName: teamForm.leadName.trim() || parsedMembers[0] || 'Team Lead',
      members: parsedMembers,
      skills: parsedSkills,
      bio: teamForm.bio.trim() || 'Student engineering & prototyping team.',
      createdAt: todayDateString(),
    };

    onCreateTeam(createdTeam);
    setSelectedTeamId(createdTeam.id);
    setTeamForm(EMPTY_TEAM);
    setShowCreateForm(false);
  }

  function handleAddSkill(e) {
    e.preventDefault();
    if (!activeTeam || !newSkill.trim()) return;
    onAddSkillToTeam(activeTeam.id, newSkill.trim());
    setNewSkill('');
  }

  function handleAddMember(e) {
    e.preventDefault();
    if (!activeTeam || !newMember.trim()) return;
    onAddMemberToTeam(activeTeam.id, newMember.trim());
    setNewMember('');
  }

  function handleApplySubmit(e) {
    e.preventDefault();
    if (!activeTeam || !applyChallengeId || !applyProposal.trim()) return;
    onSubmitApplication({
      id: generateId('app'),
      challengeId: applyChallengeId,
      teamId: activeTeam.id,
      proposal: applyProposal.trim(),
      status: 'Pending',
      submittedAt: todayDateString(),
    });
    setShowApplyBox(false);
    setApplyProposal('');
  }

  return (
    <section className="module-section">
      <div className="page-header">
        <div>
          <h2 className="page-title">Student Teams</h2>
          <p className="page-subtitle">
            Inspect campus engineering rosters, manage technical skills, and submit challenge proposals.
          </p>
        </div>

        <div className="page-actions">
          {activeRole === 'Student' ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowCreateForm((prev) => !prev)}
            >
              {showCreateForm ? 'Close Form' : '+ Create Student Team'}
            </button>
          ) : (
            <div className="role-callout">
              <span>Student role creates teams &amp; updates skills.</span>
              <button
                type="button"
                className="btn-link"
                onClick={() => onSwitchRole('Student')}
              >
                Switch to Student
              </button>
            </div>
          )}
        </div>
      </div>

      {showCreateForm && activeRole === 'Student' && (
        <form className="panel panel-pad" onSubmit={handleCreateSubmit}>
          <h3 className="panel-title" style={{ marginBottom: '14px' }}>
            Register a New Student Team
          </h3>
          <div className="form-grid">
            <label className="form-field">
              <span>Team Name *</span>
              <input
                type="text"
                required
                placeholder="e.g., AeroPulse Innovators"
                value={teamForm.name}
                onChange={(e) =>
                  setTeamForm({ ...teamForm, name: e.target.value })
                }
              />
            </label>

            <label className="form-field">
              <span>College / University *</span>
              <input
                type="text"
                required
                placeholder="e.g., Metro Tech University"
                value={teamForm.college}
                onChange={(e) =>
                  setTeamForm({ ...teamForm, college: e.target.value })
                }
              />
            </label>

            <label className="form-field">
              <span>Team Lead Name</span>
              <input
                type="text"
                placeholder="e.g., Sanya Verma"
                value={teamForm.leadName}
                onChange={(e) =>
                  setTeamForm({ ...teamForm, leadName: e.target.value })
                }
              />
            </label>

            <label className="form-field">
              <span>Members (comma-separated)</span>
              <input
                type="text"
                placeholder="e.g., Sanya Verma, Rohit Das, Maya Iyer"
                value={teamForm.members}
                onChange={(e) =>
                  setTeamForm({ ...teamForm, members: e.target.value })
                }
              />
            </label>

            <label className="form-field full-width">
              <span>Initial Skills (comma-separated)</span>
              <input
                type="text"
                placeholder="e.g., React, JavaScript, IoT, CAD, Python"
                value={teamForm.skills}
                onChange={(e) =>
                  setTeamForm({ ...teamForm, skills: e.target.value })
                }
              />
            </label>

            <label className="form-field full-width">
              <span>Team Focus / Bio</span>
              <textarea
                rows="2"
                placeholder="Describe your team's prototyping strengths and past projects..."
                value={teamForm.bio}
                onChange={(e) =>
                  setTeamForm({ ...teamForm, bio: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Create Team
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowCreateForm(false)}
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
          placeholder="Search teams by name, college, lead, or technical skill..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {filteredTeams.length === 0 ? (
        <div className="panel empty-state">
          <p>No student teams match "{searchQuery}".</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSearchQuery('')}
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="split-layout">
          {/* Left: Team Roster List */}
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">
                Registered Teams ({filteredTeams.length})
              </h3>
            </div>
            <div className="roster-list">
              {filteredTeams.map((team) => {
                const isSelected = activeTeam?.id === team.id;
                return (
                  <button
                    key={team.id}
                    type="button"
                    className={`roster-item ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedTeamId(team.id);
                      setShowApplyBox(false);
                    }}
                  >
                    <div className="roster-item-top">
                      <span className="roster-item-name">{team.name}</span>
                      <span className="mono-num muted-text">
                        {team.skills.length} skills
                      </span>
                    </div>
                    <span className="roster-item-sub">{team.college}</span>
                    <span className="roster-item-sub">
                      Lead: {team.leadName} &bull; {team.members.length} members
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Team Profile Sheet */}
          {activeTeam && (
            <div
              className={`panel ${
                demoFocusId === activeTeam.id ? 'demo-focus-panel' : ''
              }`}
            >
              <div className="panel-header">
                <div>
                  <span className="kpi-label">{activeTeam.college}</span>
                  <h3 className="panel-title" style={{ marginTop: '2px' }}>
                    {activeTeam.name}
                  </h3>
                </div>

                {activeRole === 'Student' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const openChl =
                        challenges.find((c) => c.status !== 'Completed') ||
                        challenges[0];
                      setApplyChallengeId(openChl?.id || '');
                      setShowApplyBox((prev) => !prev);
                    }}
                  >
                    {showApplyBox
                      ? 'Close Application'
                      : 'Apply to Challenge'}
                  </button>
                )}
              </div>

              <div className="panel-body">
                <p style={{ marginBottom: '6px' }}>{activeTeam.bio}</p>
                <p className="muted-text" style={{ marginBottom: '16px' }}>
                  Team Lead: <strong>{activeTeam.leadName}</strong> &bull;
                  Created {activeTeam.createdAt}
                </p>

                {activeRole === 'Student' && showApplyBox && (
                  <form
                    className="inset-box"
                    style={{ marginBottom: '18px' }}
                    onSubmit={handleApplySubmit}
                  >
                    <h4 style={{ marginBottom: '10px' }}>
                      Apply as {activeTeam.name}
                    </h4>
                    <div className="form-grid">
                      <label className="form-field full-width">
                        <span>Target Industry Challenge</span>
                        <select
                          value={applyChallengeId}
                          onChange={(e) => setApplyChallengeId(e.target.value)}
                        >
                          {challenges.map((chl) => (
                            <option key={chl.id} value={chl.id}>
                              {chl.title} ({chl.company})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="form-field full-width">
                        <span>Proposal Summary *</span>
                        <textarea
                          rows="2"
                          required
                          placeholder="Explain how your team skills fit this challenge..."
                          value={applyProposal}
                          onChange={(e) => setApplyProposal(e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="form-actions">
                      <button type="submit" className="btn btn-primary btn-sm">
                        Send Application
                      </button>
                    </div>
                  </form>
                )}

                {/* Members */}
                <div className="inset-box" style={{ marginBottom: '14px' }}>
                  <div className="kpi-label" style={{ marginBottom: '8px' }}>
                    Team Members ({activeTeam.members.length})
                  </div>
                  <div className="tag-row">
                    {activeTeam.members.map((member) => (
                      <span key={member} className="tech-tag">
                        {member}
                      </span>
                    ))}
                  </div>
                  {activeRole === 'Student' && (
                    <form
                      className="inline-form-row"
                      style={{ marginTop: '10px' }}
                      onSubmit={handleAddMember}
                    >
                      <input
                        type="text"
                        placeholder="Add member full name..."
                        value={newMember}
                        onChange={(e) => setNewMember(e.target.value)}
                      />
                      <button type="submit" className="btn btn-secondary btn-sm">
                        + Add Member
                      </button>
                    </form>
                  )}
                </div>

                {/* Skills */}
                <div className="inset-box" style={{ marginBottom: '14px' }}>
                  <div className="kpi-label" style={{ marginBottom: '8px' }}>
                    Verified Technical Skills ({activeTeam.skills.length})
                  </div>
                  <div className="tag-row">
                    {activeTeam.skills.map((skill) => (
                      <span key={skill} className="tech-tag teal">
                        {skill}
                        {activeRole === 'Student' && (
                          <button
                            type="button"
                            className="tag-remove-btn"
                            title={`Remove ${skill}`}
                            onClick={() =>
                              onRemoveSkillFromTeam(activeTeam.id, skill)
                            }
                          >
                            &times;
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                  {activeRole === 'Student' && (
                    <form
                      className="inline-form-row"
                      style={{ marginTop: '10px' }}
                      onSubmit={handleAddSkill}
                    >
                      <input
                        type="text"
                        placeholder="Add skill (e.g., ROS, PyTorch, CAD)..."
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                      />
                      <button type="submit" className="btn btn-secondary btn-sm">
                        + Add Skill
                      </button>
                    </form>
                  )}
                </div>

                {/* Applications Table */}
                <div>
                  <div className="kpi-label" style={{ marginBottom: '8px' }}>
                    Challenge Applications ({activeTeamApps.length})
                  </div>
                  {activeTeamApps.length === 0 ? (
                    <p className="muted-text">
                      No applications submitted by this team yet.
                    </p>
                  ) : (
                    <div className="table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Challenge</th>
                            <th>Submitted</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeTeamApps.map((app) => {
                            const chl = challenges.find(
                              (c) => c.id === app.challengeId
                            );
                            return (
                              <tr key={app.id}>
                                <td>
                                  <span className="cell-primary">
                                    {chl ? chl.title : 'Challenge'}
                                  </span>
                                  <span className="cell-secondary">
                                    {app.proposal}
                                  </span>
                                </td>
                                <td className="mono-num">{app.submittedAt}</td>
                                <td>
                                  <span
                                    className={`status-label status-${app.status.toLowerCase()}`}
                                  >
                                    {app.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
