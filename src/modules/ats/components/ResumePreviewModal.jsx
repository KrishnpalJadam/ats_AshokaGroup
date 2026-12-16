import { FileText, Mail, MapPin, Phone } from 'lucide-react';
import { Avatar, Badge, Button, Modal } from '../../../components';
import { formatDate } from '../../../utils';

export function ResumePreviewModal({ candidate, application = null, onClose }) {
  if (!candidate) return null;

  return (
    <Modal
      open={Boolean(candidate)}
      onClose={onClose}
      title={`Resume Preview — ${candidate.fullName}`}
      subtitle={candidate.resumeFileName || 'Candidate_Resume.pdf'}
      size="md"
      footer={
        <Button variant="primary" onClick={onClose}>
          Close Preview
        </Button>
      }
    >
      <div className="resume-sheet">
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
    </Modal>
  );
}
