import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Lock,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Badge,
  BrandLogo,
  Button,
  Card,
  Dropdown,
  EmptyState,
  KnowledgeBaseChatbot,
} from '../components';
import { ATS_NAV_ITEMS, PORTAL_LINKS } from '../config/navigation';
import { ROUTES } from '../config/routes';
import { useAtsData } from '../hooks/useAtsData';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { useWorkspace } from '../hooks/useWorkspace';
import { PERMISSIONS, SOFTWARE_MODULE_KEYS } from '../types';
import { formatDateTime, hasModuleAccess, hasPermission } from '../utils';

export function AtsLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const {
    allWorkspaces,
    accessibleWorkspaces,
    activeWorkspace,
    activeWorkspaceId,
    canSwitchWorkspace,
    switchWorkspace,
    switchNotice,
    clearSwitchNotice,
  } = useWorkspace();
  const { notificationLogs, candidates, markAllNotificationsRead, refreshAtsData } = useAtsData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigate = useNavigate();

  const hasAtsAccess = hasModuleAccess(user, SOFTWARE_MODULE_KEYS.ATS);

  const wsNotificationLogs = notificationLogs
    .filter((log) => log.workspaceId === activeWorkspaceId)
    .slice(0, 6);
  const unreadCount = notificationLogs.filter(
    (log) => log.workspaceId === activeWorkspaceId && log.unread,
  ).length;

  const topNavItems = ATS_NAV_ITEMS.filter((item) => item.section === 'top');
  const recruitmentNavItems = ATS_NAV_ITEMS.filter((item) => item.section === 'recruitment');
  const adminNavItems = ATS_NAV_ITEMS.filter((item) => item.section === 'admin');
  const canViewMasterApp = hasPermission(user, PERMISSIONS.MASTER_APP_VIEW);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const closeMobileSidebar = () => setSidebarOpen(false);

  return (
    <div className={`ats-shell ${sidebarCollapsed ? 'ats-shell--collapsed' : ''}`}>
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
            <Link to={ROUTES.ATS_DASHBOARD} onClick={closeMobileSidebar}>
              <img src="/images/logo.png" alt="Ashoka Group Logo" width={120} />
            </Link>
          </div>

          {/* Workspace Selector */}
          <div className="workspace-bar">


            <div className="workspace-switcher">
              <span className="workspace-switcher__label">Switch Workspace:</span>
              <Dropdown
                align="left"
                trigger={({ toggle }) => (
                  <button
                    type="button"
                    className="workspace-switcher__btn"
                    onClick={toggle}
                    aria-label="Switch Workspace"
                  >
                    <span>{activeWorkspace?.shortName || 'Internal'}</span>
                    {canSwitchWorkspace ? <ChevronDown size={15} /> : <Lock size={14} />}
                  </button>
                )}
              >
                {({ close }) => (
                  <div className="workspace-menu">
                    <div className="workspace-menu__header">Ashoka Group HR Workspaces</div>
                    {allWorkspaces.map((workspace) => {
                      const hasAccess = accessibleWorkspaces.some((ws) => ws.id === workspace.id);
                      const isActive = workspace.id === activeWorkspaceId;

                      return (
                        <button
                          key={workspace.id}
                          type="button"
                          disabled={!hasAccess}
                          className={`workspace-menu__item ${isActive ? 'workspace-menu__item--active' : ''
                            }`}
                          onClick={() => {
                            if (hasAccess) {
                              if (!isActive) {
                                switchWorkspace(workspace.id);
                                toast.info(`Switched active workspace to ${workspace.name}.`);
                              }
                              close();
                            }
                          }}
                        >
                          <div>
                            <div className="workspace-menu__item-title">{workspace.name}</div>
                            <div className="workspace-menu__item-sub">
                              {hasAccess
                                ? 'Managed by Ashoka Group HR'
                                : 'No workspace access assigned'}
                            </div>
                          </div>
                          {isActive ? (
                            <Check size={16} color="var(--color-green)" />
                          ) : !hasAccess ? (
                            <Lock size={14} color="var(--text-muted)" />
                          ) : null}
                        </button>
                      );
                    })}
                    <div className="workspace-menu__footer">
                      Both workspaces belong to Ashoka Group HR. Jobs, requisitions, and dashboard
                      metrics remain strictly separated between workspaces.
                    </div>
                  </div>
                )}
              </Dropdown>
            </div>
          </div>
        </div>

        {/* Header Right: Notifications & Profile */}
        <div className="ats-header__right">
          <Dropdown
            align="right"
            trigger={({ toggle }) => (
              <button
                type="button"
                className="icon-btn-dark"
                onClick={() => {
                  toggle();
                  refreshAtsData();
                }}
                aria-label="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
              </button>
            )}
          >
            {({ close }) => (
              <div className="notif-menu">
                <div className="notif-menu__header">
                  <span className="notif-menu__title">Notifications</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Badge tone="mint">{unreadCount} unread</Badge>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="auth-link"
                        style={{ background: 'none', border: 'none', fontSize: 11.5 }}
                        onClick={() => {
                          markAllNotificationsRead(activeWorkspaceId);
                          toast.success('All notifications marked as read.');
                        }}
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
                <div className="notif-menu__list">
                  {wsNotificationLogs.length === 0 ? (
                    <div
                      style={{
                        padding: '18px 14px',
                        textAlign: 'center',
                        fontSize: 12.5,
                        color: 'var(--text-muted)',
                      }}
                    >
                      No notifications yet in {activeWorkspace?.shortName || 'this workspace'}.
                    </div>
                  ) : (
                    wsNotificationLogs.map((item) => {
                      const cand = candidates.find((c) => c.id === item.candidateId);
                      const targetRoute = item.candidateId
                        ? `/ats/candidates/${item.candidateId}`
                        : ROUTES.ATS_NOTIFICATIONS;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`notif-item ${item.unread ? 'notif-item--unread' : ''}`}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            close();
                            navigate(targetRoute);
                          }}
                        >
                          <span
                            className={`notif-item__dot ${item.unread ? '' : 'notif-item__dot--read'
                              }`}
                          />
                          <div>
                            <div className="notif-item__title">
                              {item.eventType} &middot; {item.channel}
                            </div>
                            <div className="notif-item__desc">
                              {cand?.fullName ? `${cand.fullName}: ` : ''}
                              {item.messagePreview}
                            </div>
                            <div className="notif-item__time">{formatDateTime(item.sentAt)}</div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
                <Link
                  to={ROUTES.ATS_NOTIFICATIONS}
                  className="notif-menu__footer"
                  onClick={close}
                >
                  View All Notifications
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
                <span className="profile-trigger__name">{user?.fullName || 'HR User'}</span>
                <ChevronDown size={15} />
              </button>
            )}
          >
            {({ close }) => (
              <div className="profile-menu">
                <div className="profile-menu__summary">
                  <div className="profile-menu__name">{user?.fullName}</div>
                  <div className="profile-menu__email">{user?.email}</div>
                  <div className="profile-menu__role">
                    <Badge tone="mint">{user?.roleLabel || user?.role}</Badge>
                  </div>
                </div>

                <button
                  type="button"
                  className="profile-menu__item"
                  onClick={() => {
                    close();
                    navigate(ROUTES.ATS_SETTINGS);
                  }}
                >
                  <Settings size={15} />
                  <span>Workspace Settings</span>
                </button>

                {/* {canViewMasterApp && (
                  <button
                    type="button"
                    className="profile-menu__item"
                    onClick={() => {
                      close();
                      navigate(ROUTES.MASTER_DASHBOARD);
                    }}
                  >
                    <Building2 size={15} />
                    <span>Open Master App</span>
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

      <aside
        className={`ats-sidebar ${sidebarOpen ? 'ats-sidebar--open' : ''} ${sidebarCollapsed ? 'ats-sidebar--collapsed' : ''
          }`}
      >
        <nav className="ats-sidebar__scroll" aria-label="ATS Primary Navigation">
          <div className="ats-nav-list">
            {topNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.key}
                  to={item.path}
                  title={sidebarCollapsed ? item.label : undefined}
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

          <div className="ats-sidebar__section-label">Recruitment</div>

          <div className="ats-nav-list">
            {recruitmentNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.key}
                  to={item.path}
                  title={sidebarCollapsed ? item.label : undefined}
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

          <div className="ats-sidebar__section-label">Insights &amp; Administration</div>

          <div className="ats-nav-list">
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.key}
                  to={item.path}
                  title={sidebarCollapsed ? item.label : undefined}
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

        <div className="ats-sidebar__footer">
          <div className="ats-sidebar__section-label" style={{ paddingTop: 2 }}>
            External Navigation
          </div>
          {PORTAL_LINKS.map((portal) => {
            if (portal.key === 'master' && !canViewMasterApp) {
              return null;
            }
            const PortalIcon = portal.icon;
            return (
              <Link
                key={portal.key}
                to={portal.path}
                title={sidebarCollapsed ? portal.label : undefined}
                onClick={closeMobileSidebar}
                className="ats-sidebar__portal-link"
              >
                <span className="ats-sidebar__portal-left">
                  <PortalIcon size={16} color="#E2F3EA" />
                  <span>{portal.label}</span>
                </span>
                <ChevronRight size={15} className="ats-sidebar__portal-chevron" />
              </Link>
            );
          })}

          <button
            type="button"
            className="ats-sidebar__collapse-btn"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            <span>Collapse Sidebar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="ats-main">
        <main className="ats-content">
          {switchNotice && (
            <div className="workspace-notice" role="status">
              <span>{switchNotice}</span>
              <button
                type="button"
                className="workspace-notice__close"
                onClick={clearSwitchNotice}
                aria-label="Dismiss workspace notice"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {!hasAtsAccess ? (
            <Card>
              <EmptyState
                icon={<ShieldAlert size={28} />}
                title="ATS Module Access Not Assigned"
                description="Your Ashoka Group employee profile does not currently include ATS module permissions. Launch your authorized software from Master App or contact Super Admin."
                action={
                  <Link to={ROUTES.MASTER_DASHBOARD}>
                    <Button variant="primary">Return to Master App</Button>
                  </Link>
                }
              />
            </Card>
          ) : (
            <div key={activeWorkspaceId}>
              <Outlet />
            </div>
          )}
        </main>

        <footer className="ats-footer">
          <span>&copy; 2026 Ashoka Group. All rights reserved.</span>
          <span>ATS v1.0.0 &middot; Ashoka Group Recruitment Suite</span>
        </footer>
      </div>

      {hasAtsAccess && <KnowledgeBaseChatbot />}
    </div>
  );
}
