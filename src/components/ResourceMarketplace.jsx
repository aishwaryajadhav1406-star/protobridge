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

  // Student request drawer state
  const [requestingResource, setRequestingResource] = useState(null);
  const [reqTeamId, setReqTeamId] = useState(teams[0]?.id || '');
  const [reqChallengeId, setReqChallengeId] = useState(
    challenges[0]?.id || ''
  );
  const [reqPurpose, setReqPurpose] = useState('');
  const [reqFrom, setReqFrom] = useState(todayDateString());
  const [reqUntil, setReqUntil] = useState('2026-04-30');

  const canManageResources =
    activeRole === 'College' || activeRole === 'Industry';

  const filteredResources = resources.filter((res) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      res.name.toLowerCase().includes(query) ||
      res.specifications.toLowerCase().includes(query) ||
      res.ownerName.toLowerCase().includes(query) ||
      res.location.toLowerCase().includes(query);
    const matchesCategory =
      categoryFilter === 'All' || res.category === categoryFilter;
    const matchesOwner =
      ownerFilter === 'All' || res.ownerType === ownerFilter;
    const matchesAvailability =
      availabilityFilter === 'All' || res.availability === availabilityFilter;
    return (
      matchesSearch && matchesCategory && matchesOwner && matchesAvailability
    );
  });

  function handleAddSubmit(e) {
    e.preventDefault();
    if (!resourceForm.name.trim() || !resourceForm.specifications.trim()) return;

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
    setReqUntil('2026-04-30');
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
      neededUntil: reqUntil || '2026-04-30',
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
    <section className="module-section">
      <div className="page-header">
        <div>
          <h2 className="page-title">Resource Marketplace</h2>
          <p className="page-subtitle">
            Shared fabrication tools, test instruments, and compute kits across campus labs and industry partners.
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

      {showAddForm && canManageResources && (
        <form className="panel panel-pad" onSubmit={handleAddSubmit}>
          <h3 className="panel-title" style={{ marginBottom: '14px' }}>
            List Equipment ({activeRole} Owner)
          </h3>
          <div className="form-grid">
            <label className="form-field">
              <span>Equipment Name *</span>
              <input
                type="text"
                required
                placeholder="e.g., Saleae Logic Pro 8 Analyzer"
                value={resourceForm.name}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, name: e.target.value })
                }
              />
            </label>

            <label className="form-field">
              <span>Category</span>
              <select
                value={resourceForm.category}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, category: e.target.value })
                }
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Lab / Organization Name</span>
              <input
                type="text"
                placeholder={
                  activeRole === 'Industry'
                    ? 'e.g., Kinetix Manufacturing'
                    : 'e.g., Central Makerspace Lab'
                }
                value={resourceForm.ownerName}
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
                type="text"
                placeholder="e.g., Block C, Lab 202"
                value={resourceForm.location}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, location: e.target.value })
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
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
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
                <option value="Available">Available</option>
                <option value="In Use">In Use</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </label>

            <label className="form-field">
              <span>Quantity</span>
              <input
                type="number"
                min="1"
                value={resourceForm.quantity}
                onChange={(e) =>
                  setResourceForm({ ...resourceForm, quantity: e.target.value })
                }
              />
            </label>

            <label className="form-field full-width">
              <span>Technical Specifications *</span>
              <textarea
                rows="2"
                required
                placeholder="Include key specs (resolution, memory, voltage, supported materials)..."
                value={resourceForm.specifications}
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
            <button type="submit" className="btn btn-primary">
              Publish Equipment
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowAddForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Student Inline Request Panel */}
      {activeRole === 'Student' && requestingResource && (
        <form className="panel panel-pad" onSubmit={handleRequestSubmit}>
          <div className="roster-item-top" style={{ marginBottom: '12px' }}>
            <h3 className="panel-title">
              Request Equipment: {requestingResource.name}
            </h3>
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
              <span>Purpose &amp; Testing Plan *</span>
              <textarea
                rows="2"
                required
                placeholder="Briefly describe how your team will use this equipment..."
                value={reqPurpose}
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

      <div className="panel filter-toolbar">
        <input
          type="text"
          className="search-box"
          placeholder="Search equipment by name, specifications, lab, or location..."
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
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={ownerFilter}
          onChange={(e) => setOwnerFilter(e.target.value)}
          aria-label="Filter by owner type"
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

      {filteredResources.length === 0 ? (
        <div className="panel empty-state">
          <p>No equipment items match the selected filters.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={clearFilters}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              Equipment Inventory ({filteredResources.length})
            </h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Equipment &amp; Specifications</th>
                  <th>Category</th>
                  <th>Owner &amp; Location</th>
                  <th>Condition</th>
                  <th>Units</th>
                  <th>Availability</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredResources.map((res) => (
                  <tr key={res.id}>
                    <td>
                      <span className="cell-primary">{res.name}</span>
                      <span className="cell-secondary">
                        {res.specifications}
                      </span>
                    </td>
                    <td>
                      <span className="tech-tag teal">{res.category}</span>
                    </td>
                    <td>
                      <span className="cell-primary">
                        {res.ownerName} ({res.ownerType})
                      </span>
                      <span className="cell-secondary">{res.location}</span>
                    </td>
                    <td>{res.condition}</td>
                    <td className="mono-num">{res.quantity}</td>
                    <td>
                      {canManageResources ? (
                        <select
                          value={res.availability}
                          aria-label={`Availability for ${res.name}`}
                          onChange={(e) =>
                            onUpdateResourceStatus(res.id, e.target.value)
                          }
                          style={{ width: 'auto' }}
                        >
                          <option value="Available">Available</option>
                          <option value="In Use">In Use</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>
                      ) : (
                        <span
                          className={`status-label status-${res.availability
                            .toLowerCase()
                            .replace(/\s+/g, '-')}`}
                        >
                          {res.availability}
                        </span>
                      )}
                    </td>
                    <td>
                      {activeRole === 'Student' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={res.availability === 'Maintenance'}
                          onClick={() => handleOpenRequest(res)}
                        >
                          {res.availability === 'Maintenance'
                            ? 'Unavailable'
                            : 'Request'}
                        </button>
                      )}

                      {canManageResources &&
                        (confirmDeleteId === res.id ? (
                          <div className="confirm-bar">
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => {
                                onDeleteResource(res.id);
                                setConfirmDeleteId(null);
                              }}
                            >
                              Delete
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
                            onClick={() => setConfirmDeleteId(res.id)}
                          >
                            Remove
                          </button>
                        ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
