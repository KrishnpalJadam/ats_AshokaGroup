import { useCallback, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  MOCK_APPLICATIONS,
  MOCK_ASSESSMENTS,
  MOCK_ASSESSMENT_SUBMISSIONS,
  MOCK_ATS_ACTIVITIES,
  MOCK_ATS_SETTINGS,
  MOCK_BRANDS,
  MOCK_CANDIDATES,
  MOCK_INTERVIEWS,
  MOCK_JOBS,
  MOCK_NOTIFICATION_LOGS,
  MOCK_NOTIFICATION_TEMPLATES,
  MOCK_OFFERS,
  MOCK_ONBOARDINGS,
  MOCK_REQUISITIONS,
  MOCK_SELECTIONS,
  getBrandById,
} from '../mock';
import {
  APPLICATION_STATUSES,
  ASSESSMENT_KINDS,
  DEFAULT_ONBOARDING_ITEMS,
  JOB_STATUSES,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_DELIVERY_STATUSES,
  NOTIFICATION_EVENTS,
  OFFER_STATUSES,
  ONBOARDING_DOC_STATUSES,
  REQUISITION_STATUSES,
  SELECTION_DECISIONS,
} from '../types';
import {
  getStorageItem,
  setStorageItem,
} from '../utils';
import { AtsDataContext } from './contexts';

const STORAGE_KEYS = {
  REQUISITIONS: 'ashoka_ats_requisitions_v6',
  JOBS: 'ashoka_ats_jobs_v6',
  CANDIDATES: 'ashoka_ats_candidates_v6',
  APPLICATIONS: 'ashoka_ats_applications_v6',
  ACTIVITIES: 'ashoka_ats_activities_v6',
  ASSESSMENTS: 'ashoka_ats_assessments_v6',
  SUBMISSIONS: 'ashoka_ats_submissions_v6',
  INTERVIEWS: 'ashoka_ats_interviews_v6',
  SELECTIONS: 'ashoka_ats_selections_v6',
  OFFERS: 'ashoka_ats_offers_v6',
  ONBOARDINGS: 'ashoka_ats_onboardings_v6',
  NOTIFICATION_LOGS: 'ashoka_ats_notif_logs_v6',
  NOTIFICATION_TEMPLATES: 'ashoka_ats_notif_templates_v6',
  SETTINGS: 'ashoka_ats_settings_v6',
  BRANDS: 'ashoka_ats_brands_v6',
};

function mapStageToDashboardStatus(stage) {
  switch (stage) {
    case 'Applied':
      return APPLICATION_STATUSES.APPLIED;
    case 'Shortlisted':
      return APPLICATION_STATUSES.SHORTLISTED;
    case 'Scheduled for Interview':
    case 'Interviewed':
    case 'Second Round':
    case 'Exercise / Task':
      return APPLICATION_STATUSES.INTERVIEW;
    case 'Offer Letter':
      return APPLICATION_STATUSES.OFFERED;
    case 'Acceptance':
    case 'Onboarding':
      return APPLICATION_STATUSES.SELECTED;
    case 'Rejected':
      return APPLICATION_STATUSES.REJECTED;
    case 'Withdrawn':
    case 'On Hold':
    case 'No Show':
      return APPLICATION_STATUSES.SCREENING;
    default:
      return APPLICATION_STATUSES.APPLIED;
  }
}

function mapStageToNotificationEvent(stage) {
  switch (stage) {
    case 'Shortlisted':
      return NOTIFICATION_EVENTS.CANDIDATE_SHORTLISTED;
    case 'Scheduled for Interview':
    case 'Second Round':
      return NOTIFICATION_EVENTS.INTERVIEW_SCHEDULED;
    case 'Offer Letter':
      return NOTIFICATION_EVENTS.OFFER_RELEASED;
    case 'Acceptance':
      return NOTIFICATION_EVENTS.OFFER_ACCEPTED;
    case 'Onboarding':
      return NOTIFICATION_EVENTS.ONBOARDING_STARTED;
    default:
      return null;
  }
}

export function AtsDataProvider({ children }) {
  const { user } = useAuth();

  const [brands, setBrands] = useState(() => getStorageItem(STORAGE_KEYS.BRANDS, MOCK_BRANDS));
  const [requisitions, setRequisitions] = useState(() =>
    getStorageItem(STORAGE_KEYS.REQUISITIONS, MOCK_REQUISITIONS),
  );
  const [jobs, setJobs] = useState(() => getStorageItem(STORAGE_KEYS.JOBS, MOCK_JOBS));
  const [candidates, setCandidates] = useState(() =>
    getStorageItem(STORAGE_KEYS.CANDIDATES, MOCK_CANDIDATES),
  );
  const [applications, setApplications] = useState(() =>
    getStorageItem(STORAGE_KEYS.APPLICATIONS, MOCK_APPLICATIONS),
  );
  const [atsActivities, setAtsActivities] = useState(() =>
    getStorageItem(STORAGE_KEYS.ACTIVITIES, MOCK_ATS_ACTIVITIES),
  );
  const [assessments, setAssessments] = useState(() =>
    getStorageItem(STORAGE_KEYS.ASSESSMENTS, MOCK_ASSESSMENTS),
  );
  const [assessmentSubmissions, setAssessmentSubmissions] = useState(() =>
    getStorageItem(STORAGE_KEYS.SUBMISSIONS, MOCK_ASSESSMENT_SUBMISSIONS),
  );
  const [interviews, setInterviews] = useState(() =>
    getStorageItem(STORAGE_KEYS.INTERVIEWS, MOCK_INTERVIEWS),
  );
  const [selections, setSelections] = useState(() =>
    getStorageItem(STORAGE_KEYS.SELECTIONS, MOCK_SELECTIONS),
  );
  const [offers, setOffers] = useState(() => getStorageItem(STORAGE_KEYS.OFFERS, MOCK_OFFERS));
  const [onboardings, setOnboardings] = useState(() =>
    getStorageItem(STORAGE_KEYS.ONBOARDINGS, MOCK_ONBOARDINGS),
  );
  const [notificationLogs, setNotificationLogs] = useState(() =>
    getStorageItem(STORAGE_KEYS.NOTIFICATION_LOGS, MOCK_NOTIFICATION_LOGS),
  );
  const [notificationTemplates, setNotificationTemplates] = useState(() =>
    getStorageItem(STORAGE_KEYS.NOTIFICATION_TEMPLATES, MOCK_NOTIFICATION_TEMPLATES),
  );
  const [atsSettings, setAtsSettings] = useState(() =>
    getStorageItem(STORAGE_KEYS.SETTINGS, MOCK_ATS_SETTINGS),
  );

  const appendAtsActivity = useCallback((workspaceId, title, meta) => {
    const entry = {
      id: `ats-act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      workspaceId,
      title,
      meta,
      createdAt: new Date().toISOString(),
    };
    setAtsActivities((prev) => {
      const next = [entry, ...prev];
      setStorageItem(STORAGE_KEYS.ACTIVITIES, next);
      return next;
    });
  }, []);

  const logNotification = useCallback(
    ({
      workspaceId,
      applicationId,
      candidateId,
      jobId,
      eventType,
      channel = NOTIFICATION_CHANNELS.EMAIL,
      deliveryStatus = NOTIFICATION_DELIVERY_STATUSES.SENT,
      messagePreview = '',
    }) => {
      const entry = {
        id: `nlog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        workspaceId,
        applicationId,
        candidateId,
        jobId,
        eventType,
        channel,
        deliveryStatus,
        messagePreview:
          messagePreview || `Mock ${channel} notification for ${eventType}.`,
        unread: true,
        sentAt: new Date().toISOString(),
      };
      setNotificationLogs((prev) => {
        const next = [entry, ...prev];
        setStorageItem(STORAGE_KEYS.NOTIFICATION_LOGS, next);
        return next;
      });
      return entry;
    },
    [],
  );

  // Manpower Requisitions
  const addRequisition = useCallback(
    (payload) => {
      const prefix = payload.workspaceId === 'external-franchise' ? 'FRN' : 'INT';
      const codeNum = 100 + requisitions.length + 1;
      const newReq = {
        id: `req-${Date.now()}`,
        requisitionCode: `MPR-${prefix}-${codeNum}`,
        workspaceId: payload.workspaceId,
        jobTitle: payload.jobTitle.trim(),
        brandId: payload.brandId,
        clientName: (payload.clientName || '').trim() || getBrandById(payload.brandId)?.name || '',
        department: payload.department.trim(),
        vacancies: Number(payload.vacancies) || 1,
        jobLocation: payload.jobLocation.trim(),
        reportingLocation: payload.reportingLocation.trim(),
        employmentType: payload.employmentType,
        salaryRange: payload.salaryRange.trim(),
        experience: payload.experience.trim(),
        jobDescription: payload.jobDescription.trim(),
        hiringReason: payload.hiringReason.trim(),
        priority: payload.priority,
        status: payload.status || REQUISITION_STATUSES.DRAFT,
        requestedBy: user?.fullName || 'HR Team',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setRequisitions((prev) => {
        const next = [newReq, ...prev];
        setStorageItem(STORAGE_KEYS.REQUISITIONS, next);
        return next;
      });

      appendAtsActivity(
        newReq.workspaceId,
        'Manpower requisition created',
        `${newReq.jobTitle} (${newReq.requisitionCode}) • ${newReq.status}`,
      );

      return newReq;
    },
    [requisitions.length, user, appendAtsActivity],
  );

  const updateRequisition = useCallback(
    (reqId, payload) => {
      let updatedReq = null;
      setRequisitions((prev) => {
        const next = prev.map((req) => {
          if (req.id !== reqId) return req;
          updatedReq = {
            ...req,
            ...payload,
            jobTitle: payload.jobTitle !== undefined ? payload.jobTitle.trim() : req.jobTitle,
            department:
              payload.department !== undefined ? payload.department.trim() : req.department,
            vacancies:
              payload.vacancies !== undefined ? Number(payload.vacancies) || 1 : req.vacancies,
            updatedAt: new Date().toISOString(),
          };
          return updatedReq;
        });
        setStorageItem(STORAGE_KEYS.REQUISITIONS, next);
        return next;
      });

      if (updatedReq) {
        appendAtsActivity(
          updatedReq.workspaceId,
          'Manpower requisition updated',
          `${updatedReq.jobTitle} (${updatedReq.requisitionCode}) • ${updatedReq.status}`,
        );
      }
      return updatedReq;
    },
    [appendAtsActivity],
  );

  const updateRequisitionStatus = useCallback(
    (reqId, status) => {
      return updateRequisition(reqId, { status });
    },
    [updateRequisition],
  );

  // Jobs & Multi-Brand Publishing
  const createJob = useCallback(
    (payload) => {
      const prefix = payload.workspaceId === 'external-franchise' ? 'FRN' : 'INT';
      const codeNum = 100 + jobs.length + 1;
      const publishedWebsites = Array.isArray(payload.publishedWebsites)
        ? payload.publishedWebsites
        : [payload.brandId];
      const vacancies = Number(payload.vacancies) || 1;
      const jobLocation = payload.isAllIndia ? 'All India' : payload.jobLocation.trim();

      const newJob = {
        id: `job-${Date.now()}`,
        requisitionCode: `JOB-${prefix}-${codeNum}`,
        workspaceId: payload.workspaceId,
        brandId: payload.brandId,
        clientName: (payload.clientName || '').trim() || getBrandById(payload.brandId)?.name || '',
        title: payload.title.trim(),
        department: payload.department.trim(),
        location: jobLocation,
        jobLocation,
        reportingLocation: payload.reportingLocation.trim(),
        employmentType: payload.employmentType,
        openings: vacancies,
        vacancies,
        filledCount: 0,
        experienceRange: payload.experienceRange.trim(),
        salaryRange: payload.salaryRange.trim(),
        description: payload.description.trim(),
        responsibilities: Array.isArray(payload.responsibilities) ? payload.responsibilities : [],
        requiredSkills: Array.isArray(payload.requiredSkills) ? payload.requiredSkills : [],
        status: payload.status || JOB_STATUSES.DRAFT,
        publishedWebsites,
        isAllIndia: Boolean(payload.isAllIndia),
        relocationAvailable: Boolean(payload.relocationAvailable),
        customFormId: payload.customFormId || null,
        customQuizId: payload.customQuizId || null,
        hiringManagerId: user?.id || 'usr-krishna',
        recruiterId: user?.id || 'usr-krishna',
        postedAt: new Date().toISOString(),
        closingDate: payload.applicationDeadline
          ? `${payload.applicationDeadline}T18:00:00Z`
          : new Date().toISOString(),
        applicationDeadline: payload.applicationDeadline || '',
      };

      setJobs((prev) => {
        const next = [newJob, ...prev];
        setStorageItem(STORAGE_KEYS.JOBS, next);
        return next;
      });

      if (payload.sourceRequisitionId && newJob.status === JOB_STATUSES.PUBLISHED) {
        updateRequisitionStatus(payload.sourceRequisitionId, REQUISITION_STATUSES.PUBLISHED);
      }

      appendAtsActivity(
        newJob.workspaceId,
        newJob.status === JOB_STATUSES.PUBLISHED
          ? `Job published to ${newJob.publishedWebsites.length} brand portal(s)`
          : 'New job draft created',
        `${newJob.title} (${newJob.jobLocation})`,
      );

      return newJob;
    },
    [jobs.length, user, updateRequisitionStatus, appendAtsActivity],
  );

  const updateJob = useCallback(
    (jobId, payload) => {
      let updatedJob = null;
      setJobs((prev) => {
        const next = prev.map((job) => {
          if (job.id !== jobId) return job;
          const vacancies =
            payload.vacancies !== undefined ? Number(payload.vacancies) || 1 : job.vacancies;
          const isAllIndia =
            payload.isAllIndia !== undefined ? Boolean(payload.isAllIndia) : job.isAllIndia;
          const jobLocation = isAllIndia
            ? 'All India'
            : payload.jobLocation !== undefined
              ? payload.jobLocation.trim()
              : job.jobLocation;

          updatedJob = {
            ...job,
            ...payload,
            vacancies,
            openings: vacancies,
            isAllIndia,
            location: jobLocation,
            jobLocation,
            closingDate: payload.applicationDeadline
              ? `${payload.applicationDeadline}T18:00:00Z`
              : job.closingDate,
          };
          return updatedJob;
        });
        setStorageItem(STORAGE_KEYS.JOBS, next);
        return next;
      });

      if (updatedJob) {
        appendAtsActivity(
          updatedJob.workspaceId,
          'Job posting updated',
          `${updatedJob.title} • ${updatedJob.status}`,
        );
      }
      return updatedJob;
    },
    [appendAtsActivity],
  );

  const publishJob = useCallback(
    (jobId, selectedWebsites) => {
      const target = jobs.find((j) => j.id === jobId);
      const websites =
        Array.isArray(selectedWebsites) && selectedWebsites.length > 0
          ? selectedWebsites
          : target?.publishedWebsites?.length
            ? target.publishedWebsites
            : [target?.brandId || 'brd-ashoka-group'];

      const updated = updateJob(jobId, {
        status: JOB_STATUSES.PUBLISHED,
        publishedWebsites: websites,
      });

      if (updated) {
        const siteNames = websites
          .map((id) => getBrandById(id)?.name || id)
          .join(', ');
        appendAtsActivity(
          updated.workspaceId,
          'Job published across career portals',
          `${updated.title} live on: ${siteNames}`,
        );
      }
      return updated;
    },
    [jobs, updateJob, appendAtsActivity],
  );

  const closeJob = useCallback(
    (jobId) => {
      return updateJob(jobId, { status: JOB_STATUSES.CLOSED });
    },
    [updateJob],
  );

  // Phase 4: Candidate & Pipeline Actions
  const addCandidateNote = useCallback(
    (candidateId, text) => {
      const cleanText = (text || '').trim();
      if (!cleanText) return null;

      let targetCand = null;
      const newNote = {
        id: `note-${Date.now()}`,
        author: user?.fullName || 'Ashoka HR',
        text: cleanText,
        createdAt: new Date().toISOString(),
      };

      setCandidates((prev) => {
        const next = prev.map((c) => {
          if (c.id !== candidateId) return c;
          targetCand = {
            ...c,
            hrNotes: [newNote, ...(c.hrNotes || [])],
          };
          return targetCand;
        });
        setStorageItem(STORAGE_KEYS.CANDIDATES, next);
        return next;
      });

      if (targetCand) {
        appendAtsActivity(
          targetCand.workspaceId,
          'HR note added to candidate',
          `${targetCand.fullName}: "${cleanText.slice(0, 60)}"`,
        );
      }
      return newNote;
    },
    [user, appendAtsActivity],
  );

  const addCandidateTag = useCallback((candidateId, tag) => {
    const cleanTag = (tag || '').trim();
    if (!cleanTag) return;

    setCandidates((prev) => {
      const next = prev.map((c) => {
        if (c.id !== candidateId) return c;
        const existing = c.tags || [];
        if (existing.some((t) => t.toLowerCase() === cleanTag.toLowerCase())) return c;
        return { ...c, tags: [...existing, cleanTag] };
      });
      setStorageItem(STORAGE_KEYS.CANDIDATES, next);
      return next;
    });
  }, []);

  const removeCandidateTag = useCallback((candidateId, tag) => {
    setCandidates((prev) => {
      const next = prev.map((c) => {
        if (c.id !== candidateId) return c;
        return { ...c, tags: (c.tags || []).filter((t) => t !== tag) };
      });
      setStorageItem(STORAGE_KEYS.CANDIDATES, next);
      return next;
    });
  }, []);

  const mergeDuplicateCandidates = useCallback(
    (primaryId, duplicateId) => {
      const primary = candidates.find((c) => c.id === primaryId);
      const duplicate = candidates.find((c) => c.id === duplicateId);
      if (!primary || !duplicate) return false;

      const mergedTags = Array.from(
        new Set(
          [...(primary.tags || []), ...(duplicate.tags || [])].filter(
            (t) => t !== 'Potential Duplicate',
          ),
        ),
      );
      const mergedNotes = [
        ...(primary.hrNotes || []),
        ...(duplicate.hrNotes || []),
        {
          id: `note-merge-${Date.now()}`,
          author: user?.fullName || 'Ashoka HR',
          text: `Merged duplicate profile (${duplicate.fullName} / ${duplicate.email}) into this candidate record.`,
          createdAt: new Date().toISOString(),
        },
      ];

      setApplications((prev) => {
        const next = prev.map((app) =>
          app.candidateId === duplicateId ? { ...app, candidateId: primaryId } : app,
        );
        setStorageItem(STORAGE_KEYS.APPLICATIONS, next);
        return next;
      });

      setCandidates((prev) => {
        const next = prev
          .filter((c) => c.id !== duplicateId)
          .map((c) =>
            c.id === primaryId ? { ...c, tags: mergedTags, hrNotes: mergedNotes } : c,
          );
        setStorageItem(STORAGE_KEYS.CANDIDATES, next);
        return next;
      });

      appendAtsActivity(
        primary.workspaceId,
        'Duplicate candidate profiles merged',
        `Merged ${duplicate.fullName} into ${primary.fullName}`,
      );

      return true;
    },
    [candidates, user, appendAtsActivity],
  );

  const updateApplicationStage = useCallback(
    (applicationId, newStage, noteText = '') => {
      let updatedApp = null;
      const nowIso = new Date().toISOString();

      setApplications((prev) => {
        const next = prev.map((app) => {
          if (app.id !== applicationId) return app;
          const prevTimeline = (app.timeline || []).map((t) => ({
            ...t,
            status: 'Completed',
          }));
          const stepNote =
            noteText.trim() || `Stage updated to ${newStage} by ${user?.fullName || 'HR'}`;

          updatedApp = {
            ...app,
            stage: newStage,
            status: mapStageToDashboardStatus(newStage),
            updatedAt: nowIso,
            timeline: [
              ...prevTimeline,
              {
                label: newStage,
                status: 'Current',
                date: nowIso,
                note: stepNote,
              },
            ],
          };
          return updatedApp;
        });
        setStorageItem(STORAGE_KEYS.APPLICATIONS, next);
        return next;
      });

      if (updatedApp) {
        const cand = candidates.find((c) => c.id === updatedApp.candidateId);
        const job = jobs.find((j) => j.id === updatedApp.jobId);
        appendAtsActivity(
          updatedApp.workspaceId,
          `Pipeline stage updated to ${newStage}`,
          `${cand?.fullName || 'Candidate'} • ${job?.title || 'Job'}`,
        );

        const mappedEvent = mapStageToNotificationEvent(newStage);
        if (mappedEvent) {
          logNotification({
            workspaceId: updatedApp.workspaceId,
            applicationId: updatedApp.id,
            candidateId: updatedApp.candidateId,
            jobId: updatedApp.jobId,
            eventType: mappedEvent,
            channel:
              mappedEvent === NOTIFICATION_EVENTS.CANDIDATE_SHORTLISTED ||
              mappedEvent === NOTIFICATION_EVENTS.ONBOARDING_STARTED
                ? NOTIFICATION_CHANNELS.WHATSAPP
                : NOTIFICATION_CHANNELS.EMAIL,
            deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
            messagePreview: `${mappedEvent} update sent to ${cand?.fullName || 'Candidate'} for ${job?.title || 'Role'}.`,
          });
        }
      }
      return updatedApp;
    },
    [user, candidates, jobs, appendAtsActivity, logNotification],
  );

  const updateApplicationInterview = useCallback(
    (applicationId, interviewDetails) => {
      let updatedApp = null;
      const nowIso = new Date().toISOString();

      setApplications((prev) => {
        const next = prev.map((app) => {
          if (app.id !== applicationId) return app;
          updatedApp = {
            ...app,
            interviewDate: interviewDetails.date
              ? `${interviewDetails.date}T10:00:00Z`
              : app.interviewDate,
            interviewDetails,
            updatedAt: nowIso,
          };
          return updatedApp;
        });
        setStorageItem(STORAGE_KEYS.APPLICATIONS, next);
        return next;
      });

      if (updatedApp) {
        const cand = candidates.find((c) => c.id === updatedApp.candidateId);
        appendAtsActivity(
          updatedApp.workspaceId,
          'Interview details updated',
          `${cand?.fullName || 'Candidate'} • ${interviewDetails.date}${interviewDetails.time ? ` (${interviewDetails.time})` : ''}`,
        );
      }
      return updatedApp;
    },
    [candidates, appendAtsActivity],
  );

  const reassignApplicationJob = useCallback(
    (applicationId, targetJobId, reason = '') => {
      const targetJob = jobs.find((j) => j.id === targetJobId);
      if (!targetJob) return null;

      let updatedApp = null;
      let oldJobTitle = '';
      const nowIso = new Date().toISOString();

      setApplications((prev) => {
        const next = prev.map((app) => {
          if (app.id !== applicationId) return app;
          const oldJob = jobs.find((j) => j.id === app.jobId);
          oldJobTitle = oldJob?.title || 'Previous Job';
          const prevTimeline = (app.timeline || []).map((t) => ({
            ...t,
            status: 'Completed',
          }));

          updatedApp = {
            ...app,
            jobId: targetJob.id,
            brandId: targetJob.brandId,
            stage: 'Shortlisted',
            status: APPLICATION_STATUSES.SHORTLISTED,
            updatedAt: nowIso,
            notes:
              reason.trim() ||
              `Reassigned from ${oldJobTitle} to ${targetJob.title} based on HR screening.`,
            timeline: [
              ...prevTimeline,
              {
                label: `Reassigned to ${targetJob.title}`,
                status: 'Current',
                date: nowIso,
                note: `Moved from ${oldJobTitle} to ${targetJob.title} by ${
                  user?.fullName || 'HR'
                }`,
              },
            ],
          };
          return updatedApp;
        });
        setStorageItem(STORAGE_KEYS.APPLICATIONS, next);
        return next;
      });

      if (updatedApp) {
        const cand = candidates.find((c) => c.id === updatedApp.candidateId);
        appendAtsActivity(
          updatedApp.workspaceId,
          'Application moved to suitable job',
          `${cand?.fullName || 'Candidate'}: ${oldJobTitle} → ${targetJob.title}`,
        );
        logNotification({
          workspaceId: updatedApp.workspaceId,
          applicationId: updatedApp.id,
          candidateId: updatedApp.candidateId,
          jobId: targetJob.id,
          eventType: NOTIFICATION_EVENTS.CANDIDATE_SHORTLISTED,
          channel: NOTIFICATION_CHANNELS.WHATSAPP,
          deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
          messagePreview: `Hi ${cand?.fullName || 'Candidate'}, your profile has been shortlisted for ${targetJob.title}.`,
        });
      }

      return updatedApp;
    },
    [jobs, candidates, user, appendAtsActivity, logNotification],
  );

  const addApplicationNote = useCallback(
    (applicationId, noteText) => {
      const clean = (noteText || '').trim();
      if (!clean) return;
      const nowIso = new Date().toISOString();

      setApplications((prev) => {
        const next = prev.map((app) => {
          if (app.id !== applicationId) return app;
          const prefix = app.notes ? `${app.notes}\n` : '';
          return {
            ...app,
            notes: `${prefix}[${user?.fullName || 'HR'}]: ${clean}`,
            updatedAt: nowIso,
          };
        });
        setStorageItem(STORAGE_KEYS.APPLICATIONS, next);
        return next;
      });
    },
    [user],
  );

  // Phase 5: Forms, Quizzes & Submissions
  const saveAssessment = useCallback(
    (payload) => {
      const nowIso = new Date().toISOString();
      const attachedJobIds = Array.isArray(payload.attachedJobIds) ? payload.attachedJobIds : [];
      let savedItem = null;

      if (payload.id) {
        setAssessments((prev) => {
          const next = prev.map((item) => {
            if (item.id !== payload.id) return item;
            savedItem = {
              ...item,
              ...payload,
              title: payload.title.trim(),
              description: (payload.description || '').trim(),
              attachedJobIds,
              updatedAt: nowIso,
            };
            return savedItem;
          });
          setStorageItem(STORAGE_KEYS.ASSESSMENTS, next);
          return next;
        });
      } else {
        savedItem = {
          ...payload,
          id: `${payload.kind === ASSESSMENT_KINDS.QUIZ ? 'quiz' : 'form'}-${Date.now()}`,
          title: payload.title.trim(),
          description: (payload.description || '').trim(),
          attachedJobIds,
          updatedAt: nowIso,
        };
        setAssessments((prev) => {
          const next = [savedItem, ...prev];
          setStorageItem(STORAGE_KEYS.ASSESSMENTS, next);
          return next;
        });
      }

      if (savedItem) {
        const fieldKey =
          savedItem.kind === ASSESSMENT_KINDS.QUIZ ? 'customQuizId' : 'customFormId';
        setJobs((prev) => {
          const next = prev.map((job) => {
            const shouldAttach = attachedJobIds.includes(job.id);
            if (shouldAttach) {
              return { ...job, [fieldKey]: savedItem.id };
            }
            if (job[fieldKey] === savedItem.id) {
              return { ...job, [fieldKey]: null };
            }
            return job;
          });
          setStorageItem(STORAGE_KEYS.JOBS, next);
          return next;
        });

        appendAtsActivity(
          savedItem.workspaceId,
          `${savedItem.kind === ASSESSMENT_KINDS.QUIZ ? 'Quiz' : 'Form'} saved`,
          `${savedItem.title} (${savedItem.questions.length} questions)`,
        );
      }

      return savedItem;
    },
    [appendAtsActivity],
  );

  const deleteAssessment = useCallback(
    (assessmentId) => {
      const target = assessments.find((a) => a.id === assessmentId);
      if (!target) return;

      setAssessments((prev) => {
        const next = prev.filter((a) => a.id !== assessmentId);
        setStorageItem(STORAGE_KEYS.ASSESSMENTS, next);
        return next;
      });

      const fieldKey = target.kind === ASSESSMENT_KINDS.QUIZ ? 'customQuizId' : 'customFormId';
      setJobs((prev) => {
        const next = prev.map((job) =>
          job[fieldKey] === assessmentId ? { ...job, [fieldKey]: null } : job,
        );
        setStorageItem(STORAGE_KEYS.JOBS, next);
        return next;
      });
    },
    [assessments],
  );

  const assignAssessmentToApplication = useCallback(
    (applicationId, assessmentId) => {
      const app = applications.find((a) => a.id === applicationId);
      const assessment = assessments.find((a) => a.id === assessmentId);
      if (!app || !assessment) return null;

      let updatedApp = null;
      const nowIso = new Date().toISOString();
      setApplications((prev) => {
        const next = prev.map((item) => {
          if (item.id !== applicationId) return item;
          const prevAssigned = Array.isArray(item.assignedAssessmentIds)
            ? item.assignedAssessmentIds
            : [];
          const nextAssigned = prevAssigned.includes(assessmentId)
            ? prevAssigned
            : [...prevAssigned, assessmentId];
          updatedApp = {
            ...item,
            assignedAssessmentIds: nextAssigned,
            updatedAt: nowIso,
          };
          return updatedApp;
        });
        setStorageItem(STORAGE_KEYS.APPLICATIONS, next);
        return next;
      });

      const cand = candidates.find((c) => c.id === app.candidateId);
      const job = jobs.find((j) => j.id === app.jobId);

      logNotification({
        workspaceId: app.workspaceId,
        applicationId: app.id,
        candidateId: app.candidateId,
        jobId: app.jobId,
        eventType: NOTIFICATION_EVENTS.ASSESSMENT_ASSIGNED,
        channel: NOTIFICATION_CHANNELS.EMAIL,
        deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
        messagePreview: `Assigned "${assessment.title}" to ${cand?.fullName || 'Candidate'} for ${job?.title || 'Role'}.`,
      });

      appendAtsActivity(
        app.workspaceId,
        'Assessment assigned to candidate',
        `${assessment.title} assigned to ${app.applicationCode}`,
      );
      return updatedApp;
    },
    [applications, assessments, candidates, jobs, logNotification, appendAtsActivity],
  );

  const evaluateManualAnswer = useCallback(
    (submissionId, { score, maxScore, manualNotes, status = 'Evaluated' }) => {
      let updatedSub = null;
      setAssessmentSubmissions((prev) => {
        const next = prev.map((sub) => {
          if (sub.id !== submissionId) return sub;
          const numericScore = Number(score);
          const numericMax = Number(maxScore) || 10;
          updatedSub = {
            ...sub,
            autoScore: Number.isNaN(numericScore) ? sub.autoScore : numericScore,
            maxScore: numericMax,
            scoreDisplay: Number.isNaN(numericScore)
              ? status
              : `${numericScore}/${numericMax} (HR Reviewed)`,
            manualEvaluationStatus: status,
            manualNotes: (manualNotes || '').trim(),
          };
          return updatedSub;
        });
        setStorageItem(STORAGE_KEYS.SUBMISSIONS, next);
        return next;
      });

      if (updatedSub) {
        appendAtsActivity(
          updatedSub.workspaceId,
          'Manual assessment evaluated',
          `${updatedSub.assessmentTitle} • ${updatedSub.scoreDisplay}`,
        );
      }
      return updatedSub;
    },
    [appendAtsActivity],
  );

  // Phase 5: Interviews & Feedback
  const scheduleInterview = useCallback(
    (payload) => {
      const app = applications.find((a) => a.id === payload.applicationId);
      if (!app) return null;

      const hadExisting = interviews.some((item) => item.applicationId === app.id);

      const newInterview = {
        id: `int-${Date.now()}`,
        applicationId: app.id,
        candidateId: app.candidateId,
        jobId: app.jobId,
        workspaceId: app.workspaceId,
        round: payload.round,
        interviewer: payload.interviewer.trim(),
        date: payload.date,
        time: payload.time.trim(),
        meetingLinkOrLocation: payload.meetingLinkOrLocation.trim(),
        status: 'Scheduled',
        feedback: null,
      };

      setInterviews((prev) => {
        const next = [newInterview, ...prev];
        setStorageItem(STORAGE_KEYS.INTERVIEWS, next);
        return next;
      });

      updateApplicationInterview(app.id, {
        date: payload.date,
        time: payload.time.trim(),
        panel: payload.interviewer.trim(),
        notes: `${payload.round} — ${payload.meetingLinkOrLocation.trim()}`,
      });

      const targetStage =
        payload.round === 'Second Round' ? 'Second Round' : 'Scheduled for Interview';
      updateApplicationStage(
        app.id,
        targetStage,
        `${payload.round} scheduled with ${payload.interviewer.trim()} on ${payload.date}`,
      );

      if (hadExisting) {
        const cand = candidates.find((c) => c.id === app.candidateId);
        const job = jobs.find((j) => j.id === app.jobId);
        logNotification({
          workspaceId: app.workspaceId,
          applicationId: app.id,
          candidateId: app.candidateId,
          jobId: app.jobId,
          eventType: NOTIFICATION_EVENTS.INTERVIEW_RESCHEDULED,
          channel: NOTIFICATION_CHANNELS.EMAIL,
          deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
          messagePreview: `${payload.round} scheduled for ${cand?.fullName || 'Candidate'} (${job?.title || 'Role'}) on ${payload.date} at ${payload.time}.`,
        });
      }

      return newInterview;
    },
    [
      applications,
      interviews,
      candidates,
      jobs,
      updateApplicationInterview,
      updateApplicationStage,
      logNotification,
    ],
  );

  const submitInterviewFeedback = useCallback(
    (interviewId, feedbackPayload) => {
      let targetInterview = null;
      const nowIso = new Date().toISOString();

      setInterviews((prev) => {
        const next = prev.map((item) => {
          if (item.id !== interviewId) return item;
          targetInterview = {
            ...item,
            status: 'Completed',
            feedback: {
              technicalRating: Number(feedbackPayload.technicalRating) || 3,
              communicationRating: Number(feedbackPayload.communicationRating) || 3,
              experienceRating: Number(feedbackPayload.experienceRating) || 3,
              strengths: (feedbackPayload.strengths || '').trim(),
              weaknesses: (feedbackPayload.weaknesses || '').trim(),
              notes: (feedbackPayload.notes || '').trim(),
              recommendation: feedbackPayload.recommendation,
              submittedAt: nowIso,
            },
          };
          return targetInterview;
        });
        setStorageItem(STORAGE_KEYS.INTERVIEWS, next);
        return next;
      });

      if (targetInterview) {
        const nextStage =
          feedbackPayload.recommendation === 'Rejected' ? 'Rejected' : 'Interviewed';
        updateApplicationStage(
          targetInterview.applicationId,
          nextStage,
          `${targetInterview.round} feedback: ${feedbackPayload.recommendation}`,
        );
      }

      return targetInterview;
    },
    [updateApplicationStage],
  );

  // Phase 5: Selection & Approvals
  const saveSelectionDecision = useCallback(
    (applicationId, { decision, decisionNotes }) => {
      const app = applications.find((a) => a.id === applicationId);
      if (!app) return null;

      const nowIso = new Date().toISOString();
      let savedRecord = null;

      setSelections((prev) => {
        const exists = prev.some((s) => s.applicationId === applicationId);
        const next = exists
          ? prev.map((s) => {
              if (s.applicationId !== applicationId) return s;
              savedRecord = {
                ...s,
                decision,
                decisionNotes: (decisionNotes || '').trim(),
                decidedBy: user?.fullName || 'HR Leadership',
                decidedAt: nowIso,
              };
              return savedRecord;
            })
          : [
              (savedRecord = {
                id: `sel-${Date.now()}`,
                applicationId,
                workspaceId: app.workspaceId,
                decision,
                decisionNotes: (decisionNotes || '').trim(),
                decidedBy: user?.fullName || 'HR Leadership',
                decidedAt: nowIso,
              }),
              ...prev,
            ];
        setStorageItem(STORAGE_KEYS.SELECTIONS, next);
        return next;
      });

      if (decision === SELECTION_DECISIONS.REJECTED) {
        updateApplicationStage(applicationId, 'Rejected', decisionNotes || 'Rejected in Selection');
      } else if (decision === SELECTION_DECISIONS.MOVED_TO_OFFER) {
        updateApplicationStage(
          applicationId,
          'Offer Letter',
          decisionNotes || 'Approved and moved to Offer stage',
        );
      } else if (decision === SELECTION_DECISIONS.APPROVED) {
        appendAtsActivity(
          app.workspaceId,
          'Candidate approved in Selection',
          `${app.applicationCode} approved by ${user?.fullName || 'HR'}`,
        );
      }

      return savedRecord;
    },
    [applications, user, updateApplicationStage, appendAtsActivity],
  );

  // Phase 5: Onboarding
  const ensureOnboardingForApplication = useCallback(
    (applicationId, { offerId = '', joiningDate = '' } = {}) => {
      const existing = onboardings.find((o) => o.applicationId === applicationId);
      if (existing) return existing;

      const app = applications.find((a) => a.id === applicationId);
      if (!app) return null;

      const nowIso = new Date().toISOString();
      const newOnboarding = {
        id: `onb-${Date.now()}`,
        applicationId: app.id,
        candidateId: app.candidateId,
        jobId: app.jobId,
        offerId,
        workspaceId: app.workspaceId,
        joiningDate: joiningDate || '2026-01-15',
        checklist: DEFAULT_ONBOARDING_ITEMS.map((label, idx) => ({
          id: `chk-${Date.now()}-${idx}`,
          label,
          status: ONBOARDING_DOC_STATUSES.PENDING,
          fileName: '',
          remarks: '',
          updatedAt: nowIso,
        })),
        updatedAt: nowIso,
      };

      setOnboardings((prev) => {
        const next = [newOnboarding, ...prev];
        setStorageItem(STORAGE_KEYS.ONBOARDINGS, next);
        return next;
      });

      const cand = candidates.find((c) => c.id === app.candidateId);
      const job = jobs.find((j) => j.id === app.jobId);
      logNotification({
        workspaceId: app.workspaceId,
        applicationId: app.id,
        candidateId: app.candidateId,
        jobId: app.jobId,
        eventType: NOTIFICATION_EVENTS.ONBOARDING_STARTED,
        channel: NOTIFICATION_CHANNELS.WHATSAPP,
        deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
        messagePreview: `Onboarding checklist activated for ${cand?.fullName || 'Candidate'} (${job?.title || 'Role'}).`,
      });

      appendAtsActivity(
        app.workspaceId,
        'Onboarding checklist started',
        `Initialized ${DEFAULT_ONBOARDING_ITEMS.length} onboarding documents for ${app.applicationCode}`,
      );

      return newOnboarding;
    },
    [onboardings, applications, candidates, jobs, logNotification, appendAtsActivity],
  );

  // Phase 5: Offers Management
  const createOffer = useCallback(
    (payload) => {
      const app = applications.find((a) => a.id === payload.applicationId);
      if (!app) return null;

      const job = jobs.find((j) => j.id === app.jobId);
      const cand = candidates.find((c) => c.id === app.candidateId);
      const nowIso = new Date().toISOString();
      const prefix = app.workspaceId === 'external-franchise' ? 'FRN' : 'INT';
      const offerFileName = (payload.offerFileName || 'Offer_Letter.pdf').trim();

      const newOffer = {
        id: `off-${Date.now()}`,
        offerCode: `OFR-${prefix}-${200 + offers.length + 1}`,
        applicationId: app.id,
        candidateId: app.candidateId,
        jobId: app.jobId,
        workspaceId: app.workspaceId,
        designation: (payload.designation || job?.title || 'Offer Role').trim(),
        department: (payload.department || job?.department || 'Operations').trim(),
        salary: (payload.salary || job?.salaryRange || 'As per offer letter').trim(),
        joiningDate: payload.joiningDate || '2026-01-15',
        reportingManager: (payload.reportingManager || user?.fullName || 'Ashoka Group HR').trim(),
        status: payload.status || OFFER_STATUSES.GENERATED,
        offerFileName,
        offerFileSize: payload.offerFileSize || '',
        offerFileType: payload.offerFileType || '',
        offerFileUrl: payload.offerFileUrl || '',
        offerLetterText: (payload.offerLetterText || '').trim(),
        history: [
          {
            status: payload.status || OFFER_STATUSES.GENERATED,
            date: nowIso,
            note: `Offer letter uploaded (${offerFileName}) by ${user?.fullName || 'HR'}`,
          },
        ],
        updatedAt: nowIso,
      };

      setOffers((prev) => {
        const next = [newOffer, ...prev];
        setStorageItem(
          STORAGE_KEYS.OFFERS,
          next.map(({ offerFileUrl: _omitUrl, ...serializable }) => serializable),
        );
        return next;
      });

      if (newOffer.status === OFFER_STATUSES.SENT || newOffer.status === OFFER_STATUSES.GENERATED) {
        updateApplicationStage(app.id, 'Offer Letter', `Offer ${newOffer.offerCode} ${newOffer.status}`);
      } else if (newOffer.status === OFFER_STATUSES.ACCEPTED) {
        updateApplicationStage(app.id, 'Onboarding', `Offer ${newOffer.offerCode} accepted`);
        ensureOnboardingForApplication(app.id, {
          offerId: newOffer.id,
          joiningDate: newOffer.joiningDate,
        });
      }

      appendAtsActivity(
        app.workspaceId,
        'Offer letter uploaded',
        `${newOffer.offerCode} • ${cand?.fullName || 'Candidate'} (${newOffer.offerFileName})`,
      );

      return newOffer;
    },
    [
      applications,
      jobs,
      candidates,
      offers.length,
      user,
      updateApplicationStage,
      ensureOnboardingForApplication,
      appendAtsActivity,
    ],
  );

  const updateOfferStatus = useCallback(
    (offerId, nextStatus, noteText = '') => {
      let targetOffer = null;
      const nowIso = new Date().toISOString();

      setOffers((prev) => {
        const next = prev.map((off) => {
          if (off.id !== offerId) return off;
          const note =
            noteText.trim() ||
            `Offer status updated to ${nextStatus} by ${user?.fullName || 'HR'}`;
          targetOffer = {
            ...off,
            status: nextStatus,
            history: [...(off.history || []), { status: nextStatus, date: nowIso, note }],
            updatedAt: nowIso,
          };
          return targetOffer;
        });
        setStorageItem(
          STORAGE_KEYS.OFFERS,
          next.map(({ offerFileUrl: _omitUrl, ...serializable }) => serializable),
        );
        return next;
      });

      if (targetOffer) {
        if (nextStatus === OFFER_STATUSES.SENT || nextStatus === OFFER_STATUSES.GENERATED) {
          updateApplicationStage(
            targetOffer.applicationId,
            'Offer Letter',
            `Offer ${targetOffer.offerCode} marked ${nextStatus}`,
          );
        } else if (nextStatus === OFFER_STATUSES.ACCEPTED) {
          const cand = candidates.find((c) => c.id === targetOffer.candidateId);
          logNotification({
            workspaceId: targetOffer.workspaceId,
            applicationId: targetOffer.applicationId,
            candidateId: targetOffer.candidateId,
            jobId: targetOffer.jobId,
            eventType: NOTIFICATION_EVENTS.OFFER_ACCEPTED,
            channel: NOTIFICATION_CHANNELS.EMAIL,
            deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
            messagePreview: `Offer acceptance confirmed for ${cand?.fullName || 'Candidate'} (${targetOffer.offerCode}).`,
          });
          updateApplicationStage(
            targetOffer.applicationId,
            'Onboarding',
            `Offer ${targetOffer.offerCode} accepted via manual email confirmation`,
          );
          ensureOnboardingForApplication(targetOffer.applicationId, {
            offerId: targetOffer.id,
            joiningDate: targetOffer.joiningDate,
          });
        } else if (nextStatus === OFFER_STATUSES.DECLINED) {
          updateApplicationStage(
            targetOffer.applicationId,
            'Rejected',
            `Offer ${targetOffer.offerCode} declined by candidate`,
          );
        }
      }

      return targetOffer;
    },
    [user, candidates, logNotification, updateApplicationStage, ensureOnboardingForApplication],
  );

  const uploadOnboardingDoc = useCallback((onboardingId, itemId, fileName) => {
    const nowIso = new Date().toISOString();
    setOnboardings((prev) => {
      const next = prev.map((onb) => {
        if (onb.id !== onboardingId) return onb;
        return {
          ...onb,
          updatedAt: nowIso,
          checklist: onb.checklist.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  fileName,
                  status: ONBOARDING_DOC_STATUSES.SUBMITTED,
                  updatedAt: nowIso,
                }
              : item,
          ),
        };
      });
      setStorageItem(STORAGE_KEYS.ONBOARDINGS, next);
      return next;
    });
  }, []);

  const updateOnboardingDocStatus = useCallback(
    (onboardingId, itemId, { status, remarks }) => {
      const nowIso = new Date().toISOString();
      setOnboardings((prev) => {
        const next = prev.map((onb) => {
          if (onb.id !== onboardingId) return onb;
          return {
            ...onb,
            updatedAt: nowIso,
            checklist: onb.checklist.map((item) =>
              item.id === itemId
                ? {
                    ...item,
                    status: status || item.status,
                    remarks: remarks !== undefined ? remarks : item.remarks,
                    updatedAt: nowIso,
                  }
                : item,
            ),
          };
        });
        setStorageItem(STORAGE_KEYS.ONBOARDINGS, next);
        return next;
      });
    },
    [],
  );

  const addOnboardingChecklistItem = useCallback((onboardingId, label) => {
    const clean = (label || '').trim();
    if (!clean) return;
    const nowIso = new Date().toISOString();

    setOnboardings((prev) => {
      const next = prev.map((onb) => {
        if (onb.id !== onboardingId) return onb;
        return {
          ...onb,
          updatedAt: nowIso,
          checklist: [
            ...onb.checklist,
            {
              id: `chk-${Date.now()}`,
              label: clean,
              status: ONBOARDING_DOC_STATUSES.PENDING,
              fileName: '',
              remarks: '',
              updatedAt: nowIso,
            },
          ],
        };
      });
      setStorageItem(STORAGE_KEYS.ONBOARDINGS, next);
      return next;
    });
  }, []);

  const removeOnboardingChecklistItem = useCallback((onboardingId, itemId) => {
    const nowIso = new Date().toISOString();
    setOnboardings((prev) => {
      const next = prev.map((onb) => {
        if (onb.id !== onboardingId) return onb;
        return {
          ...onb,
          updatedAt: nowIso,
          checklist: onb.checklist.filter((item) => item.id !== itemId),
        };
      });
      setStorageItem(STORAGE_KEYS.ONBOARDINGS, next);
      return next;
    });
  }, []);

  // Phase 6: Notifications, Templates, Brand Config & ATS Settings
  const sendManualNotification = useCallback(
    ({ applicationId, eventType, channel, messagePreview }) => {
      const app = applications.find((a) => a.id === applicationId);
      if (!app) return null;

      return logNotification({
        workspaceId: app.workspaceId,
        applicationId: app.id,
        candidateId: app.candidateId,
        jobId: app.jobId,
        eventType,
        channel,
        deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
        messagePreview,
      });
    },
    [applications, logNotification],
  );

  const retryNotification = useCallback((notificationId) => {
    setNotificationLogs((prev) => {
      const next = prev.map((log) =>
        log.id === notificationId
          ? {
              ...log,
              deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
              sentAt: new Date().toISOString(),
            }
          : log,
      );
      setStorageItem(STORAGE_KEYS.NOTIFICATION_LOGS, next);
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback((workspaceId) => {
    setNotificationLogs((prev) => {
      const next = prev.map((log) =>
        !workspaceId || log.workspaceId === workspaceId ? { ...log, unread: false } : log,
      );
      setStorageItem(STORAGE_KEYS.NOTIFICATION_LOGS, next);
      return next;
    });
  }, []);

  const updateNotificationTemplate = useCallback((templateId, payload) => {
    setNotificationTemplates((prev) => {
      const next = prev.map((tpl) =>
        tpl.id === templateId ? { ...tpl, ...payload } : tpl,
      );
      setStorageItem(STORAGE_KEYS.NOTIFICATION_TEMPLATES, next);
      return next;
    });
  }, []);

  const updateAtsSettings = useCallback((partialSettings) => {
    setAtsSettings((prev) => {
      const next = { ...prev, ...partialSettings };
      setStorageItem(STORAGE_KEYS.SETTINGS, next);
      return next;
    });
  }, []);

  const updateBrandConfig = useCallback((brandId, payload) => {
    setBrands((prev) => {
      const next = prev.map((brand) =>
        brand.id === brandId ? { ...brand, ...payload } : brand,
      );
      setStorageItem(STORAGE_KEYS.BRANDS, next);
      return next;
    });
  }, []);

  const getEnrichedApplications = useCallback(
    (workspaceId = null) => {
      return applications
        .filter((app) => (!workspaceId ? true : app.workspaceId === workspaceId))
        .map((application) => {
          const candidate = candidates.find((c) => c.id === application.candidateId) || null;
          const job = jobs.find((j) => j.id === application.jobId) || null;
          const brand = brands.find((b) => b.id === application.brandId) || null;
          const sourceBrand =
            brands.find((b) => b.id === application.sourceWebsiteBrandId) || null;
          return {
            ...application,
            candidate,
            job,
            brand,
            sourceBrand,
          };
        });
    },
    [applications, candidates, jobs, brands],
  );

  const findApplicationByReference = useCallback(
    (query = '') => {
      const q = query.trim().toLowerCase();
      if (!q) return null;

      const enriched = getEnrichedApplications();
      return (
        enriched.find((item) => item.applicationCode.toLowerCase() === q) ||
        enriched.find((item) => item.candidate?.email?.toLowerCase() === q) ||
        null
      );
    },
    [getEnrichedApplications],
  );

  const value = useMemo(
    () => ({
      brands,
      requisitions,
      jobs,
      candidates,
      applications,
      atsActivities,
      assessments,
      assessmentSubmissions,
      interviews,
      selections,
      offers,
      onboardings,
      notificationLogs,
      notificationTemplates,
      atsSettings,
      addRequisition,
      updateRequisition,
      updateRequisitionStatus,
      createJob,
      updateJob,
      publishJob,
      closeJob,
      addCandidateNote,
      addCandidateTag,
      removeCandidateTag,
      mergeDuplicateCandidates,
      updateApplicationStage,
      updateApplicationInterview,
      reassignApplicationJob,
      addApplicationNote,
      saveAssessment,
      deleteAssessment,
      assignAssessmentToApplication,
      evaluateManualAnswer,
      scheduleInterview,
      submitInterviewFeedback,
      saveSelectionDecision,
      createOffer,
      updateOfferStatus,
      ensureOnboardingForApplication,
      uploadOnboardingDoc,
      updateOnboardingDocStatus,
      addOnboardingChecklistItem,
      removeOnboardingChecklistItem,
      sendManualNotification,
      retryNotification,
      markAllNotificationsRead,
      updateNotificationTemplate,
      updateAtsSettings,
      updateBrandConfig,
      getEnrichedApplications,
      findApplicationByReference,
    }),
    [
      brands,
      requisitions,
      jobs,
      candidates,
      applications,
      atsActivities,
      assessments,
      assessmentSubmissions,
      interviews,
      selections,
      offers,
      onboardings,
      notificationLogs,
      notificationTemplates,
      atsSettings,
      addRequisition,
      updateRequisition,
      updateRequisitionStatus,
      createJob,
      updateJob,
      publishJob,
      closeJob,
      addCandidateNote,
      addCandidateTag,
      removeCandidateTag,
      mergeDuplicateCandidates,
      updateApplicationStage,
      updateApplicationInterview,
      reassignApplicationJob,
      addApplicationNote,
      saveAssessment,
      deleteAssessment,
      assignAssessmentToApplication,
      evaluateManualAnswer,
      scheduleInterview,
      submitInterviewFeedback,
      saveSelectionDecision,
      createOffer,
      updateOfferStatus,
      ensureOnboardingForApplication,
      uploadOnboardingDoc,
      updateOnboardingDocStatus,
      addOnboardingChecklistItem,
      removeOnboardingChecklistItem,
      sendManualNotification,
      retryNotification,
      markAllNotificationsRead,
      updateNotificationTemplate,
      updateAtsSettings,
      updateBrandConfig,
      getEnrichedApplications,
      findApplicationByReference,
    ],
  );

  return <AtsDataContext.Provider value={value}>{children}</AtsDataContext.Provider>;
}
