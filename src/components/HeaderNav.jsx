import { useState } from 'react';

// Sidebar + Top Utility Bar shell.
// Role switching is strictly a frontend demo preview (not secure authentication).

const ROLES = [
  {
    id: 'Industry',
    label: 'Industry Partner',
    summary: 'Post challenges, review team proposals, evaluate prototypes',
  },
  {
    id: 'Student',
    label: 'Student Innovator',
    summary: 'Manage teams & skills, apply to challenges, log milestones',
  },
  {
    id: 'College',
    label: 'College Coordinator',
    summary: 'Manage lab equipment, approve or reject bookings, track impact',
  },
];

const NAV_ITEMS = [
  { id: 'guided-demo', label: 'Guided Demo', section: 'Presentation' },
  { id: 'dashboard', label: 'Overview & Impact', section: 'Workspace' },
  { id: 'challenges', label: 'Problem Exchange', section: 'Collaboration' },
  { id: 'teams', label: 'Student Teams', section: 'Collaboration' },
  { id: 'matching', label: 'Smart Matching', section: 'Collaboration' },
  { id: 'resources', label: 'Resource Marketplace', section: 'Infrastructure' },
  { id: 'requests', label: 'Resource Requests', section: 'Infrastructure' },
  { id: 'workspace', label: 'Project Workspace', section: 'Execution' },
];

export default function HeaderNav({
  activeRole,
  activeTab,
  demoMode,
  onTabChange,
  onOpenGuidedDemo,
  onResetDemo,
  badges,
  sidebarOpen,
  onCloseSidebar,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  const sections = [
    'Presentation',
    'Workspace',
    'Collaboration',
    'Infrastructure',
    'Execution',
  ];

  const effectiveActiveId =
    demoMode === 'landing' ? 'guided-demo' : activeTab;

  function handleSelectTab(tabId) {
    if (tabId === 'guided-demo') {
      onOpenGuidedDemo();
    } else {
      onTabChange(tabId);
    }
    onCloseSidebar();
  }

  return (
    <>
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'visible' : ''}`}
        onClick={onCloseSidebar}
        aria-hidden="true"
      />

      <aside className={`sidebar-nav ${sidebarOpen ? 'open' : ''}`} aria-label="Primary sidebar">
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <div className="brand-monogram">PB</div>
            <div>
              <div className="brand-title">ProtoBridge</div>
              <div className="brand-subtitle">Industry–Academia Hub</div>
            </div>
          </div>

          {sections.map((sectionName) => {
            const sectionItems = NAV_ITEMS.filter(
              (item) => item.section === sectionName
            );
            return (
              <div key={sectionName}>
                <div className="sidebar-section-label">{sectionName}</div>
                <nav className="sidebar-links">
                  {sectionItems.map((item) => {
                    const count = badges[item.id];
                    const isAlert = item.id === 'requests' && count > 0;
                    const isActive =
                      effectiveActiveId === item.id ||
                      (demoMode === 'running' && item.id === 'guided-demo');
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`sidebar-link ${isActive ? 'active' : ''}`}
                        onClick={() => handleSelectTab(item.id)}
                      >
                        <span>{item.label}</span>
                        {item.id === 'guided-demo' && (
                          <span className="sidebar-count">7 steps</span>
                        )}
                        {typeof count === 'number' && count > 0 && (
                          <span className={`sidebar-count ${isAlert ? 'alert' : ''}`}>
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <div className="demo-disclaimer">
            <strong>
              {demoMode === 'running'
                ? 'Guided Demo Active'
                : `Demo Mode (${activeRole})`}
            </strong>
            {demoMode === 'running'
              ? 'Running in isolated demo memory. Normal localStorage is untouched.'
              : 'Role switching previews each persona using browser localStorage.'}
          </div>

          {demoMode === 'idle' && (
            confirmReset ? (
              <div className="confirm-bar">
                <span>Reset all data?</span>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    onResetDemo();
                    setConfirmReset(false);
                    onCloseSidebar();
                  }}
                >
                  Confirm
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-link-muted"
                onClick={() => setConfirmReset(true)}
              >
                Restore pre-seeded demo data
              </button>
            )
          )}
        </div>
      </aside>
    </>
  );
}

export function TopUtilityBar({
  activeRole,
  onRoleChange,
  activeTab,
  demoMode,
  onOpenGuidedDemo,
  onToggleSidebar,
}) {
  const currentRoleInfo =
    ROLES.find((role) => role.id === activeRole) || ROLES[0];
  const currentNav =
    demoMode === 'landing'
      ? { label: 'Guided Demo Mode' }
      : NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[1];

  return (
    <header className="top-utility-bar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          Menu
        </button>
        <div className="topbar-context">
          <strong>{currentNav.label}</strong>
          <span className="topbar-sep">/</span>
          <span>
            {currentRoleInfo.label}: {currentRoleInfo.summary}
          </span>
        </div>
      </div>

      <div className="role-switcher-group">
        {demoMode === 'idle' && (
          <button
            type="button"
            className="btn btn-teal btn-sm"
            onClick={onOpenGuidedDemo}
          >
            Guided Demo
          </button>
        )}

        <span className="role-switcher-label">Demo Role</span>
        <div className="segmented-control" role="group" aria-label="Switch demo role">
          {ROLES.map((role) => (
            <button
              key={role.id}
              type="button"
              className={`segmented-btn ${activeRole === role.id ? 'active' : ''}`}
              disabled={demoMode === 'running'}
              title={
                demoMode === 'running'
                  ? 'Role switches automatically during Guided Demo'
                  : `Switch to ${role.id} view`
              }
              onClick={() => onRoleChange(role.id)}
            >
              {role.id}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
