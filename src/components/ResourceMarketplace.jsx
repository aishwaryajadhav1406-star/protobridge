
import { useState } from 'react';
import { generateId, todayDateString } from '../utils/storage';

const CATEGORIES = [
  '3D Printing',
  'Electronics & IoT',
  'AI Compute',
  'Testing Lab',
  'Robotics',
];

const EMPTY_RESOURCE = {
  name: '',
  category: 'Electronics & IoT',
  ownerName: '',
  specifications: '',
  condition: 'Excellent',
  availability: 'Available',
  quantity: 1,
  location: '',
};

export default function ResourceMarketplace({
  activeRole,
  onSwitchRole,
  resources,
  teams,
  challenges,
  onSaveResource,
  onUpdateResourceStatus,
  onDeleteResource,
  onCreateRequest,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');

  const [showAddForm, setShowAddForm] = useState(false);
  const [resourceForm, setResourceForm] = useState(EMPTY_RESOURCE);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [requestingResource, setRequestingResource] = useState(null);
  const [reqTeamId, setReqTeamId] = useState(teams[0]?.id || '');
  const [reqChallengeId, setReqChallengeId] = useState(
    challenges[0]?.id || ''
  );
  const [reqPurpose, setReqPurpose] = useState('');
  const [reqFrom, setReqFrom] = useState(todayDateString());
  const [reqUntil, setReqUntil] = useState('2026-12-31');

  const canManageResources =
    activeRole === 'College' || activeRole === 'Industry';

  const filteredResources = resources.filter((res) => {
    const query = searchQuery.toLowerCase();

    const matchesSearch =
      res.name.toLowerCase().includes(query) ||
      res.specifications.toLowerCase().includes(query) ||
      res.ownerName.toLowerCase().includes(query) ||
      res.location.toLowerCase().includes(query);

    return (
      matchesSearch &&
      (categoryFilter === 'All' || res.category === categoryFilter) &&
      (ownerFilter === 'All' || res.ownerType === ownerFilter) &&
      (availabilityFilter === 'All' ||
        res.availability === availabilityFilter)
    );
  });

  const availableUnits = resources
    .filter((r) => r.availability === 'Available')
    .reduce((sum, r) => sum + Number(r.quantity || 0), 0);

  function handleAddSubmit(e) {
    e.preventDefault();

    if (!resourceForm.name.trim() ||
        !resourceForm.specifications.trim()) return;

    onSaveResource({
      id: generateId('res'),
      name: resourceForm.name.trim(),
      category: resourceForm.category,
      ownerType: activeRole === 'Industry' ? 'Industry' : 'College',
      ownerName:
        resourceForm.ownerName.trim() ||
        (activeRole === 'Industry'
          ? 'Industry Partner Lab'
          : 'Campus Innovation Lab'),
      specifications: resourceForm.specifications.trim(),
      condition: resourceForm.condition,
      availability: resourceForm.availability,
      quantity: Number(resourceForm.quantity) || 1,
      location: resourceForm.location.trim() || 'Main Engineering Block',
    });

    setResourceForm(EMPTY_RESOURCE);
    setShowAddForm(false);
  }

  function handleOpenRequest(res) {
    setRequestingResource(res);
    setReqTeamId(teams[0]?.id || '');
    setReqChallengeId(challenges[0]?.id || '');
    setReqPurpose('');
    setReqFrom(todayDateString());
    setReqUntil('2026-12-31');
  }

  function handleRequestSubmit(e) {
    e.preventDefault();

    if (!requestingResource || !reqTeamId || !reqPurpose.trim()) return;

    onCreateRequest({
      id: generateId('req'),
      resourceId: requestingResource.id,
      teamId: reqTeamId,
      challengeId: reqChallengeId,
      purpose: reqPurpose.trim(),
      neededFrom: reqFrom || todayDateString(),
      neededUntil: reqUntil || '2026-12-31',
      status: 'Pending',
      decisionNote: '',
      requestedAt: todayDateString(),
    });

    setRequestingResource(null);
    setReqPurpose('');
  }

  function clearFilters() {
    setSearchQuery('');
    setCategoryFilter('All');
    setOwnerFilter('All');
    setAvailabilityFilter('All');
  }

  return (
    <section className="module-section resource-marketplace">

      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <span className="section-eyebrow">SHARED INFRASTRUCTURE</span>
          <h2 className="page-title">Resource Marketplace</h2>
          <p className="page-subtitle">
            Discover equipment, facilities and technical resources
            shared by campus labs and industry partners.
          </p>
        </div>

        <div className="page-actions">
          {canManageResources ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowAddForm((prev) => !prev)}
            >
              {showAddForm ? 'Close Form' : '+ List New Equipment'}
            </button>
          ) : (
            <div className="role-callout">
              <span>College &amp; Industry roles list equipment.</span>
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

      {/* MARKETPLACE STATISTICS */}
      <div className="resource-stats">
        <div className="resource-stat">
          <span>Total Resources</span>
          <strong>{resources.length}</strong>
          <small>Listed equipment</small>
        </div>

        <div className="resource-stat">
          <span>Available Units</span>
          <strong>{availableUnits}</strong>
          <small>Ready to request</small>
        </div>

        <div className="resource-stat">
          <span>Categories</span>
          <strong>
            {new Set(resources.map((r) => r.category)).size}
          </strong>
          <small>Resource types</small>
        </div>

        <div className="resource-stat">
          <span>Industry Resources</span>
          <strong>
            {resources.filter((r) => r.ownerType === 'Industry').length}
          </strong>
          <small>Industry partner listings</small>
        </div>
      </div>

      {/* ADD RESOURCE FORM */}
      {showAddForm && canManageResources && (
        <form className="panel panel-pad resource-form"
          onSubmit={handleAddSubmit}
        >
          <h3 className="panel-title">List New Equipment</h3>
          <p className="page-subtitle">
            Add equipment details for students and project teams.
          </p>

          <div className="form-grid">
            <label className="form-field">
              <span>Equipment Name *</span>
              <input
                required
                value={resourceForm.name}
                placeholder="e.g. 3D Printer"
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    name: e.target.value,
                  })
                }
              />
            </label>

            <label className="form-field">
              <span>Category</span>
              <select
                value={resourceForm.category}
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    category: e.target.value,
                  })
                }
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat}>{cat}</option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Lab / Organization</span>
              <input
                value={resourceForm.ownerName}
                placeholder="Organization name"
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    ownerName: e.target.value,
                  })
                }
              />
            </label>

            <label className="form-field">
              <span>Location</span>
              <input
                value={resourceForm.location}
                placeholder="e.g. Block C, Lab 202"
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    location: e.target.value,
                  })
                }
              />
            </label>

            <label className="form-field">
              <span>Condition</span>
              <select
                value={resourceForm.condition}
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    condition: e.target.value,
                  })
                }
              >
                <option>Excellent</option>
                <option>Good</option>
                <option>Fair</option>
              </select>
            </label>

            <label className="form-field">
              <span>Availability</span>
              <select
                value={resourceForm.availability}
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    availability: e.target.value,
                  })
                }
              >
                <option>Available</option>
                <option>In Use</option>
                <option>Maintenance</option>
              </select>
            </label>

            <label className="form-field">
              <span>Quantity</span>
              <input
                type="number"
                min="1"
                value={resourceForm.quantity}
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    quantity: e.target.value,
                  })
                }
              />
            </label>

            <label className="form-field full-width">
              <span>Technical Specifications *</span>
              <textarea
                rows="3"
                required
                value={resourceForm.specifications}
                placeholder="Describe equipment specifications..."
                onChange={(e) =>
                  setResourceForm({
                    ...resourceForm,
                    specifications: e.target.value,
                  })
                }
              />
            </label>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit">
              Publish Equipment
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => setShowAddForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* STUDENT REQUEST FORM */}
      {activeRole === 'Student' && requestingResource && (
        <form
          className="panel panel-pad resource-form"
          onSubmit={handleRequestSubmit}
        >
          <div className="resource-request-heading">
            <div>
              <span className="section-eyebrow">EQUIPMENT BOOKING</span>
              <h3 className="panel-title">
                Request: {requestingResource.name}
              </h3>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setRequestingResource(null)}
            >
              Cancel
            </button>
          </div>

          <div className="form-grid">
            <label className="form-field">
              <span>Requesting Team</span>
              <select
                required
                value={reqTeamId}
                onChange={(e) => setReqTeamId(e.target.value)}
              >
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
                value={reqChallengeId}
                onChange={(e) => setReqChallengeId(e.target.value)}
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
                required
                value={reqFrom}
                onChange={(e) => setReqFrom(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Needed Until</span>
              <input
                type="date"
                required
                min={reqFrom}
                value={reqUntil}
                onChange={(e) => setReqUntil(e.target.value)}
              />
            </label>

            <label className="form-field full-width">
              <span>Purpose &amp; Testing Plan *</span>
              <textarea
                rows="3"
                required
                value={reqPurpose}
                placeholder="Explain how your team plans to use this equipment..."
                onChange={(e) => setReqPurpose(e.target.value)}
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Submit Resource Request
            </button>
          </div>
        </form>
      )}

      {/* SEARCH AND FILTERS */}
      <div className="resource-filter-section">
        <div className="resource-filter-heading">
          <div>
            <h3>Find Equipment</h3>
            <p>Search and filter shared resources.</p>
          </div>

          <button
            type="button"
            className="btn-link"
            onClick={clearFilters}
          >
            Reset Filters
          </button>
        </div>

        <div className="panel filter-toolbar">
          <input
            type="text"
            className="search-box"
            placeholder="Search by name, specifications, lab or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            aria-label="Filter by owner"
          >
            <option value="All">All Owners</option>
            <option value="College">College</option>
            <option value="Industry">Industry</option>
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            aria-label="Filter by availability"
          >
            <option value="All">All Availability</option>
            <option value="Available">Available</option>
            <option value="In Use">In Use</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* RESOURCE LISTINGS */}
      <div className="resource-listing-heading">
        <div>
          <span className="section-eyebrow">RESOURCE DIRECTORY</span>
          <h3>Available Equipment</h3>
        </div>
        <span>{filteredResources.length} results</span>
      </div>

      {filteredResources.length === 0 ? (
        <div className="panel empty-state">
          <h3>No resources found</h3>
          <p>Try changing your search or filters.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="resource-grid">
          {filteredResources.map((res) => (
            <article className="resource-card" key={res.id}>
              <div className="resource-card-top">
                <span className="resource-category">
                  {res.category}
                </span>

                <span
                  className={`status-label status-${res.availability
                    .toLowerCase()
                    .replace(/\s+/g, '-')}`}
                >
                  {res.availability}
                </span>
              </div>

              <h3>{res.name}</h3>
              <p className="resource-specs">
                {res.specifications}
              </p>

              <div className="resource-details">
                <div>
                  <span>PROVIDED BY</span>
                  <strong>{res.ownerName}</strong>
                </div>

                <div>
                  <span>LOCATION</span>
                  <strong>{res.location}</strong>
                </div>

                <div>
                  <span>CONDITION</span>
                  <strong>{res.condition}</strong>
                </div>

                <div>
                  <span>QUANTITY</span>
                  <strong>{res.quantity} units</strong>
                </div>
              </div>

              <div className="resource-card-footer">
                <span>{res.ownerType} Partner</span>

                {activeRole === 'Student' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={res.availability !== 'Available'}
                    onClick={() => handleOpenRequest(res)}
                  >
                    {res.availability === 'Available'
                      ? 'Request Resource'
                      : 'Unavailable'}
                  </button>
                )}

                {canManageResources && (
                  <div className="resource-manager-actions">
                    <select
                      value={res.availability}
                      aria-label={`Availability for ${res.name}`}
                      onChange={(e) =>
                        onUpdateResourceStatus(res.id, e.target.value)
                      }
                    >
                      <option>Available</option>
                      <option>In Use</option>
                      <option>Maintenance</option>
                    </select>

                    {confirmDeleteId === res.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            onDeleteResource(res.id);
                            setConfirmDeleteId(null);
                          }}
                        >
                          Confirm
                        </button>

                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => setConfirmDeleteId(res.id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
