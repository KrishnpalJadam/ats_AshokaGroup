import {
  BellRing,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Send,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Select,
  StatCard,
} from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useToast } from '../../../hooks/useToast';
import { useWorkspace } from '../../../hooks/useWorkspace';
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_DELIVERY_STATUSES,
  NOTIFICATION_EVENTS,
} from '../../../types';
import { formatDateTime } from '../../../utils';

const DELIVERY_TONES = {
  [NOTIFICATION_DELIVERY_STATUSES.SENT]: 'mint',
  [NOTIFICATION_DELIVERY_STATUSES.PENDING]: 'warning',
  [NOTIFICATION_DELIVERY_STATUSES.FAILED]: 'danger',
};

export function NotificationsPage() {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const {
    notificationLogs,
    notificationTemplates,
    atsSettings,
    getEnrichedApplications,
    sendManualNotification,
    retryNotification,
    updateNotificationTemplate,
  } = useAtsData();

  const [activeTab, setActiveTab] = useState('logs'); // 'logs' | 'templates' | 'history'
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('ALL');
  const [channelFilter, setChannelFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [notice, setNotice] = useState('');
  const toast = useToast();
  const [sendingNotif, setSendingNotif] = useState(false);
  const [retryingId, setRetryingId] = useState('');
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(5);

  const [viewingLog, setViewingLog] = useState(null);
  const [sendOpen, setSendOpen] = useState(false);
  const [sendForm, setSendForm] = useState({
    applicationId: '',
    eventType: NOTIFICATION_EVENTS.CANDIDATE_SHORTLISTED,
    channel: NOTIFICATION_CHANNELS.EMAIL,
    messagePreview: '',
  });

  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateForm, setTemplateForm] = useState({
    channel: NOTIFICATION_CHANNELS.EMAIL,
    subject: '',
    body: '',
    isActive: true,
  });

  const wsApplications = getEnrichedApplications(activeWorkspaceId);
  const wsLogs = notificationLogs
    .filter((log) => log.workspaceId === activeWorkspaceId)
    .map((log) => {
      const app = wsApplications.find((a) => a.id === log.applicationId);
      return {
        ...log,
        candidate: app?.candidate || null,
        job: app?.job || null,
        applicationCode: app?.applicationCode || '',
      };
    });

  const filteredLogs = wsLogs
    .filter((log) => eventFilter === 'ALL' || log.eventType === eventFilter)
    .filter((log) => channelFilter === 'ALL' || log.channel === channelFilter)
    .filter((log) => statusFilter === 'ALL' || log.deliveryStatus === statusFilter)
    .filter((log) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        (log.candidate?.fullName || '').toLowerCase().includes(q) ||
        (log.job?.title || '').toLowerCase().includes(q) ||
        log.eventType.toLowerCase().includes(q) ||
        log.messagePreview.toLowerCase().includes(q)
      );
    });

  const sentCount = wsLogs.filter(
    (l) => l.deliveryStatus === NOTIFICATION_DELIVERY_STATUSES.SENT,
  ).length;
  const pendingCount = wsLogs.filter(
    (l) => l.deliveryStatus === NOTIFICATION_DELIVERY_STATUSES.PENDING,
  ).length;
  const failedCount = wsLogs.filter(
    (l) => l.deliveryStatus === NOTIFICATION_DELIVERY_STATUSES.FAILED,
  ).length;

  const openSendModal = () => {
    const firstApp = wsApplications[0];
    setSendForm({
      applicationId: firstApp?.id || '',
      eventType: NOTIFICATION_EVENTS.CANDIDATE_SHORTLISTED,
      channel: NOTIFICATION_CHANNELS.EMAIL,
      messagePreview: firstApp
        ? `Hi ${firstApp.candidate?.fullName}, quick recruitment follow-up regarding ${firstApp.job?.title}.`
        : '',
    });
    setSendOpen(true);
  };

  const handleSendSubmit = async (event) => {
    event.preventDefault();
    if (!sendForm.applicationId || !sendForm.messagePreview.trim() || sendingNotif) return;
    setSendingNotif(true);
    try {
      const created = await sendManualNotification(sendForm);
      setSendOpen(false);
      if (created?.deliveryStatus === NOTIFICATION_DELIVERY_STATUSES.FAILED) {
        const msg = `${sendForm.channel} notification logged but delivery failed. Check SMTP/email configuration on the server.`;
        setNotice(msg);
        toast.error(msg);
      } else {
        const msg = `${sendForm.channel} notification sent (${sendForm.eventType}).`;
        setNotice(msg);
        toast.success(msg);
      }
    } catch (err) {
      const msg = err?.message || 'Failed to send notification.';
      setNotice(msg);
      toast.error(msg);
    } finally {
      setSendingNotif(false);
    }
  };

  const handleRetryNotification = async (logId) => {
    setRetryingId(logId);
    try {
      const updated = await retryNotification(logId);
      if (updated?.deliveryStatus === NOTIFICATION_DELIVERY_STATUSES.FAILED) {
        toast.error('Retry failed — email server could not deliver this message.');
      } else {
        toast.success('Notification retried and sent.');
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to retry notification.');
    } finally {
      setRetryingId('');
    }
  };

  const openEditTemplate = (tpl) => {
    setEditingTemplate(tpl);
    setTemplateForm({
      channel: tpl.channel,
      subject: tpl.subject,
      body: tpl.body,
      isActive: Boolean(tpl.isActive),
    });
  };

  const handleSaveTemplate = (event) => {
    event.preventDefault();
    if (!editingTemplate) return;
    updateNotificationTemplate(editingTemplate.id, templateForm);
    setNotice(`Updated notification template for "${editingTemplate.eventType}".`);
    setEditingTemplate(null);
  };

  const logColumns = [
    {
      key: 'candidate',
      label: 'Candidate',
      render: (row) => (
        <div>
          <Link
            to={`/ats/candidates/${row.candidateId}`}
            style={{ fontWeight: 700, color: 'var(--color-navy)' }}
          >
            {row.candidate?.fullName || 'Candidate'}
          </Link>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {row.applicationCode}
          </div>
        </div>
      ),
    },
    {
      key: 'job',
      label: 'Job',
      render: (row) => row.job?.title || 'Open Role',
    },
    {
      key: 'eventType',
      label: 'Notification Type',
      render: (row) => <Badge tone="navy">{row.eventType}</Badge>,
    },
    {
      key: 'channel',
      label: 'Channel',
      render: (row) => (
        <Badge tone={row.channel === NOTIFICATION_CHANNELS.WHATSAPP ? 'mint' : 'info'}>
          {row.channel === NOTIFICATION_CHANNELS.WHATSAPP ? (
            <MessageSquare size={11} />
          ) : (
            <Mail size={11} />
          )}
          <span>{row.channel}</span>
        </Badge>
      ),
    },
    {
      key: 'sentAt',
      label: 'Date',
      render: (row) => (
        <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          {formatDateTime(row.sentAt)}
        </span>
      ),
    },
    {
      key: 'deliveryStatus',
      label: 'Delivery Status',
      render: (row) => (
        <Badge tone={DELIVERY_TONES[row.deliveryStatus] || 'neutral'}>
          {row.deliveryStatus}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="icon-action-btn"
            title="View message"
            onClick={() => setViewingLog(row)}
          >
            <Eye size={15} />
          </button>
          {row.deliveryStatus !== NOTIFICATION_DELIVERY_STATUSES.SENT && (
            <button
              type="button"
              className="icon-action-btn"
              title="Retry delivery"
              disabled={retryingId === row.id}
              onClick={() => handleRetryNotification(row.id)}
            >
              <RefreshCw
                size={15}
                className={retryingId === row.id ? 'btn-spinner' : undefined}
              />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={`Email and WhatsApp notification templates, delivery logs, and candidate follow-ups for ${activeWorkspace?.name}.`}
        badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
        actions={
          <Button variant="primary" leftIcon={<Send size={15} />} onClick={openSendModal}>
            Send Follow-up
          </Button>
        }
      />

      <div className="integration-placeholder">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Phone size={17} />
          <span>
            <strong>Mock Notification Service:</strong> Official Recruitment Line:{' '}
            <strong>{atsSettings.notificationNumber.number}</strong>.{' '}
            {atsSettings.notificationNumber.note}
          </span>
        </div>
        <Badge tone="info">Mock Logs Only</Badge>
      </div>

      {notice && (
        <div className="workspace-notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="workspace-notice__close"
            onClick={() => setNotice('')}
            aria-label="Dismiss notice"
          >
            &times;
          </button>
        </div>
      )}

      <div className="dashboard-kpi-grid">
        <StatCard
          label="Total Logs"
          value={String(wsLogs.length)}
          icon={<BellRing size={20} />}
          tone="info"
        />
        <StatCard
          label="Sent"
          value={String(sentCount)}
          icon={<CheckCircle2 size={20} />}
          tone="mint"
        />
        <StatCard
          label="Pending"
          value={String(pendingCount)}
          icon={<Clock size={20} />}
          tone="warning"
        />
        <StatCard
          label="Failed"
          value={String(failedCount)}
          icon={<XCircle size={20} />}
          tone="purple"
        />
      </div>

      <div className="tab-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'logs'}
          className={`tab-btn ${activeTab === 'logs' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          Notification Logs ({wsLogs.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'templates'}
          className={`tab-btn ${activeTab === 'templates' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('templates')}
        >
          Notification Templates ({notificationTemplates.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          className={`tab-btn ${activeTab === 'history' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Notification History
        </button>
      </div>

      {activeTab === 'logs' && (
        <>
          <div className="toolbar">
            <div className="toolbar__left">
              <div className="search-box">
                <Search size={15} className="search-box__icon" />
                <input
                  type="search"
                  className="search-box__input"
                  placeholder="Search candidate, job, or event..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <Select
                aria-label="Filter by notification type"
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                style={{ height: 36, minWidth: 190 }}
                options={[
                  { value: 'ALL', label: 'All Events' },
                  ...Object.values(NOTIFICATION_EVENTS).map((ev) => ({ value: ev, label: ev })),
                ]}
              />

              <div className="filter-pills">
                {['ALL', NOTIFICATION_CHANNELS.EMAIL, NOTIFICATION_CHANNELS.WHATSAPP].map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    className={`filter-pill ${channelFilter === ch ? 'filter-pill--active' : ''}`}
                    onClick={() => setChannelFilter(ch)}
                  >
                    {ch === 'ALL' ? 'All Channels' : ch}
                  </button>
                ))}
              </div>

              <div className="filter-pills">
                {['ALL', ...Object.values(NOTIFICATION_DELIVERY_STATUSES)].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${statusFilter === st ? 'filter-pill--active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === 'ALL' ? 'All Statuses' : st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Card title="Notification Logs" icon={<BellRing size={17} />} noPadding>
            <DataTable
              columns={logColumns}
              data={filteredLogs}
              rowKey="id"
              emptyMessage="No notification logs match your filters in this workspace."
            />
          </Card>
        </>
      )}

      {activeTab === 'templates' && (
        <Card title="Event Notification Templates" icon={<Mail size={17} />} noPadding>
          <DataTable
            rowKey="id"
            data={notificationTemplates}
            columns={[
              {
                key: 'eventType',
                label: 'Event Type',
                render: (row) => <strong>{row.eventType}</strong>,
              },
              {
                key: 'channel',
                label: 'Default Channel',
                render: (row) => (
                  <Badge tone={row.channel === NOTIFICATION_CHANNELS.WHATSAPP ? 'mint' : 'info'}>
                    {row.channel}
                  </Badge>
                ),
              },
              {
                key: 'subject',
                label: 'Subject & Body Preview',
                render: (row) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>{row.subject}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{row.body}</div>
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (row) => (
                  <Badge tone={row.isActive ? 'mint' : 'neutral'}>
                    {row.isActive ? 'Active' : 'Paused'}
                  </Badge>
                ),
              },
              {
                key: 'actions',
                label: 'Actions',
                render: (row) => (
                  <button
                    type="button"
                    className="icon-action-btn"
                    title="Edit template"
                    onClick={() => openEditTemplate(row)}
                  >
                    <Edit3 size={15} />
                  </button>
                ),
              },
            ]}
          />
        </Card>
      )}

      {activeTab === 'history' && (() => {
        const totalHistoryPages = Math.max(1, Math.ceil(wsLogs.length / historyPageSize));
        const safeHistoryPage = Math.min(historyPage, totalHistoryPages);
        const paginatedHistoryLogs = wsLogs.slice(
          (safeHistoryPage - 1) * historyPageSize,
          safeHistoryPage * historyPageSize,
        );

        return (
          <Card
            title="Chronological Notification History"
            subtitle="All Email and WhatsApp candidate updates dispatched in this workspace"
            icon={<Clock size={17} />}
          >
            <div className="status-timeline">
              {paginatedHistoryLogs.map((log) => (
                <div key={log.id} className="status-step">
                  <span className="status-step__dot" />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 13.5 }}>
                        {log.eventType} — {log.candidate?.fullName || 'Candidate'} ({log.job?.title})
                      </strong>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Badge tone={log.channel === NOTIFICATION_CHANNELS.WHATSAPP ? 'mint' : 'info'}>
                          {log.channel}
                        </Badge>
                        <Badge tone={DELIVERY_TONES[log.deliveryStatus] || 'neutral'}>
                          {log.deliveryStatus}
                        </Badge>
                      </div>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                      {log.messagePreview}
                    </p>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>
                      {formatDateTime(log.sentAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Pagination
              totalItems={wsLogs.length}
              currentPage={safeHistoryPage}
              pageSize={historyPageSize}
              pageSizeOptions={[5, 10, 20]}
              onPageChange={setHistoryPage}
              onPageSizeChange={(nextSize) => {
                setHistoryPageSize(nextSize);
                setHistoryPage(1);
              }}
              itemLabel="notifications"
              compact
            />
          </Card>
        );
      })()}

      {/* View Message Modal */}
      <Modal
        open={Boolean(viewingLog)}
        onClose={() => setViewingLog(null)}
        title={viewingLog ? `${viewingLog.eventType} — ${viewingLog.channel}` : ''}
        subtitle={
          viewingLog
            ? `${viewingLog.candidate?.fullName} • ${viewingLog.job?.title}`
            : ''
        }
        size="sm"
        footer={
          <Button variant="primary" onClick={() => setViewingLog(null)}>
            Close
          </Button>
        }
      >
        {viewingLog && (
          <div className="note-card">
            <div className="note-card__meta">
              <Badge tone={DELIVERY_TONES[viewingLog.deliveryStatus] || 'neutral'}>
                {viewingLog.deliveryStatus}
              </Badge>
              <span>{formatDateTime(viewingLog.sentAt)}</span>
            </div>
            <p className="note-card__text" style={{ marginTop: 8 }}>
              {viewingLog.messagePreview}
            </p>
          </div>
        )}
      </Modal>

      {/* Send Follow-up Modal */}
      <Modal
        open={sendOpen}
        onClose={() => setSendOpen(false)}
        title="Send Follow-up Notification"
        subtitle="Dispatches Email via configured mail server and logs in central ATS."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSendOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="send-notif-form"
              variant="primary"
              leftIcon={<Send size={14} />}
              loading={sendingNotif}
            >
              Send Notification
            </Button>
          </>
        }
      >
        <form id="send-notif-form" onSubmit={handleSendSubmit} className="auth-form">
          <Select
            label="Candidate Application"
            required
            value={sendForm.applicationId}
            onChange={(e) => setSendForm((prev) => ({ ...prev, applicationId: e.target.value }))}
            options={wsApplications.map((app) => ({
              value: app.id,
              label: `${app.candidate?.fullName} — ${app.job?.title} (${app.applicationCode})`,
            }))}
          />
          <div className="form-grid-2">
            <Select
              label="Notification Type"
              value={sendForm.eventType}
              onChange={(e) => setSendForm((prev) => ({ ...prev, eventType: e.target.value }))}
              options={Object.values(NOTIFICATION_EVENTS).map((ev) => ({ value: ev, label: ev }))}
            />
            <Select
              label="Channel"
              value={sendForm.channel}
              onChange={(e) => setSendForm((prev) => ({ ...prev, channel: e.target.value }))}
              options={Object.values(NOTIFICATION_CHANNELS).map((ch) => ({ value: ch, label: ch }))}
            />
          </div>
          <div className="field">
            <label htmlFor="manual-notif-body" className="field__label">
              Message Preview
            </label>
            <textarea
              id="manual-notif-body"
              className="field__textarea"
              value={sendForm.messagePreview}
              onChange={(e) =>
                setSendForm((prev) => ({ ...prev, messagePreview: e.target.value }))
              }
            />
          </div>
        </form>
      </Modal>

      {/* Edit Template Modal */}
      <Modal
        open={Boolean(editingTemplate)}
        onClose={() => setEditingTemplate(null)}
        title={editingTemplate ? `Edit Template — ${editingTemplate.eventType}` : ''}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingTemplate(null)}>
              Cancel
            </Button>
            <Button type="submit" form="edit-tpl-form" variant="primary">
              Save Template
            </Button>
          </>
        }
      >
        <form id="edit-tpl-form" onSubmit={handleSaveTemplate} className="auth-form">
          <Select
            label="Default Channel"
            value={templateForm.channel}
            onChange={(e) => setTemplateForm((prev) => ({ ...prev, channel: e.target.value }))}
            options={Object.values(NOTIFICATION_CHANNELS).map((ch) => ({ value: ch, label: ch }))}
          />
          <Input
            label="Subject"
            required
            value={templateForm.subject}
            onChange={(e) => setTemplateForm((prev) => ({ ...prev, subject: e.target.value }))}
          />
          <div className="field">
            <label htmlFor="tpl-body" className="field__label">
              Message Body
            </label>
            <textarea
              id="tpl-body"
              className="field__textarea"
              value={templateForm.body}
              onChange={(e) => setTemplateForm((prev) => ({ ...prev, body: e.target.value }))}
            />
          </div>
          <label className="ats-toggle-label">
            <input
              type="checkbox"
              checked={templateForm.isActive}
              onChange={(e) => setTemplateForm((prev) => ({ ...prev, isActive: e.target.checked }))}
            />
            <span>Template Active</span>
          </label>
        </form>
      </Modal>
    </div>
  );
}
