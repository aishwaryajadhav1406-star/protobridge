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
  const [availabilityFilter, setAvailabilityFilter] = useState('All');

  const [showAddForm, setShowAddForm] = useState(false);
  const [resourceForm, setResourceForm] = useState(EMPTY_RESOURCE);

  // Student inline request form state
  const [requestingResourceId, setRequestingResourceId] = useState(null);
  const [reqTeamId, setReqTeamId] = useState(teams[0]?.id || '');
  const [reqChallengeId, setReqChallengeId] = useState(
    challenges[0]?.id || ''
  );
  const [reqPurpose, setReqPurpose] = useState('');
  const [reqFrom, setReqFrom] = useState(todayDateString());
  const [reqUntil, setReqUntil] = useState('');

  const canManageResources =
    activeRole === 'College' || activeRole === 'Industry';

  const filteredResources = resources.filter((res) => {
    const matchesSearch =
      res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.specifications.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.ownerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === 'All' || res.category === categoryFilter;
    const matchesAvailability =
      availabilityFilter === 'All' || res.availability === availabilityFilter;
    return matchesSearch && matchesCategory && matchesAvailability;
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
        (activeRole === 'Industry' ? 'Industry Partner Lab' : 'Campus Innovation Lab'),
      specifications: resourceForm.specifications.trim(),
      condition: resourceForm.condition,
      availability: resourceForm.availability,
      quantity: Number(resourceForm.quantity) || 1,
      location: resourceForm.location.trim() || 'Main Engineering Block',
    });

    setResourceForm(EMPTY_RESOURCE);
    setShowAddForm(false);
  }

  function handleOpenRequest(resourceId) {
    setRequestingResourceId(resourceId);
    setReqTeamId(teams[0]?.id || '');
    setReqChallengeId(challenges[0]?.id || '');
    setReqPurpose('');
    setReqFrom(todayDateString());
    setReqUntil('');
  }

  function handleRequestSubmit(e, resourceId) {
    e.preventDefault();
    if (!reqTeamId || !reqPurpose.trim()) return;

    onCreateRequest({
      id: generateId('req'),
      resourceId,
      teamId: reqTeamId,
      challengeId: reqChallengeId,
      purpose: reqPurpose.trim(),
      neededFrom: reqFrom || todayDateString(),
      neededUntil: reqUntil || '2026-04-30',
      status: 'Pending',
      decisionNote: '',
      requestedAt: todayDateString(),
    });

    setRequestingResourceId(null);
    setReqPurpose('');
  }

  return (
    <section className="module-section">
      <div className="section-header">
        <div>
          <h2>Resource Marketplace</h2>
          <p className="section-subtitle">
            Shared lab hardware, testing instruments, and compute kits listed by colleges and industry partners.
          </p>
        </div>

        {canManageResources ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? 'Close Form' : '+ List New Equipment'}
          </button>
        ) : (
          <div className="role-hint-pill">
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

      {showAddForm && canManageResources && (
        <form className="card form-card" onSubmit={handleAddSubmit}>
          <h3>List Equipment ({activeRole} Owner)</h3>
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
            <button type="submit" className="btn-primary">
              Publish Equipment
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowAddForm(false)}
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
          placeholder="Search equipment by name, specs, or lab..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
        >
          <option value="All">All Availability</option>
          <option value="Available">Available</option>
          <option value="In Use">In Use</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </div>

      <div className="cards-grid">
        {filteredResources.map((res) => (
          <article key={res.id} className="card resource-card">
            <div className="card-top-row">
              <span
                className={`status-pill status-${res.availability
                  .toLowerCase()
                  .replace(/\s+/g, '-')}`}
              >
                {res.availability}
              </span>
              <span className="meta-chip">{res.ownerType}</span>
              <span className="meta-chip">{res.category}</span>
            </div>

            <h3>{res.name}</h3>
            <p className="card-org">
              {res.ownerName} &bull; {res.location}
            </p>
            <p className="card-desc">{res.specifications}</p>

            <div className="detail-rows">
              <div>
                <strong>Condition:</strong> {res.condition}
              </div>
              <div>
                <strong>Units:</strong> {res.quantity}
              </div>
            </div>

            <div className="card-footer-actions">
              {activeRole === 'Student' && (
                <button
                  type="button"
                  className="btn-primary"
                  disabled={res.availability === 'Maintenance'}
                  onClick={() =>
                    requestingResourceId === res.id
                      ? setRequestingResourceId(null)
                      : handleOpenRequest(res.id)
                  }
                >
                  {requestingResourceId === res.id
                    ? 'Cancel Request'
                    : res.availability === 'Maintenance'
                    ? 'Under Maintenance'
                    : 'Request Equipment'}
                </button>
              )}

              {canManageResources && (
                <>
                  <label className="inline-select-label">
                    <span>Status:</span>
                    <select
                      value={res.availability}
                      onChange={(e) =>
                        onUpdateResourceStatus(res.id, e.target.value)
                      }
                    >
                      <option value="Available">Available</option>
                      <option value="In Use">In Use</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    className="btn-danger-outline"
                    onClick={() => onDeleteResource(res.id)}
                  >
                    Remove
                  </button>
                </>
              )}
            </div>

            {activeRole === 'Student' && requestingResourceId === res.id && (
              <form
                className="inline-subform"
                onSubmit={(e) => handleRequestSubmit(e, res.id)}
              >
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
                <div className="two-col-mini">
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
                </div>
                <label className="form-field">
                  <span>Purpose / Testing Plan *</span>
                  <textarea
                    rows="2"
                    required
                    placeholder="Briefly describe how your team will use this equipment..."
                    value={reqPurpose}
                    onChange={(e) => setReqPurpose(e.target.value)}
                  />
                </label>
                <button type="submit" className="btn-primary">
                  Submit Resource Request
                </button>
              </form>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
