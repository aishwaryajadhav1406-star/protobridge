import { useState } from 'react';
import { generateId, todayDateString } from '../utils/storage';

export default function ResourceRequests({
  activeRole,
  onSwitchRole,
  requests,
  resources,
  teams,
  challenges,
  onCreateRequest,
  onDecideRequest,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [showRequestForm, setShowRequestForm] = useState(false);

  // New request form state (for Student role)
  const [resourceId, setResourceId] = useState(resources[0]?.id || '');
  const [teamId, setTeamId] = useState(teams[0]?.id || '');
  const [challengeId, setChallengeId] = useState(challenges[0]?.id || '');
  const [neededFrom, setNeededFrom] = useState(todayDateString());
  const [neededUntil, setNeededUntil] = useState('2026-04-15');
  const [purpose, setPurpose] = useState('');

  // College decision notes keyed by request ID
  const [notesById, setNotesById] = useState({});

  const filteredRequests = requests.filter(
    (req) => statusFilter === 'All' || req.status === statusFilter
  );

  function handleCreateSubmit(e) {
    e.preventDefault();
    if (!resourceId || !teamId || !purpose.trim()) return;

    onCreateRequest({
      id: generateId('req'),
      resourceId,
      teamId,
      challengeId,
      purpose: purpose.trim(),
      neededFrom: neededFrom || todayDateString(),
      neededUntil: neededUntil || '2026-04-30',
      status: 'Pending',
      decisionNote: '',
      requestedAt: todayDateString(),
    });

    setPurpose('');
    setShowRequestForm(false);
  }

  return (
    <section className="module-section">
      <div className="section-header">
        <div>
          <h2>Resource Requests</h2>
          <p className="section-subtitle">
            Students submit equipment reservation requests; college coordinators approve, reject, or log returns.
          </p>
        </div>

        {activeRole === 'Student' ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowRequestForm(!showRequestForm)}
          >
            {showRequestForm ? 'Close Form' : '+ New Equipment Request'}
          </button>
        ) : activeRole !== 'College' ? (
          <div className="role-hint-pill">
            <span>College role approves/rejects requests.</span>
            <button
              type="button"
              className="btn-link"
              onClick={() => onSwitchRole('College')}
            >
              Switch to College
            </button>
          </div>
        ) : (
          <span className="role-hint-pill">
            College Coordinator Mode: Review pending equipment bookings below.
          </span>
        )}
      </div>

      {showRequestForm && activeRole === 'Student' && (
        <form className="card form-card" onSubmit={handleCreateSubmit}>
          <h3>Request Lab Equipment</h3>
          <div className="form-grid">
            <label className="form-field">
              <span>Equipment Item *</span>
              <select
                value={resourceId}
                onChange={(e) => setResourceId(e.target.value)}
              >
                {resources.map((res) => (
                  <option key={res.id} value={res.id}>
                    {res.name} ({res.availability})
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Student Team *</span>
              <select
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
              >
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Challenge</span>
              <select
                value={challengeId}
                onChange={(e) => setChallengeId(e.target.value)}
              >
                {challenges.map((chl) => (
                  <option key={chl.id} value={chl.id}>
                    {chl.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Needed From</span>
              <input
                type="date"
                value={neededFrom}
                onChange={(e) => setNeededFrom(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Needed Until</span>
              <input
                type="date"
                value={neededUntil}
                onChange={(e) => setNeededUntil(e.target.value)}
              />
            </label>

            <label className="form-field full-width">
              <span>Purpose &amp; Safety Plan *</span>
              <textarea
                rows="2"
                required
                placeholder="Explain what prototype milestone this equipment supports..."
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              Submit Request
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowRequestForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="filter-bar card">
        <span className="filter-label">Filter by Request Status:</span>
        {['All', 'Pending', 'Approved', 'Rejected', 'Returned'].map((st) => (
          <button
            key={st}
            type="button"
            className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {filteredRequests.length === 0 ? (
        <div className="card empty-state">
          <p>No resource requests in this status.</p>
        </div>
      ) : (
        <div className="stack-list">
          {filteredRequests.map((req) => {
            const resource = resources.find((r) => r.id === req.resourceId);
            const team = teams.find((t) => t.id === req.teamId);
            const challenge = challenges.find((c) => c.id === req.challengeId);

            return (
              <article key={req.id} className="card request-card">
                <div className="request-header">
                  <div>
                    <h3>{resource ? resource.name : 'Equipment Item'}</h3>
                    <p className="card-org">
                      Requested by <strong>{team ? team.name : 'Team'}</strong>
                      {challenge ? ` for "${challenge.title}"` : ''}
                    </p>
                  </div>
                  <span
                    className={`status-pill status-${req.status.toLowerCase()}`}
                  >
                    {req.status}
                  </span>
                </div>

                <p className="card-desc">{req.purpose}</p>

                <div className="detail-rows">
                  <div>
                    <strong>Booking Window:</strong> {req.neededFrom} to{' '}
                    {req.neededUntil}
                  </div>
                  <div>
                    <strong>Requested On:</strong> {req.requestedAt}
                  </div>
                  {resource && (
                    <div>
                      <strong>Location:</strong> {resource.location}
                    </div>
                  )}
                </div>

                {req.decisionNote && (
                  <div className="note-box">
                    <strong>Coordinator Note:</strong> {req.decisionNote}
                  </div>
                )}

                {activeRole === 'College' && req.status === 'Pending' && (
                  <div className="decision-panel">
                    <input
                      type="text"
                      placeholder="Optional approval or rejection note..."
                      value={notesById[req.id] || ''}
                      onChange={(e) =>
                        setNotesById({ ...notesById, [req.id]: e.target.value })
                      }
                    />
                    <div className="inline-actions">
                      <button
                        type="button"
                        className="btn-success"
                        onClick={() =>
                          onDecideRequest(
                            req.id,
                            'Approved',
                            notesById[req.id] || 'Approved by College Coordinator.'
                          )
                        }
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() =>
                          onDecideRequest(
                            req.id,
                            'Rejected',
                            notesById[req.id] || 'Rejected due to scheduling conflict.'
                          )
                        }
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}

                {activeRole === 'College' && req.status === 'Approved' && (
                  <div className="card-footer-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() =>
                        onDecideRequest(
                          req.id,
                          'Returned',
                          req.decisionNote || 'Equipment checked back in.'
                        )
                      }
                    >
                      Mark Equipment Returned
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
