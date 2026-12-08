import { useState } from 'react';
import { generateId, todayDateString } from '../utils/storage';

const STATUS_TABS = ['All', 'Pending', 'Approved', 'Returned', 'Rejected'];

export default function ResourceRequests({
  activeRole,
  onSwitchRole,
  requests,
  resources,
  teams,
  challenges,
  demoFocusId,
  onCreateRequest,
  onDecideRequest,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [showRequestForm, setShowRequestForm] = useState(false);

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

  function countForStatus(status) {
    if (status === 'All') return requests.length;
    return requests.filter((r) => r.status === status).length;
  }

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
      <div className="page-header">
        <div>
          <h2 className="page-title">Resource Requests</h2>
          <p className="page-subtitle">
            Equipment booking ledger for student prototype sprints and college coordinator approvals.
          </p>
        </div>

        <div className="page-actions">
          {activeRole === 'Student' ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowRequestForm((prev) => !prev)}
            >
              {showRequestForm ? 'Close Form' : '+ New Equipment Request'}
            </button>
          ) : activeRole !== 'College' ? (
            <div className="role-callout">
              <span>College role approves or rejects bookings.</span>
              <button
                type="button"
                className="btn-link"
                onClick={() => onSwitchRole('College')}
              >
                Switch to College
              </button>
            </div>
          ) : (
            <span className="role-callout">
              College Coordinator Mode: Review pending requests below.
            </span>
          )}
        </div>
      </div>

      {showRequestForm && activeRole === 'Student' && (
        <form className="panel panel-pad" onSubmit={handleCreateSubmit}>
          <h3 className="panel-title" style={{ marginBottom: '14px' }}>
            Submit Lab Equipment Request
          </h3>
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
            <button type="submit" className="btn btn-primary">
              Submit Request
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowRequestForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="panel filter-toolbar">
        <span className="kpi-label">Status Filter:</span>
        <div className="status-tabs">
          {STATUS_TABS.map((status) => (
            <button
              key={status}
              type="button"
              className={`status-tab-btn ${
                statusFilter === status ? 'active' : ''
              }`}
              onClick={() => setStatusFilter(status)}
            >
              <span>{status}</span>
              <span className="mono-num">({countForStatus(status)})</span>
            </button>
          ))}
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="panel empty-state">
          <p>No equipment requests with status "{statusFilter}".</p>
          {statusFilter !== 'All' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setStatusFilter('All')}
            >
              Show All Requests
            </button>
          )}
        </div>
      ) : (
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              Reservation Ledger ({filteredRequests.length})
            </h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Equipment &amp; Location</th>
                  <th>Team &amp; Challenge</th>
                  <th>Booking Window</th>
                  <th>Purpose &amp; Notes</th>
                  <th>Status</th>
                  {activeRole === 'College' && <th>Coordinator Decision</th>}
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req) => {
                  const resource = resources.find(
                    (r) => r.id === req.resourceId
                  );
                  const team = teams.find((t) => t.id === req.teamId);
                  const challenge = challenges.find(
                    (c) => c.id === req.challengeId
                  );

                  return (
                    <tr
                      key={req.id}
                      className={
                        demoFocusId === req.id ? 'demo-focus-row' : ''
                      }
                    >
                      <td>
                        <span className="cell-primary">
                          {resource ? resource.name : 'Equipment Item'}
                        </span>
                        <span className="cell-secondary">
                          {resource ? resource.location : 'Campus Lab'}
                        </span>
                      </td>
                      <td>
                        <span className="cell-primary">
                          {team ? team.name : 'Student Team'}
                        </span>
                        <span className="cell-secondary">
                          {challenge ? challenge.title : 'General Prototyping'}
                        </span>
                      </td>
                      <td>
                        <span className="mono-num">{req.neededFrom}</span>
                        <span className="cell-secondary mono-num">
                          to {req.neededUntil}
                        </span>
                      </td>
                      <td style={{ maxWidth: '300px' }}>
                        <span>{req.purpose}</span>
                        {req.decisionNote && (
                          <span className="cell-secondary">
                            <strong>Note:</strong> {req.decisionNote}
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`status-label status-${req.status.toLowerCase()}`}
                        >
                          {req.status}
                        </span>
                      </td>

                      {activeRole === 'College' && (
                        <td style={{ minWidth: '230px' }}>
                          {req.status === 'Pending' && (
                            <div className="chart-list" style={{ gap: '8px' }}>
                              <input
                                type="text"
                                placeholder="Decision note (optional)..."
                                value={notesById[req.id] || ''}
                                onChange={(e) =>
                                  setNotesById({
                                    ...notesById,
                                    [req.id]: e.target.value,
                                  })
                                }
                              />
                              <div className="row-actions">
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() =>
                                    onDecideRequest(
                                      req.id,
                                      'Approved',
                                      notesById[req.id] ||
                                        'Approved by College Coordinator.'
                                    )
                                  }
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-outline btn-sm"
                                  onClick={() =>
                                    onDecideRequest(
                                      req.id,
                                      'Rejected',
                                      notesById[req.id] ||
                                        'Rejected due to scheduling conflict.'
                                    )
                                  }
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          )}

                          {req.status === 'Approved' && (
                            <button
                              type="button"
                              className="btn btn-teal btn-sm"
                              onClick={() =>
                                onDecideRequest(
                                  req.id,
                                  'Returned',
                                  req.decisionNote ||
                                    'Equipment checked back in.'
                                )
                              }
                            >
                              Mark Returned
                            </button>
                          )}

                          {(req.status === 'Returned' ||
                            req.status === 'Rejected') && (
                            <span className="muted-text">Closed</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
