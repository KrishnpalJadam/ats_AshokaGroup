import { MOCK_APPLICATIONS } from './applications';
import { MOCK_ATS_ACTIVITIES } from './atsActivities';
import { MOCK_BRANDS } from './brands';
import { MOCK_CANDIDATES } from './candidates';
import { MOCK_INVITATION } from './invitations';
import {
  MOCK_ASSESSMENTS,
  MOCK_ASSESSMENT_SUBMISSIONS,
  MOCK_INTERVIEWS,
  MOCK_OFFERS,
  MOCK_ONBOARDINGS,
  MOCK_SELECTIONS,
} from './hiringProcess';
import { MOCK_JOBS } from './jobs';
import { MOCK_MASTER_ACTIVITIES } from './masterActivities';
import { MOCK_NOTIFICATIONS } from './notifications';
import { MOCK_PERMISSIONS, ROLE_PERMISSIONS } from './permissions';
import { MOCK_PROJECTS } from './projects';
import {
  MOCK_ATS_SETTINGS,
  MOCK_NOTIFICATION_LOGS,
  MOCK_NOTIFICATION_TEMPLATES,
} from './phase6Data';
import { MOCK_REQUISITIONS } from './requisitions';
import { MOCK_SAMPLE_FORMS, getSampleFormById } from './sampleForms';
import { MOCK_SOFTWARE_MODULES } from './softwareModules';
import { MOCK_USERS } from './users';
import { MOCK_WORKSPACES } from './workspaces';

export {
  MOCK_APPLICATIONS,
  MOCK_ASSESSMENTS,
  MOCK_ASSESSMENT_SUBMISSIONS,
  MOCK_ATS_ACTIVITIES,
  MOCK_ATS_SETTINGS,
  MOCK_BRANDS,
  MOCK_CANDIDATES,
  MOCK_INTERVIEWS,
  MOCK_INVITATION,
  MOCK_JOBS,
  MOCK_MASTER_ACTIVITIES,
  MOCK_NOTIFICATIONS,
  MOCK_NOTIFICATION_LOGS,
  MOCK_NOTIFICATION_TEMPLATES,
  MOCK_OFFERS,
  MOCK_ONBOARDINGS,
  MOCK_PERMISSIONS,
  MOCK_PROJECTS,
  MOCK_REQUISITIONS,
  MOCK_SAMPLE_FORMS,
  MOCK_SELECTIONS,
  MOCK_SOFTWARE_MODULES,
  MOCK_USERS,
  MOCK_WORKSPACES,
  ROLE_PERMISSIONS,
  getSampleFormById,
};

export function getBrandById(brandId) {
  return MOCK_BRANDS.find((brand) => brand.id === brandId) || null;
}

export function getJobById(jobId) {
  return MOCK_JOBS.find((job) => job.id === jobId) || null;
}

export function getCandidateById(candidateId) {
  return MOCK_CANDIDATES.find((candidate) => candidate.id === candidateId) || null;
}

export function getWorkspaceById(workspaceId) {
  return MOCK_WORKSPACES.find((workspace) => workspace.id === workspaceId) || null;
}

export function getEnrichedApplications() {
  return MOCK_APPLICATIONS.map((application) => {
    const candidate = getCandidateById(application.candidateId);
    const job = getJobById(application.jobId);
    const brand = getBrandById(application.brandId);
    return {
      ...application,
      candidate,
      job,
      brand,
    };
  });
}
