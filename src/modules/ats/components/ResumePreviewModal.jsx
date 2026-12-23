import { Download, ExternalLink, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { Avatar, Badge, Button, Modal } from '../../../components';
import { formatDate } from '../../../utils';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

function getPreviewKind(url = '', fileName = '') {
  const target = `${fileName} ${url}`.toLowerCase();
  if (target.includes('.pdf')) return 'pdf';
  if (target.includes('.doc') || target.includes('.docx')) return 'office';
  if (/\.(png|jpe?g|webp|gif)(\?|$)/i.test(target)) return 'image';
  return 'pdf';
}

function buildProxiedUrl(url, fileName, download = false) {
  if (!url) return '';
  if (url.includes('res.cloudinary.com')) {
    const params = new URLSearchParams({
      url,
      fileName: fileName || 'resume.pdf',
      ...(download ? { download: '1' } : {}),
    });
    return `${API_BASE_URL}/uploads/preview?${params.toString()}`;
  }
  return url;
}

export function ResumePreviewModal({ candidate, application = null, onClose }) {
  if (!candidate) return null;

  const resumeUrl = (candidate.resumeFileUrl || candidate.resumeUrl || '').trim();
  const hasActualResume = Boolean(resumeUrl);
  const previewKind = hasActualResume
    ? getPreviewKind(resumeUrl, candidate.resumeFileName)
    : null;
  const viewUrl = hasActualResume
    ? buildProxiedUrl(resumeUrl, candidate.resumeFileName, false)
    : '';
  const downloadUrl = hasActualResume
    ? buildProxiedUrl(resumeUrl, candidate.resumeFileName, true)
    : '';
  const iframeSrc =
    previewKind === 'office'
      ? `https://docs.google.com/gview?url=${encodeURIComponent(viewUrl)}&embedded=true`
      : viewUrl;

  return (
    <Modal
      open={Boolean(candidate)}
      onClose={onClose}
      title={`Resume Preview — ${candidate.fullName}`}
      subtitle={candidate.resumeFileName || 'Candidate_Resume.pdf'}
      size={hasActualResume ? 'lg' : 'md'}
      footer={
        <>
          {hasActualResume && (
            <>
              <a
                href={viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none' }}
              >
                <Button variant="secondary" leftIcon={<ExternalLink size={14} />}>
                  Open in New Tab
                </Button>
              </a>
              <a
                href={downloadUrl}
                download={candidate.resumeFileName || 'resume'}
                style={{ textDecoration: 'none' }}
              >
                <Button variant="secondary" leftIcon={<Download size={14} />}>
                  Download Resume
                </Button>
              </a>
            </>
          )}
          <Button variant="primary" onClick={onClose}>
            Close Preview
          </Button>
        </>
      }
    >
      {hasActualResume ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              padding: '8px 12px',
              borderRadius: 8,
              backgroundColor: 'var(--bg-subtle, #F8FAFC)',
              border: '1px solid var(--border-subtle, #E2E8F0)',
              fontSize: 12.5,
              color: 'var(--text-secondary)',
            }}
          >
            <span>
              <strong>{candidate.fullName}</strong>
              {candidate.phone ? ` • ${candidate.phone}` : ''}
              {candidate.email ? ` • ${candidate.email}` : ''}
            </span>
            <Badge tone="mint">
              <FileText size={12} />
              <span>{candidate.resumeFileName || 'Uploaded Resume'}</span>
            </Badge>
          </div>

          {previewKind === 'image' ? (
            <div
              style={{
                border: '1px solid var(--border-subtle, #E2E8F0)',
                borderRadius: 10,
                overflow: 'hidden',
                background: '#fff',
                textAlign: 'center',
                maxHeight: '65vh',
                overflowY: 'auto',
              }}
            >
              <img
                src={resumeUrl}
                alt={`Resume of ${candidate.fullName}`}
                style={{ maxWidth: '100%', height: 'auto', display: 'block', margin: '0 auto' }}
              />
            </div>
          ) : (
            <iframe
              title={`Resume of ${candidate.fullName}`}
              src={iframeSrc}
              style={{
                width: '100%',
                height: '62vh',
                minHeight: 460,
                border: '1px solid var(--border-subtle, #E2E8F0)',
                borderRadius: 10,
                backgroundColor: '#fff',
              }}
            />
          )}
        </div>
      ) : (
        <div className="resume-sheet">
          <div
            style={{
              fontSize: 12,
              color: 'var(--text-muted)',
              backgroundColor: 'var(--bg-subtle, #F8FAFC)',
              border: '1px solid var(--border-subtle, #E2E8F0)',
              borderRadius: 8,
              padding: '8px 10px',
            }}
          >
            No uploaded resume file URL is attached to this candidate yet — displaying profile summary.
          </div>

          <div className="resume-sheet__top">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar initials={candidate.initials} size="lg" bgColor="#172B40" />
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {candidate.fullName}
                </h3>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {candidate.currentTitle} &middot; {candidate.currentCompany}
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 12,
                    flexWrap: 'wrap',
                    marginTop: 6,
                    fontSize: 12,
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>
                    <Mail size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {candidate.email}
                  </span>
                  <span>
                    <Phone size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {candidate.phone}
                  </span>
                  <span>
                    <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {candidate.currentLocation}
                  </span>
                </div>
              </div>
            </div>

            <Badge tone="mint">
              <FileText size={12} />
              <span>{candidate.resumeFileName}</span>
            </Badge>
          </div>

          <div>
            <div className="resume-sheet__section-title">Professional Summary</div>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {candidate.resumeSummary ||
                `${candidate.totalExperienceYears} years of experience as ${candidate.currentTitle} at ${candidate.currentCompany}.`}
            </p>
          </div>

          <div className="detail-grid">
            <div>
              <div className="detail-item__label">Total Experience</div>
              <div className="detail-item__value">{candidate.totalExperienceYears} Years</div>
            </div>
            <div>
              <div className="detail-item__label">Education</div>
              <div className="detail-item__value">{candidate.education || 'Graduate'}</div>
            </div>
            <div>
              <div className="detail-item__label">Resume Uploaded</div>
              <div className="detail-item__value">{formatDate(candidate.resumeUpdatedAt)}</div>
            </div>
            {application && (
              <div>
                <div className="detail-item__label">Applied Role</div>
                <div className="detail-item__value">
                  {application.job?.title || 'Open Position'} ({application.applicationCode})
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="resume-sheet__section-title">Key Skills</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(candidate.skills || []).map((skill) => (
                <Badge key={skill} tone="navy">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
