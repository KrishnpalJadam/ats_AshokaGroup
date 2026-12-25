import {
  Bell,
  Briefcase,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Avatar, Badge, Button, BrandLogo, Dropdown } from '../components';
import { MASTER_NAV_ITEMS } from '../config/navigation';
import { ROUTES } from '../config/routes';
import { useAuth } from '../hooks/useAuth';
import { useMasterApp } from '../hooks/useMasterApp';
import { SOFTWARE_MODULE_KEYS } from '../types';
import {
  canManageUsers,
  formatDateTime,
  getWorkspaceAssignmentLabel,
  hasModuleAccess,
  isSuperAdmin,
} from '../utils';

export function MasterAppLayout() {
  const { user, logout } = useAuth();
  const { activities } = useMasterApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const superAdmin = isSuperAdmin(user);
  const userManager = canManageUsers(user);
  const canOpenAts = hasModuleAccess(user, SOFTWARE_MODULE_KEYS.ATS);

  const visibleNavItems = MASTER_NAV_ITEMS.filter((item) => {
    if (item.superAdminOnly && !superAdmin) return false;
    if (item.requiresUserManage && !userManager) return false;
    return true;
  });

  const topNavItems = visibleNavItems.filter((item) => item.section === 'top');
  const consoleNavItems = visibleNavItems.filter((item) => item.section === 'console');
  const recentPreview = activities.slice(0, 4);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const closeMobileSidebar = () => setSidebarOpen(false);

  return (
    <div className="ats-shell">
      {/* Fixed Top Header */}
      <header className="ats-header">
        <div className="ats-header__left">
          <button
            type="button"
            className="ats-header__menu-btn"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <div className="ats-header__brand-wrap">
            <Link to={ROUTES.MASTER_DASHBOARD} onClick={closeMobileSidebar}>
              <img src="/images/logo.png" alt="Ashoka Group Logo" width={120} />
            </Link>
          </div>

          <div className="master-env-pill">
            <ShieldCheck size={14} />
            <span>Master App</span>
          </div>
        </div>

        <div className="ats-header__right">


          <Dropdown
            align="right"
            trigger={({ toggle }) => (
              <button
                type="button"
                className="icon-btn-dark"
                onClick={toggle}
                aria-label="Recent Master App Activities"
              >
                <Bell size={18} />
                {recentPreview.length > 0 && (
                  <span className="notification-count">{recentPreview.length}</span>
                )}
              </button>
            )}
          >
            {({ close }) => (
              <div className="notif-menu">
                <div className="notif-menu__header">
                  <span className="notif-menu__title">Recent Governance Events</span>
                  <Badge tone="mint">{activities.length} total</Badge>
                </div>
                <div className="notif-menu__list">
                  {recentPreview.length === 0 ? (
                    <div
                      style={{
                        padding: '18px 14px',
                        textAlign: 'center',
                        fontSize: 12.5,
                        color: 'var(--text-muted)',
                      }}
                    >
                      No recent governance events yet.
                    </div>
                  ) : (
                    recentPreview.map((item) => (
                      <div key={item.id} className="notif-item">
                        <span className="notif-item__dot" />
                        <div>
                          <div className="notif-item__title">{item.action}</div>
                          <div className="notif-item__desc">{item.description}</div>
                          <div className="notif-item__time">{formatDateTime(item.timestamp)}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <Link
                  to={ROUTES.MASTER_ACTIVITIES}
                  className="notif-menu__footer"
                  onClick={close}
                >
                  View All Activities
                </Link>
              </div>
            )}
          </Dropdown>

          <Dropdown
            align="right"
            trigger={({ toggle }) => (
              <button
                type="button"
                className="profile-trigger"
                onClick={toggle}
                aria-label="User profile menu"
              >
                <Avatar
                  initials={user?.initials || 'AG'}
                  size="sm"
                  bgColor={user?.avatarBg || '#236B57'}
                />
                <span className="profile-trigger__name">{user?.fullName || 'Employee'}</span>
                <ChevronDown size={15} />
              </button>
            )}
          >
            {({ close }) => (
              <div className="profile-menu">
                <div className="profile-menu__summary">
                  <div className="profile-menu__name">{user?.fullName}</div>
                  <div className="profile-menu__email">{user?.email}</div>
                  <div className="profile-menu__role" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <Badge tone={superAdmin ? 'green' : 'mint'}>
                      {user?.roleLabel || user?.role}
                    </Badge>
                    <Badge tone="navy">
                      {getWorkspaceAssignmentLabel(user?.workspaceIds)}
                    </Badge>
                  </div>
                </div>

                <button
                  type="button"
                  className="profile-menu__item"
                  onClick={() => {
                    close();
                    navigate(ROUTES.MASTER_SETTINGS);
                  }}
                >
                  <Settings size={15} />
                  <span>Master Settings</span>
                </button>

                {/* {canOpenAts && (
                  <button
                    type="button"
                    className="profile-menu__item"
                    onClick={() => {
                      close();
                      navigate(ROUTES.ATS_DASHBOARD);
                    }}
                  >
                    <Briefcase size={15} />
                    <span>Open ATS Workspace</span>
                  </button>
                )} */}

                <div className="profile-menu__divider" />

                <button
                  type="button"
                  className="profile-menu__item profile-menu__item--danger"
                  onClick={() => {
                    close();
                    handleLogout();
                  }}
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </Dropdown>
        </div>
      </header>

      {/* Left Sidebar */}
      {sidebarOpen && (
        <div className="ats-sidebar-backdrop" onClick={closeMobileSidebar} aria-hidden="true" />
      )}

      <aside className={`ats-sidebar ${sidebarOpen ? 'ats-sidebar--open' : ''}`}>
        <nav className="ats-sidebar__scroll" aria-label="Master App Primary Navigation">
          <div className="ats-nav-list">
            {topNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.key}
                  to={item.path}
                  onClick={closeMobileSidebar}
                  className={({ isActive }) =>
                    `ats-nav-link ${isActive ? 'ats-nav-link--active' : ''}`
                  }
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="ats-sidebar__section-label">Master Console</div>

          <div className="ats-nav-list">
            {consoleNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.key}
                  to={item.path}
                  onClick={closeMobileSidebar}
                  className={({ isActive }) =>
                    `ats-nav-link ${isActive ? 'ats-nav-link--active' : ''}`
                  }
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* <div className="ats-sidebar__footer">
          {canOpenAts && (
            <Link
              to={ROUTES.ATS_DASHBOARD}
              onClick={closeMobileSidebar}
              className="ats-sidebar__portal-link"
            >
              <span className="ats-sidebar__portal-left">
                <Briefcase size={16} color="#E2F3EA" />
                <span>Open ATS Workspace</span>
              </span>
              <ChevronRight size={15} />
            </Link>
          )}
        </div> */}
      </aside>

      {/* Main Content Area */}
      <div className="ats-main">
        <main className="ats-content">
          <Outlet />
        </main>

        <footer className="ats-footer">
          <span>&copy; 2026 Ashoka Group Master App. All rights reserved.</span>
          <span>Master App v1.0.0 &middot; Organization &amp; ATS User Management</span>
        </footer>
      </div>
    </div>
  );
}
