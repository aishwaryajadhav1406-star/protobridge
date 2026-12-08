
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { generateId, todayDateString } from '../utils/storage';

const STATUS_TABS = ['All', 'Pending', 'Approved', 'Returned', 'Rejected'];

const STATUS_RANK = {
  Pending: 0,
  Approved: 1,
  Returned: 2,
  Rejected: 3,
};

function formatDisplayDate(iso) {
  if (!iso) return '—';
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return iso;

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function windowsOverlap(fromA, untilA, fromB, untilB) {
  if (!fromA || !untilA || !fromB || !untilB) return false;
  return fromA <= untilB && fromB <= untilA;
}

function addDays(iso, days) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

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
  const formTitleId = useId();
  const purposeErrorId = useId();
  const dateErrorId = useId();
  const catalogErrorId = useId();

  const formRef = useRef(null);
  const purposeRef = useRef(null);
  const fromRef = useRef(null);

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [formError, setFormError] = useState('');

  const [resourceId, setResourceId] = useState(resources[0]?.id || '');
  const [teamId, setTeamId] = useState(teams[0]?.id || '');
  const [challengeId, setChallengeId] = useState(challenges[0]?.id || '');
  const [neededFrom, setNeededFrom] = useState(todayDateString());
  const [neededUntil, setNeededUntil] = useState(() =>
    addDays(todayDateString(), 14)
  );
  const [purpose, setPurpose] = useState('');

  const [notesById, setNotesById] = useState({});
  const [rejectConfirmId, setRejectConfirmId] = useState(null);

  const today = todayDateString();
  const canRequest = activeRole === 'Student';
  const canDecide = activeRole === 'College';
  const catalogReady = resources.length > 0 && teams.length > 0;

  const counts = useMemo(() => {
    const next = {
      All: requests.length,
      Pending: 0,
      Approved: 0,
      Returned: 0,
      Rejected: 0,
    };

    requests.forEach((req) => {
      if (next[req.status] !== undefined) next[req.status] += 1;
    });

    return next;
  }, [requests]);

  const overdueCount = useMemo(
    () =>
      requests.filter(
        (req) =>
          req.status === 'Approved' &&
          req.neededUntil &&
          req.neededUntil < today
      ).length,
    [requests, today]
  );

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return requests
      .filter((req) => statusFilter === 'All' || req.status === statusFilter)
      .filter((req) => {
        if (!query) return true;

        const resource = resources.find((item) => item.id === req.resourceId);
        const team = teams.find((item) => item.id === req.teamId);
        const challenge = challenges.find(
          (item) => item.id === req.challengeId
        );

        const haystack = [
          resource?.name,
          resource?.location,
          resource?.category,
          team?.name,
          team?.college,
          challenge?.title,
          req.purpose,
          req.decisionNote,
          req.status,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(query);
      })
      .slice()
      .sort((a, b) => {
        const rankDelta =
          (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9);

        if (rankDelta !== 0) return rankDelta;

        return String(b.requestedAt || '').localeCompare(
          String(a.requestedAt || '')
        );
      });
  }, [requests, statusFilter, searchQuery, resources, teams, challenges]);

  const selectedResource = resources.find(
    (item) => item.id === resourceId
  );

  const dateRangeInvalid = Boolean(
    neededFrom && neededUntil && neededUntil < neededFrom
  );

  const overlappingHold = requests.find(
    (req) =>
      req.resourceId === resourceId &&
      (req.status === 'Pending' || req.status === 'Approved') &&
      windowsOverlap(
        neededFrom,
        neededUntil || neededFrom,
        req.neededFrom,
        req.neededUntil
      )
  );

  useEffect(() => {
    if (!showRequestForm) return undefined;

    const title = formRef.current?.querySelector('h3');
    title?.focus();

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setShowRequestForm(false);
        setFormError('');
      }
    }

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showRequestForm]);

  function handleCreateSubmit(event) {
    event.preventDefault();

    if (!catalogReady) {
      setFormError(
        'Add at least one team and one equipment item before booking.'
      );
      return;
    }

    if (!resourceId || !teamId) {
      setFormError(
        'Choose both an equipment item and a student team.'
      );
      return;
    }

    if (!purpose.trim()) {
      setFormError(
        'Describe what prototype work this booking supports.'
      );
      purposeRef.current?.focus();
      return;
    }

    if (!neededFrom || !neededUntil || dateRangeInvalid) {
      setFormError(
        'Choose a start date and a return date on or after it.'
      );
      fromRef.current?.focus();
      return;
    }

    onCreateRequest({
      id: generateId('req'),
      resourceId,
      teamId,
      challengeId,
      purpose: purpose.trim(),
      neededFrom,
      neededUntil,
      status: 'Pending',
      decisionNote: '',
      requestedAt: today,
    });

    setPurpose('');
    setNeededFrom(today);
    setNeededUntil(addDays(today, 14));
    setFormError('');
    setShowRequestForm(false);
    setStatusFilter('Pending');
    setSearchQuery('');
  }

  function decide(requestId, nextStatus, fallbackNote) {
    const note =
      (notesById[requestId] || '').trim() || fallbackNote;

    onDecideRequest(requestId, nextStatus, note);

    setRejectConfirmId(null);

    setNotesById((prev) => {
      const next = { ...prev };
      delete next[requestId];
      return next;
    });
  }

  const resultLabel =
    filteredRequests.length === requests.length
      ? `${filteredRequests.length} request${filteredRequests.length === 1 ? '' : 's'}`
      : `${filteredRequests.length} of ${requests.length} requests`;

  return (
    <section
      className="module-section resource-requests-page"
      aria-labelledby="requests-heading"
    >
      {/* HEADER */}
      <div className="page-header">
        <div>
          <span className="section-eyebrow">BOOKING MANAGEMENT</span>

          <h2 className="page-title" id="requests-heading">
            Resource Requests
          </h2>

          <p className="page-subtitle">
            {canDecide
              ? 'Review equipment bookings, manage approvals and track returns.'
              : canRequest
                ? 'Request lab equipment for your next prototype or project sprint.'
                : 'Monitor equipment bookings made by student project teams.'}
          </p>
        </div>

        <div className="page-actions">
          {canRequest ? (
            <button
              type="button"
              className="btn btn-primary"
              aria-expanded={showRequestForm}
              aria-controls="equipment-request-form"
              disabled={!catalogReady}
              onClick={() => {
                setShowRequestForm((open) => !open);
                setFormError('');
              }}
            >
              {showRequestForm ? 'Close Form' : '+ New Request'}
            </button>
          ) : canDecide ? (
            <span className="role-callout">
              {counts.Pending === 0
                ? 'No pending approvals'
                : `${counts.Pending} booking${counts.Pending === 1 ? '' : 's'} awaiting review`}
            </span>
          ) : (
            <div className="role-callout">
              <span>Approvals are managed by college coordinators.</span>
              <button
                type="button"
                className="btn-link"
                onClick={() => onSwitchRole('College')}
              >
                Switch to College
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SUMMARY STATISTICS */}
      <div className="request-overview">
        <div className="request-overview-heading">
          <div>
            <span className="section-eyebrow">REQUEST OVERVIEW</span>
            <h3>Booking Activity</h3>
          </div>

          <span className="request-total">
            {requests.length} total bookings
          </span>
        </div>

        <div className="request-stats">
          <button
            type="button"
            className={`request-stat ${statusFilter === 'Pending' ? 'selected' : ''}`}
            onClick={() =>
              setStatusFilter((current) =>
                current === 'Pending' ? 'All' : 'Pending'
              )
            }
          >
            <span>Awaiting Decision</span>
            <strong>{counts.Pending}</strong>
            <small>Needs coordinator review</small>
          </button>

          <button
            type="button"
            className={`request-stat ${statusFilter === 'Approved' ? 'selected' : ''}`}
            onClick={() =>
              setStatusFilter((current) =>
                current === 'Approved' ? 'All' : 'Approved'
              )
            }
          >
            <span>Approved</span>
            <strong>{counts.Approved}</strong>
            <small>Equipment checked out</small>
          </button>

          <button
            type="button"
            className={`request-stat ${statusFilter === 'Returned' ? 'selected' : ''}`}
            onClick={() =>
              setStatusFilter((current) =>
                current === 'Returned' ? 'All' : 'Returned'
              )
            }
          >
            <span>Returned</span>
            <strong>{counts.Returned}</strong>
            <small>Bookings completed</small>
          </button>

          <button
            type="button"
            className={`request-stat ${statusFilter === 'Rejected' ? 'selected' : ''}`}
            onClick={() =>
              setStatusFilter((current) =>
                current === 'Rejected' ? 'All' : 'Rejected'
              )
            }
          >
            <span>Rejected</span>
            <strong>{counts.Rejected}</strong>
            <small>Not approved</small>
          </button>
        </div>

        {overdueCount > 0 && (
          <div className="request-overdue-banner">
            <strong>{overdueCount} overdue booking(s)</strong>
            <span>Some approved equipment has passed its return date.</span>
            <button
              type="button"
              onClick={() => setStatusFilter('Approved')}
            >
              Review bookings
            </button>
          </div>
        )}
      </div>

      {/* NEW REQUEST FORM */}
      {showRequestForm && canRequest && (
        <form
          id="equipment-request-form"
          ref={formRef}
          className="panel panel-pad request-create-form"
          onSubmit={handleCreateSubmit}
          aria-labelledby={formTitleId}
          noValidate
        >
          <div className="request-form-header">
            <div>
              <span className="section-eyebrow">NEW BOOKING</span>
              <h3
                className="panel-title request-form-title"
                id={formTitleId}
                tabIndex={-1}
              >
                Submit Equipment Request
              </h3>
              <p className="muted-text">
                Provide the project details and booking period.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setShowRequestForm(false);
                setFormError('');
              }}
            >
              Close
            </button>
          </div>

          {!catalogReady && (
            <p className="field-error" id={catalogErrorId} role="alert">
              This workspace has no teams or equipment to book yet.
            </p>
          )}

          {formError && (
            <p className="field-error" role="alert">
              {formError}
            </p>
          )}

          <div className="form-grid">
            <label className="form-field">
              <span>Equipment Item</span>
              <select
                value={resourceId}
                onChange={(event) => setResourceId(event.target.value)}
                required
                disabled={!resources.length}
              >
                {resources.length === 0 && (
                  <option value="">No equipment listed</option>
                )}

                {resources.map((res) => (
                  <option key={res.id} value={res.id}>
                    {res.name} ({res.availability})
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Student Team</span>
              <select
                value={teamId}
                onChange={(event) => setTeamId(event.target.value)}
                required
                disabled={!teams.length}
              >
                {teams.length === 0 && (
                  <option value="">No teams yet</option>
                )}

                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Related Challenge</span>
              <select
                value={challengeId}
                onChange={(event) => setChallengeId(event.target.value)}
              >
                <option value="">General prototyping</option>

                {challenges.map((challenge) => (
                  <option key={challenge.id} value={challenge.id}>
                    {challenge.title}
                  </option>
                ))}
              </select>
            </label>

            <div className="form-field">
              <span>Booking Period</span>

              <div className="request-date-pair">
                <label>
                  <span className="sr-only">Needed from</span>
                  <input
                    ref={fromRef}
                    type="date"
                    value={neededFrom}
                    aria-invalid={dateRangeInvalid || undefined}
                    aria-describedby={
                      dateRangeInvalid ? dateErrorId : undefined
                    }
                    onChange={(event) => {
                      setNeededFrom(event.target.value);
                      setFormError('');
                    }}
                  />
                </label>

                <span className="request-date-sep">to</span>

                <label>
                  <span className="sr-only">Needed until</span>
                  <input
                    type="date"
                    value={neededUntil}
                    min={neededFrom || undefined}
                    aria-invalid={dateRangeInvalid || undefined}
                    aria-describedby={
                      dateRangeInvalid ? dateErrorId : undefined
                    }
                    onChange={(event) => {
                      setNeededUntil(event.target.value);
                      setFormError('');
                    }}
                  />
                </label>
              </div>

              {dateRangeInvalid && (
                <span className="field-error" id={dateErrorId}>
                  Return date must be on or after the start date.
                </span>
              )}
            </div>

            <label
              className={`form-field full-width ${
                formError && !purpose.trim() ? 'has-error' : ''
              }`}
            >
              <span>Purpose and Safety Plan</span>

              <textarea
                ref={purposeRef}
                rows="3"
                required
                placeholder="Explain the prototype milestone, equipment usage and return plan..."
                value={purpose}
                aria-invalid={
                  Boolean(formError && !purpose.trim()) || undefined
                }
                aria-describedby={
                  formError && !purpose.trim()
                    ? purposeErrorId
                    : undefined
                }
                onChange={(event) => {
                  setPurpose(event.target.value);
                  setFormError('');
                }}
              />

              {formError && !purpose.trim() && (
                <span className="field-error" id={purposeErrorId}>
                  {formError}
                </span>
              )}
            </label>
          </div>

          {selectedResource &&
            selectedResource.availability !== 'Available' && (
              <p className="request-warning" role="status">
                {selectedResource.name} is currently marked{' '}
                {selectedResource.availability}. The coordinator will see
                this status when reviewing your request.
              </p>
            )}

          {overlappingHold && !dateRangeInvalid && neededFrom && (
            <p className="request-warning" role="status">
              Another {overlappingHold.status.toLowerCase()} booking overlaps
              this period (
              {formatDisplayDate(overlappingHold.neededFrom)} –{' '}
              {formatDisplayDate(overlappingHold.neededUntil)}).
            </p>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!catalogReady || dateRangeInvalid}
            >
              Submit Request
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setShowRequestForm(false);
                setFormError('');
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* SEARCH AND STATUS FILTERS */}
      <div className="request-filter-heading">
        <div>
          <span className="section-eyebrow">BOOKING DIRECTORY</span>
          <h3>All Requests</h3>
        </div>

        <span>{resultLabel}</span>
      </div>

      <div className="panel filter-toolbar request-filter-toolbar">
        <label className="search-field">
          <span className="sr-only">Search requests</span>
          <input
            type="search"
            className="search-box"
            placeholder="Search equipment, team or project..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>

        <div className="status-tabs" role="radiogroup" aria-label="Filter by status">
          {STATUS_TABS.map((status) => (
            <button
              key={status}
              type="button"
              role="radio"
              aria-checked={statusFilter === status}
              className={`status-tab-btn ${
                statusFilter === status ? 'active' : ''
              }`}
              onClick={() => setStatusFilter(status)}
            >
              <span>{status}</span>
              <span className="mono-num">({counts[status] ?? 0})</span>
            </button>
          ))}
        </div>
      </div>

      <p className="request-result-count" aria-live="polite">
        {resultLabel}
        {searchQuery.trim()
          ? ` matching “${searchQuery.trim()}”`
          : ''}
        {statusFilter !== 'All' ? ` · ${statusFilter}` : ''}
      </p>

      {/* EMPTY STATE */}
      {filteredRequests.length === 0 ? (
        <div className="panel empty-state request-empty-state">
          {requests.length === 0 ? (
            <>
              <span className="section-eyebrow">NO BOOKINGS YET</span>
              <p className="empty-title">No equipment requests yet</p>
              <p>
                {canRequest
                  ? 'Reserve a tool when your prototype needs lab equipment.'
                  : 'Student team bookings will appear here.'}
              </p>

              {canRequest && catalogReady && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowRequestForm(true)}
                >
                  + New Request
                </button>
              )}
            </>
          ) : (
            <>
              <p className="empty-title">No matching requests</p>
              <p>
                Change your search or status filter to see more bookings.
              </p>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setStatusFilter('All');
                  setSearchQuery('');
                }}
              >
                Show All Requests
              </button>
            </>
          )}
        </div>
      ) : (
        /* REQUEST CARDS */
        <div className="request-ledger">
          {filteredRequests.map((req) => {
            const resource = resources.find(
              (item) => item.id === req.resourceId
            );

            const team = teams.find(
              (item) => item.id === req.teamId
            );

            const challenge = challenges.find(
              (item) => item.id === req.challengeId
            );

            const equipmentName = resource
              ? resource.name
              : 'Removed equipment';

            const isOverdue =
              req.status === 'Approved' &&
              req.neededUntil &&
              req.neededUntil < today;

            const noteValue = notesById[req.id] || '';
            const noteFieldId = `decision-note-${req.id}`;

            return (
              <article
                key={req.id}
                className={`request-card${demoFocusId === req.id ? ' is-demo-focus' : ''}${
                  isOverdue ? ' is-overdue' : ''
                }`}
                aria-labelledby={`request-title-${req.id}`}
              >
                <header className="request-card-head">
                  <div>
                    <span className="request-card-category">
                      {resource?.category || 'Equipment booking'}
                    </span>

                    <h3
                      className="request-card-title"
                      id={`request-title-${req.id}`}
                    >
                      {equipmentName}
                    </h3>

                    <p className="cell-secondary">
                      {resource
                        ? resource.location
                        : 'Location unavailable'}
                    </p>
                  </div>

                  <span
                    className={`status-label status-${req.status.toLowerCase()}`}
                  >
                    {req.status}
                  </span>
                </header>

                <div className="request-card-main">
                  <div className="request-facts">
                    <div>
                      <span>REQUESTING TEAM</span>
                      <strong>
                        {team ? team.name : 'Unknown team'}
                      </strong>
                    </div>

                    <div>
                      <span>RELATED CHALLENGE</span>
                      <strong>
                        {challenge
                          ? challenge.title
                          : 'General prototyping'}
                      </strong>
                    </div>

                    <div>
                      <span>BOOKING PERIOD</span>
                      <strong>
                        {formatDisplayDate(req.neededFrom)} –{' '}
                        {formatDisplayDate(req.neededUntil)}
                      </strong>
                    </div>

                    <div>
                      <span>REQUESTED ON</span>
                      <strong>{formatDisplayDate(req.requestedAt)}</strong>
                    </div>
                  </div>

                  <div className="request-purpose-block">
                    <span>PURPOSE</span>
                    <p className="request-purpose">{req.purpose}</p>
                  </div>
                </div>

                {req.decisionNote && (
                  <div className="request-note">
                    <strong>Coordinator Note</strong>
                    <p>{req.decisionNote}</p>
                  </div>
                )}

                {isOverdue && (
                  <p className="request-warning" role="status">
                    Return date was {formatDisplayDate(req.neededUntil)}.
                    Check this item back in or extend the booking.
                  </p>
                )}

                {req.status === 'Pending' &&
                  resource &&
                  resource.availability !== 'Available' && (
                    <p className="request-warning" role="status">
                      Listed availability is {resource.availability}.
                      Confirm the equipment is free before approving.
                    </p>
                  )}

                {/* COLLEGE DECISION CONTROLS */}
                {canDecide && req.status === 'Pending' && (
                  <div
                    className="request-decision"
                    role="group"
                    aria-label={`Decision for ${equipmentName}`}
                  >
                    <label className="form-field" htmlFor={noteFieldId}>
                      <span>Coordinator Note</span>

                      <textarea
                        id={noteFieldId}
                        rows="2"
                        placeholder="Optional feedback for the student team..."
                        value={noteValue}
                        onChange={(event) =>
                          setNotesById((prev) => ({
                            ...prev,
                            [req.id]: event.target.value,
                          }))
                        }
                      />
                    </label>

                    {rejectConfirmId === req.id ? (
                      <div
                        className="confirm-bar"
                        role="group"
                        aria-label={`Confirm rejection of ${equipmentName}`}
                      >
                        <span>Reject this booking?</span>

                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            decide(
                              req.id,
                              'Rejected',
                              'Rejected due to scheduling conflict.'
                            )
                          }
                        >
                          Confirm Reject
                        </button>

                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setRejectConfirmId(null)}
                        >
                          Keep Pending
                        </button>
                      </div>
                    ) : (
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            decide(
                              req.id,
                              'Approved',
                              'Approved by College Coordinator.'
                            )
                          }
                        >
                          Approve Request
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setRejectConfirmId(req.id)}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* RETURN CONTROL */}
                {canDecide && req.status === 'Approved' && (
                  <div className="request-return-action">
                    <div>
                      <strong>Equipment currently checked out</strong>
                      <span>
                        Mark it returned when the team completes its work.
                      </span>
                    </div>

                    <button
                      type="button"
                      className="btn btn-teal btn-sm"
                      onClick={() =>
                        decide(
                          req.id,
                          'Returned',
                          req.decisionNote || 'Equipment checked back in.'
                        )
                      }
                    >
                      Mark Returned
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
