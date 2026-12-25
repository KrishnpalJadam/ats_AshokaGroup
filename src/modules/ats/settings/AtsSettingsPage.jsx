import { Building2, Edit3, Mail, MapPin, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge, Button, Card, Input, Modal, PageHeader } from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useToast } from '../../../hooks/useToast';

export function AtsSettingsPage() {
  const { atsSettings, updateAtsSettings } = useAtsData();
  const toast = useToast();

  const [editTarget, setEditTarget] = useState(null); // 'company' | 'notification' | null
  const [saving, setSaving] = useState(false);

  const [companyForm, setCompanyForm] = useState(atsSettings.company || {});
  const [notifNumberForm, setNotifNumberForm] = useState(atsSettings.notificationNumber || {});

  useEffect(() => {
    if (atsSettings?.company) {
      setCompanyForm(atsSettings.company);
    }
    if (atsSettings?.notificationNumber) {
      setNotifNumberForm(atsSettings.notificationNumber);
    }
  }, [atsSettings]);

  const openEditCompany = () => {
    setCompanyForm(atsSettings.company || {});
    setEditTarget('company');
  };

  const openEditNotification = () => {
    setNotifNumberForm(atsSettings.notificationNumber || {});
    setEditTarget('notification');
  };

  const handleSaveCompany = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateAtsSettings({ company: companyForm });
      toast.success('Company settings updated.');
      setEditTarget(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to update company settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotification = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateAtsSettings({ notificationNumber: notifNumberForm });
      toast.success('Official recruitment notification number updated.');
      setEditTarget(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to update notification settings.');
    } finally {
      setSaving(false);
    }
  };

  const company = atsSettings?.company || {};
  const notifNumber = atsSettings?.notificationNumber || {};

  return (
    <div>
      <PageHeader
        title="ATS Settings"
        subtitle="Ashoka Group company profile and official recruitment contact details."
        badge={<Badge tone="mint">Live Database</Badge>}
      />

      <div className="settings-grid">
        <Card
          title="Company Settings"
          icon={<Building2 size={17} />}
          headerAction={
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Edit3 size={13} />}
              onClick={openEditCompany}
            >
              Edit
            </Button>
          }
        >
          <div className="detail-grid">
            <div>
              <div className="detail-item__label">HR Contact Email</div>
              <div className="detail-item__value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Mail size={13} color="var(--color-green)" />
                <span>{company.email || 'Not configured'}</span>
              </div>
            </div>
            <div>
              <div className="detail-item__label">Corporate Contact Phone</div>
              <div className="detail-item__value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Phone size={13} color="var(--color-green)" />
                <span>{company.phone || 'Not configured'}</span>
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div className="detail-item__label">Corporate Office Address</div>
              <div className="detail-item__value" style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                <MapPin size={13} color="var(--color-green)" style={{ marginTop: 3, flexShrink: 0 }} />
                <span>{company.address || 'Not configured'}</span>
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div className="detail-item__label">Logo Reference Label</div>
              <div className="detail-item__value">{company.logoLabel || 'Not configured'}</div>
            </div>
          </div>
        </Card>

        <Card
          title="Official Recruitment Notification Number"
          icon={<Phone size={17} />}
          headerAction={
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Edit3 size={13} />}
              onClick={openEditNotification}
            >
              Edit
            </Button>
          }
        >
          <div className="detail-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div>
              <div className="detail-item__label">Reserved Ashoka Group Notification Number</div>
              <div className="detail-item__value" style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-navy)' }}>
                {notifNumber.number || 'Not configured'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                Official contact number displayed for recruitment communications.
              </div>
            </div>
            <div>
              <div className="detail-item__label">Line Label</div>
              <div className="detail-item__value">{notifNumber.label || 'Not configured'}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Edit Company Settings Popup */}
      <Modal
        open={editTarget === 'company'}
        onClose={() => setEditTarget(null)}
        title="Edit Company Settings"
        subtitle="Update Ashoka Group HR contact details and corporate office info."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" form="edit-company-form" variant="primary" loading={saving}>
              Save Changes
            </Button>
          </>
        }
      >
        <form id="edit-company-form" onSubmit={handleSaveCompany} className="auth-form">
          <div className="form-grid-2">
            <Input
              label="HR Contact Email"
              type="email"
              required
              value={companyForm.email || ''}
              onChange={(e) =>
                setCompanyForm((prev) => ({ ...prev, email: e.target.value }))
              }
            />
            <Input
              label="Corporate Contact Phone"
              value={companyForm.phone || ''}
              onChange={(e) =>
                setCompanyForm((prev) => ({ ...prev, phone: e.target.value }))
              }
            />
          </div>

          <Input
            label="Corporate Office Address"
            value={companyForm.address || ''}
            onChange={(e) =>
              setCompanyForm((prev) => ({ ...prev, address: e.target.value }))
            }
          />
          <Input
            label="Logo Reference Label"
            value={companyForm.logoLabel || ''}
            onChange={(e) =>
              setCompanyForm((prev) => ({ ...prev, logoLabel: e.target.value }))
            }
          />
        </form>
      </Modal>

      {/* Edit Official Recruitment Notification Number Popup */}
      <Modal
        open={editTarget === 'notification'}
        onClose={() => setEditTarget(null)}
        title="Edit Recruitment Notification Number"
        subtitle="Update the official number displayed for recruitment communications."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" form="edit-notif-form" variant="primary" loading={saving}>
              Save Changes
            </Button>
          </>
        }
      >
        <form id="edit-notif-form" onSubmit={handleSaveNotification} className="auth-form">
          <Input
            label="Reserved Ashoka Group Notification Number"
            required
            value={notifNumberForm.number || ''}
            onChange={(e) =>
              setNotifNumberForm((prev) => ({ ...prev, number: e.target.value }))
            }
          />
          <Input
            label="Line Label"
            value={notifNumberForm.label || ''}
            onChange={(e) =>
              setNotifNumberForm((prev) => ({ ...prev, label: e.target.value }))
            }
          />
        </form>
      </Modal>
    </div>
  );
}
