import {
  Building2,
  Edit3,
  Globe,
  Mail,
  Phone,
  Plus,
  Settings,
  Tag,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Badge,
  BrandLogo,
  Button,
  Card,
  DataTable,
  Input,
  Modal,
  PageHeader,
} from '../../../components';
import { ROUTES } from '../../../config/routes';
import { useAtsData } from '../../../hooks/useAtsData';
import { useToast } from '../../../hooks/useToast';
import {
  ADDITIONAL_PIPELINE_STATUSES,
  PIPELINE_STAGES,
} from '../../../types';

const MASTER_LIST_SECTIONS = [
  { key: 'departments', title: 'Departments', placeholder: 'Add department...' },
  { key: 'jobCategories', title: 'Job Categories', placeholder: 'Add job category...' },
  { key: 'locations', title: 'Locations', placeholder: 'Add location...' },
  // {
  //   key: 'reportingLocations',
  //   title: 'Reporting Locations',
  //   placeholder: 'Add reporting location...',
  // },
  // { key: 'employmentTypes', title: 'Employment Types', placeholder: 'Add employment type...' },
];

export function AtsSettingsPage() {
  const {
    brands,
    atsSettings,
    notificationTemplates,
    updateAtsSettings,
    updateBrandConfig,
  } = useAtsData();

  const toast = useToast();
  const [activeTab, setActiveTab] = useState('company'); // 'company' | 'brands' | 'lists'
  const [notice, setNotice] = useState('');
  const [savingCompany, setSavingCompany] = useState(false);
  const [savingBrand, setSavingBrand] = useState(false);

  const [companyForm, setCompanyForm] = useState(atsSettings.company || {});
  const [notifNumberForm, setNotifNumberForm] = useState(atsSettings.notificationNumber || {});
  const [newListInputs, setNewListInputs] = useState({});

  useEffect(() => {
    if (atsSettings?.company) {
      setCompanyForm(atsSettings.company);
    }
    if (atsSettings?.notificationNumber) {
      setNotifNumberForm(atsSettings.notificationNumber);
    }
  }, [atsSettings]);

  const [editingBrand, setEditingBrand] = useState(null);
  const [brandForm, setBrandForm] = useState({
    websiteDomain: '',
    headquarters: '',
    tagline: '',
    isActive: true,
  });

  const handleSaveCompany = async (event) => {
    event.preventDefault();
    setSavingCompany(true);
    try {
      await updateAtsSettings({
        company: companyForm,
        notificationNumber: notifNumberForm,
      });
      const msg = 'Saved Company Settings & Official Recruitment Notification Number.';
      setNotice(msg);
      toast.success(msg);
    } catch (err) {
      toast.error(err?.message || 'Failed to save settings.');
    } finally {
      setSavingCompany(false);
    }
  };

  const handleAddListItem = (listKey, event) => {
    event.preventDefault();
    const val = (newListInputs[listKey] || '').trim();
    if (!val) return;
    const current = atsSettings[listKey] || [];
    if (current.some((item) => item.toLowerCase() === val.toLowerCase())) return;
    updateAtsSettings({ [listKey]: [...current, val] });
    setNewListInputs((prev) => ({ ...prev, [listKey]: '' }));
    setNotice(`Added "${val}" to settings.`);
  };

  const handleRemoveListItem = (listKey, value) => {
    const current = atsSettings[listKey] || [];
    updateAtsSettings({ [listKey]: current.filter((item) => item !== value) });
  };

  const openBrandModal = (brand) => {
    setEditingBrand(brand);
    setBrandForm({
      websiteDomain: brand.websiteDomain || '',
      headquarters: brand.headquarters || '',
      tagline: brand.tagline || '',
      isActive: Boolean(brand.isActive),
    });
  };

  const handleSaveBrand = async (event) => {
    event.preventDefault();
    if (!editingBrand) return;
    setSavingBrand(true);
    try {
      await updateBrandConfig(editingBrand.id, brandForm);
      const msg = `Updated brand configuration for ${editingBrand.name}.`;
      setNotice(msg);
      toast.success(msg);
      setEditingBrand(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to update brand.');
    } finally {
      setSavingBrand(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="ATS Settings"
        subtitle="Configure Ashoka Group company profile, career brands, and recruitment notification settings."
        badge={<Badge tone="mint">Live Database</Badge>}
      />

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

      <div className="tab-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'company'}
          className={`tab-btn ${activeTab === 'company' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('company')}
        >
          Company &amp; Notification Settings
        </button>
        {/* <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'brands'}
          className={`tab-btn ${activeTab === 'brands' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('brands')}
        >
          Brand Management ({brands.length})
        </button> */}

      </div>

      {/* Tab 1: Company, Reserved Notification Number & Google Integration */}
      {activeTab === 'company' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <form onSubmit={handleSaveCompany} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="settings-grid">
              <Card title="Company Settings" icon={<Building2 size={17} />}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>




                  <div className="form-grid-2">
                    <Input
                      label="HR Contact Email"
                      type="email"
                      value={companyForm.email}
                      onChange={(e) =>
                        setCompanyForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                    />
                    <Input
                      label="Corporate Contact Phone"
                      value={companyForm.phone}
                      onChange={(e) =>
                        setCompanyForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                    />
                  </div>

                  <Input
                    label="Corporate Office Address"
                    value={companyForm.address}
                    onChange={(e) =>
                      setCompanyForm((prev) => ({ ...prev, address: e.target.value }))
                    }
                  />
                  <Input
                    label="Logo Reference Label"
                    value={companyForm.logoLabel}
                    onChange={(e) =>
                      setCompanyForm((prev) => ({ ...prev, logoLabel: e.target.value }))
                    }
                  />
                </div>
              </Card>

              <Card title="Official Recruitment Notification Number" icon={<Phone size={17} />}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <Input
                    label="Reserved Ashoka Group Notification Number"
                    value={notifNumberForm.number}
                    onChange={(e) =>
                      setNotifNumberForm((prev) => ({ ...prev, number: e.target.value }))
                    }
                    helperText="Mock configuration only — not connected to live telephony or WhatsApp Business API."
                  />

                  <Input
                    label="Line Label"
                    value={notifNumberForm.label}
                    onChange={(e) =>
                      setNotifNumberForm((prev) => ({ ...prev, label: e.target.value }))
                    }
                  />


                </div>
              </Card>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" variant="primary" size="md" loading={savingCompany}>
                Save Company &amp; Notification Settings
              </Button>
            </div>
          </form>

          {/* Future Gmail / Google Workspace Integration Placeholder */}

        </div>
      )}

      {/* Tab 2: Brand Management (Confirmed Brands Only) */}
      {activeTab === 'brands' && (
        <Card
          title="Confirmed Ashoka Group Career Brands"
          subtitle="Only TeaMax Cafe, London Kids, Alphabetz, and Ashoka Group are active across the ATS."
          icon={<Tag size={17} />}
          noPadding
        >
          <DataTable
            rowKey="id"
            data={brands}
            paginated={false}
            columns={[
              {
                key: 'name',
                label: 'Brand Name',
                render: (row) => (
                  <Badge style={{ backgroundColor: row.badgeBg, color: row.badgeText }}>
                    {row.name}
                  </Badge>
                ),
              },
              { key: 'category', label: 'Category' },
              {
                key: 'website',
                label: 'Career Website Domain',
                render: (row) => (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Globe size={13} color="var(--color-green)" />
                    <span>{row.websiteDomain}</span>
                  </span>
                ),
              },
              { key: 'headquarters', label: 'Headquarters' },
              {
                key: 'status',
                label: 'Status',
                render: (row) => (
                  <Badge tone={row.isActive ? 'mint' : 'neutral'}>
                    {row.isActive ? 'Active' : 'Inactive'}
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
                    title="Edit brand settings"
                    onClick={() => openBrandModal(row)}
                  >
                    <Edit3 size={15} />
                  </button>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* Tab 3: Other Settings (Master Lists, Pipeline Stages, Templates) */}
      {/* {activeTab === 'lists' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="settings-grid">
            {MASTER_LIST_SECTIONS.map((section) => {
              const items = atsSettings[section.key] || [];
              return (
                <Card key={section.key} title={section.title} icon={<Settings size={16} />}>
                  <div className="tag-list" style={{ marginBottom: 12 }}>
                    {items.map((item) => (
                      <span key={item} className="tag-chip">
                        <span>{item}</span>
                        <button
                          type="button"
                          className="tag-chip__remove"
                          onClick={() => handleRemoveListItem(section.key, item)}
                          aria-label={`Remove ${item}`}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => handleAddListItem(section.key, e)}
                    style={{ display: 'flex', gap: 8 }}
                  >
                    <div style={{ flex: 1 }}>
                      <Input
                        placeholder={section.placeholder}
                        value={newListInputs[section.key] || ''}
                        onChange={(e) =>
                          setNewListInputs((prev) => ({
                            ...prev,
                            [section.key]: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <Button type="submit" variant="secondary" leftIcon={<Plus size={14} />}>
                      Add
                    </Button>
                  </form>
                </Card>
              );
            })}


          </div>


        </div>
      )} */}

      {/* Edit Brand Modal */}
      <Modal
        open={Boolean(editingBrand)}
        onClose={() => setEditingBrand(null)}
        title={editingBrand ? `Edit Brand — ${editingBrand.name}` : ''}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingBrand(null)}>
              Cancel
            </Button>
            <Button type="submit" form="edit-brand-form" variant="primary" loading={savingBrand}>
              Save Brand
            </Button>
          </>
        }
      >
        <form id="edit-brand-form" onSubmit={handleSaveBrand} className="auth-form">
          <Input
            label="Career Website Domain"
            required
            value={brandForm.websiteDomain}
            onChange={(e) =>
              setBrandForm((prev) => ({ ...prev, websiteDomain: e.target.value }))
            }
          />
          <Input
            label="Headquarters"
            required
            value={brandForm.headquarters}
            onChange={(e) =>
              setBrandForm((prev) => ({ ...prev, headquarters: e.target.value }))
            }
          />
          <Input
            label="Brand Tagline"
            value={brandForm.tagline}
            onChange={(e) => setBrandForm((prev) => ({ ...prev, tagline: e.target.value }))}
          />
          <label className="ats-toggle-label">
            <input
              type="checkbox"
              checked={brandForm.isActive}
              onChange={(e) =>
                setBrandForm((prev) => ({ ...prev, isActive: e.target.checked }))
              }
            />
            <span>Brand Active</span>
          </label>
        </form>
      </Modal>
    </div>
  );
}
