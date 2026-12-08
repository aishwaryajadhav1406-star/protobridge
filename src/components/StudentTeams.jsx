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
  onCreateTeam,
  onAddSkillToTeam,
  onRemoveSkillFromTeam,
  onAddMemberToTeam,
  onSubmitApplication,
}) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [teamForm, setTeamForm] = useState(EMPTY_TEAM);

  // Inline inputs keyed by team ID
  const [skillInputs, setSkillInputs] = useState({});
  const [memberInputs, setMemberInputs] = useState({});
  const [applyOpenTeamId, setApplyOpenTeamId] = useState(null);
  const [applyChallengeId, setApplyChallengeId] = useState(
    challenges[0]?.id || ''
  );
  const [applyProposal, setApplyProposal] = useState('');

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

    onCreateTeam({
      id: generateId('team'),
      name: teamForm.name.trim(),
      college: teamForm.college.trim(),
      leadName: teamForm.leadName.trim() || parsedMembers[0] || 'Team Lead',
      members: parsedMembers,
      skills: parsedSkills,
      bio: teamForm.bio.trim() || 'Student engineering & prototyping team.',
      createdAt: todayDateString(),
    });

    setTeamForm(EMPTY_TEAM);
    setShowCreateForm(false);
  }

  function handleAddSkill(e, teamId) {
    e.preventDefault();
    const skill = (skillInputs[teamId] || '').trim();
    if (!skill) return;
    onAddSkillToTeam(teamId, skill);
    setSkillInputs({ ...skillInputs, [teamId]: '' });
  }

  function handleAddMember(e, teamId) {
    e.preventDefault();
    const member = (memberInputs[teamId] || '').trim();
    if (!member) return;
    onAddMemberToTeam(teamId, member);
    setMemberInputs({ ...memberInputs, [teamId]: '' });
  }

  function handleOpenApply(teamId) {
    setApplyOpenTeamId(teamId);
    const openChallenge =
      challenges.find((c) => c.status !== 'Completed') || challenges[0];
    setApplyChallengeId(openChallenge?.id || '');
    setApplyProposal('');
  }

  function handleApplySubmit(e, teamId) {
    e.preventDefault();
    if (!applyChallengeId || !applyProposal.trim()) return;
    onSubmitApplication({
      id: generateId('app'),
      challengeId: applyChallengeId,
      teamId,
      proposal: applyProposal.trim(),
      status: 'Pending',
      submittedAt: todayDateString(),
    });
    setApplyOpenTeamId(null);
    setApplyProposal('');
  }

  return (
    <section className="module-section">
      <div className="section-header">
        <div>
          <h2>Student Teams</h2>
          <p className="section-subtitle">
            Create multidisciplinary campus teams, manage verified skills, and apply for industry challenges.
          </p>
        </div>

        {activeRole === 'Student' ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            {showCreateForm ? 'Close Form' : '+ Create Student Team'}
          </button>
        ) : (
          <div className="role-hint-pill">
            <span>Student role creates teams &amp; submits applications.</span>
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

      {showCreateForm && activeRole === 'Student' && (
        <form className="card form-card" onSubmit={handleCreateSubmit}>
          <h3>Register a New Student Team</h3>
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
            <button type="submit" className="btn-primary">
              Create Team
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowCreateForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="cards-grid">
        {teams.map((team) => {
          const teamApps = applications.filter((a) => a.teamId === team.id);

          return (
            <article key={team.id} className="card team-card">
              <div className="card-top-row">
                <span className="meta-chip">{team.college}</span>
                <span className="meta-chip">{team.members.length} members</span>
              </div>

              <h3>{team.name}</h3>
              <p className="card-org">Lead: {team.leadName}</p>
              <p className="card-desc">{team.bio}</p>

              <div className="subpanel">
                <strong>Members ({team.members.length})</strong>
                <div className="tag-group">
                  {team.members.map((member) => (
                    <span key={member} className="tag">
                      {member}
                    </span>
                  ))}
                </div>

                {activeRole === 'Student' && (
                  <form
                    className="inline-add-row"
                    onSubmit={(e) => handleAddMember(e, team.id)}
                  >
                    <input
                      type="text"
                      placeholder="Add member name..."
                      value={memberInputs[team.id] || ''}
                      onChange={(e) =>
                        setMemberInputs({
                          ...memberInputs,
                          [team.id]: e.target.value,
                        })
                      }
                    />
                    <button type="submit" className="btn-small">
                      + Member
                    </button>
                  </form>
                )}
              </div>

              <div className="subpanel">
                <strong>Technical Skills ({team.skills.length})</strong>
                <div className="tag-group">
                  {team.skills.map((skill) => (
                    <span key={skill} className="tag tag-skill">
                      {skill}
                      {activeRole === 'Student' && (
                        <button
                          type="button"
                          className="tag-remove"
                          title={`Remove ${skill}`}
                          onClick={() => onRemoveSkillFromTeam(team.id, skill)}
                        >
                          &times;
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {activeRole === 'Student' && (
                  <form
                    className="inline-add-row"
                    onSubmit={(e) => handleAddSkill(e, team.id)}
                  >
                    <input
                      type="text"
                      placeholder="Add skill (e.g., ROS, PyTorch)..."
                      value={skillInputs[team.id] || ''}
                      onChange={(e) =>
                        setSkillInputs({
                          ...skillInputs,
                          [team.id]: e.target.value,
                        })
                      }
                    />
                    <button type="submit" className="btn-small">
                      + Add Skill
                    </button>
                  </form>
                )}
              </div>

              <div className="subpanel">
                <strong>Challenge Applications ({teamApps.length})</strong>
                {teamApps.length === 0 ? (
                  <p className="muted-text">No applications submitted yet.</p>
                ) : (
                  <ul className="mini-list">
                    {teamApps.map((app) => {
                      const chl = challenges.find(
                        (c) => c.id === app.challengeId
                      );
                      return (
                        <li key={app.id} className="mini-list-item">
                          <div className="mini-item-title">
                            <span>{chl ? chl.title : 'Challenge'}</span>
                            <span
                              className={`status-pill status-${app.status.toLowerCase()}`}
                            >
                              {app.status}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {activeRole === 'Student' && (
                <div className="card-footer-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() =>
                      applyOpenTeamId === team.id
                        ? setApplyOpenTeamId(null)
                        : handleOpenApply(team.id)
                    }
                  >
                    {applyOpenTeamId === team.id
                      ? 'Cancel Application'
                      : 'Apply to a Challenge'}
                  </button>
                </div>
              )}

              {activeRole === 'Student' && applyOpenTeamId === team.id && (
                <form
                  className="inline-subform"
                  onSubmit={(e) => handleApplySubmit(e, team.id)}
                >
                  <label className="form-field">
                    <span>Choose Industry Challenge</span>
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
                  <label className="form-field">
                    <span>Proposal Summary *</span>
                    <textarea
                      rows="2"
                      required
                      placeholder="Explain how your team skills fit this challenge..."
                      value={applyProposal}
                      onChange={(e) => setApplyProposal(e.target.value)}
                    />
                  </label>
                  <button type="submit" className="btn-primary">
                    Send Application
                  </button>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
