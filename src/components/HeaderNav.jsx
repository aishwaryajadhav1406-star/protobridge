// Top header, demo role switcher, and navigation tabs.
// Role switching is strictly a frontend demo preview (not secure authentication).

const ROLES = [
  {
    id: 'Industry',
    label: 'Industry Partner',
    summary: 'Post & manage challenges, review team applications, give prototype feedback',
  },
  {
    id: 'Student',
    label: 'Student Innovator',
    summary: 'Build teams, apply for challenges, request lab equipment, log milestones',
  },
  {
    id: 'College',
    label: 'College Coordinator',
    summary: 'List campus equipment, approve or reject resource requests, monitor impact',
  },
];

const NAV_TABS = [
  { id: 'dashboard', label: 'Impact Dashboard' },
  { id: 'challenges', label: 'Problem Exchange' },
  { id: 'teams', label: 'Student Teams' },
  { id: 'resources', label: 'Resource Marketplace' },
  { id: 'matching', label: 'Smart Matching' },
  { id: 'requests', label: 'Resource Requests' },
  { id: 'workspace', label: 'Project Workspace' },
];

export default function HeaderNav({
  activeRole,
  onRoleChange,
  activeTab,
  onTabChange,
  onResetDemo,
  badges,
}) {
  const currentRoleInfo =
    ROLES.find((role) => role.id === activeRole) || ROLES[0];

  return (
    <header className="top-header">
      <div className="header-inner">
        <div className="brand-row">
          <div className="brand-block">
            <div className="brand-mark">PB</div>
            <div>
              <h1 className="brand-title">ProtoBridge</h1>
              <p className="brand-subtitle">
                Campus &amp; Industry Collaboration Platform
              </p>
            </div>
          </div>

          <div className="role-switcher-panel">
            <div className="role-switcher-header">
              <span className="demo-badge">Demo Role Switcher (Preview Only)</span>
              <button
                type="button"
                className="btn-link-subtle"
                onClick={onResetDemo}
                title="Restore all pre-seeded demo data"
              >
                Reset Demo Data
              </button>
            </div>
            <div className="role-buttons" role="group" aria-label="Switch demo role">
              {ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  className={`role-btn ${activeRole === role.id ? 'active' : ''}`}
                  onClick={() => onRoleChange(role.id)}
                >
                  {role.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="role-context-bar">
          <strong>Active View: {currentRoleInfo.label}</strong>
          <span>{currentRoleInfo.summary}</span>
        </div>

        <nav className="nav-tabs" aria-label="Main modules">
          {NAV_TABS.map((tab) => {
            const count = badges[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => onTabChange(tab.id)}
              >
                <span>{tab.label}</span>
                {typeof count === 'number' && count > 0 && (
                  <span className="tab-count">{count}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
