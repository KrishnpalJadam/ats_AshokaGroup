import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { apiRequest } from '../services/api';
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
} from '../types';
import { AtsDataContext } from './contexts';

const EMPTY_SETTINGS = {
  company: {
    name: 'Ashoka Group',
    tagline: 'Grow Together',
    email: 'hr@ashokagroup.com',
    phone: '',
    address: '',
    website: '',
    logoLabel: 'Ashoka Group Official Emblem',
  },
  notificationNumber: {
    number: '',
    label: 'Ashoka Group Official Recruitment Notification Number',
    note: '',
  },
  departments: [],
  jobCategories: [],
  locations: [],
  reportingLocations: [],
  employmentTypes: ['Full-Time', 'Part-Time', 'Contract'],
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

export function AtsDataProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  const [brands, setBrands] = useState([]);
  const [requisitions, setRequisitions] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [applications, setApplications] = useState([]);
  const [atsActivities, setAtsActivities] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [assessmentSubmissions, setAssessmentSubmissions] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
  const [selections, setSelections] = useState([]);
  const [offers, setOffers] = useState([]);
  const [onboardings, setOnboardings] = useState([]);
  const [notificationLogs, setNotificationLogs] = useState([]);
  const [notificationTemplates, setNotificationTemplates] = useState([]);
  const [atsSettings, setAtsSettings] = useState(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(false);

  const refreshAtsData = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await apiRequest('/ats/bootstrap');
      setBrands(data.brands || []);
      setRequisitions(data.requisitions || []);
      setJobs(data.jobs || []);
      setCandidates(data.candidates || []);
      setApplications(data.applications || []);
      setAtsActivities(data.atsActivities || []);
      setAssessments(data.assessments || []);
      setAssessmentSubmissions(data.assessmentSubmissions || []);
      setInterviews(data.interviews || []);
      setInterviewers(data.interviewers || []);
      setSelections(data.selections || []);
      setOffers(data.offers || []);
      setOnboardings(data.onboardings || []);
      setNotificationLogs(data.notificationLogs || []);
      setNotificationTemplates(data.notificationTemplates || []);
      setAtsSettings(data.atsSettings || EMPTY_SETTINGS);
    } catch (err) {
      console.error('Failed to load ATS data:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setBrands([]);
      setRequisitions([]);
      setJobs([]);
      setCandidates([]);
      setApplications([]);
      setAtsActivities([]);
      setAssessments([]);
      setAssessmentSubmissions([]);
      setInterviews([]);
      setInterviewers([]);
      setSelections([]);
      setOffers([]);
      setOnboardings([]);
      setNotificationLogs([]);
      setNotificationTemplates([]);
      setAtsSettings(EMPTY_SETTINGS);
      return;
    }
    refreshAtsData();
  }, [isAuthenticated, refreshAtsData]);

  const prependActivities = useCallback((items) => {
    const valid = (Array.isArray(items) ? items : [items]).filter(Boolean);
    if (valid.length === 0) return;
    setAtsActivities((prev) => [...valid, ...prev]);
  }, []);

  const prependNotifications = useCallback((items) => {
    const valid = (Array.isArray(items) ? items : [items]).filter(Boolean);
    if (valid.length === 0) return;
    setNotificationLogs((prev) => [...valid, ...prev]);
  }, []);

  // Manpower Requisitions
  const addRequisition = useCallback(
    (payload) => {
      const prefix = payload.workspaceId === 'external-franchise' ? 'FRN' : 'INT';
      const codeNum = 100 + requisitions.length + 1;
      const tempId = `req-temp-${Date.now()}`;
      const brand = brands.find((b) => b.id === payload.brandId);
      const optimisticReq = {
        id: tempId,
        requisitionCode: `MPR-${prefix}-${codeNum}`,
        workspaceId: payload.workspaceId,
        jobTitle: payload.jobTitle.trim(),
        brandId: payload.brandId,
        clientName: (payload.clientName || '').trim() || brand?.name || '',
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

      setRequisitions((prev) => [optimisticReq, ...prev]);

      apiRequest('/ats/requisitions', { method: 'POST', body: payload })
        .then((res) => {
          if (res?.requisition) {
            setRequisitions((prev) =>
              prev.map((r) => (r.id === tempId ? res.requisition : r)),
            );
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to add requisition:', err);
          refreshAtsData();
        });

      return optimisticReq;
    },
    [requisitions.length, brands, user, prependActivities, refreshAtsData],
  );

  const updateRequisition = useCallback(
    (reqId, payload) => {
      let updatedReq = null;
      setRequisitions((prev) =>
        prev.map((req) => {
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
        }),
      );

      apiRequest(`/ats/requisitions/${reqId}`, { method: 'PATCH', body: payload })
        .then((res) => {
          if (res?.requisition) {
            setRequisitions((prev) =>
              prev.map((r) => (r.id === reqId ? res.requisition : r)),
            );
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to update requisition:', err);
          refreshAtsData();
        });

      return updatedReq;
    },
    [prependActivities, refreshAtsData],
  );

  const updateRequisitionStatus = useCallback(
    (reqId, status) => updateRequisition(reqId, { status }),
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
      const brand = brands.find((b) => b.id === payload.brandId);
      const tempId = `job-temp-${Date.now()}`;

      const optimisticJob = {
        id: tempId,
        requisitionCode: `JOB-${prefix}-${codeNum}`,
        workspaceId: payload.workspaceId,
        brandId: payload.brandId,
        clientName: (payload.clientName || '').trim() || brand?.name || '',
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

      setJobs((prev) => [optimisticJob, ...prev]);

      apiRequest('/ats/jobs', { method: 'POST', body: payload })
        .then((res) => {
          if (res?.job) {
            setJobs((prev) => prev.map((j) => (j.id === tempId ? res.job : j)));
          }
          if (res?.updatedRequisition) {
            setRequisitions((prev) =>
              prev.map((r) =>
                r.id === res.updatedRequisition.id ? res.updatedRequisition : r,
              ),
            );
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to create job:', err);
          refreshAtsData();
        });

      return optimisticJob;
    },
    [jobs.length, brands, user, prependActivities, refreshAtsData],
  );

  const updateJob = useCallback(
    (jobId, payload) => {
      let updatedJob = null;
      setJobs((prev) =>
        prev.map((job) => {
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
        }),
      );

      apiRequest(`/ats/jobs/${jobId}`, { method: 'PATCH', body: payload })
        .then((res) => {
          if (res?.job) {
            setJobs((prev) => prev.map((j) => (j.id === jobId ? res.job : j)));
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to update job:', err);
          refreshAtsData();
        });

      return updatedJob;
    },
    [prependActivities, refreshAtsData],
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

      let updatedJob = null;
      setJobs((prev) =>
        prev.map((job) => {
          if (job.id !== jobId) return job;
          updatedJob = { ...job, status: JOB_STATUSES.PUBLISHED, publishedWebsites: websites };
          return updatedJob;
        }),
      );

      apiRequest(`/ats/jobs/${jobId}/publish`, {
        method: 'POST',
        body: { selectedWebsites: websites },
      })
        .then((res) => {
          if (res?.job) {
            setJobs((prev) => prev.map((j) => (j.id === jobId ? res.job : j)));
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to publish job:', err);
          refreshAtsData();
        });

      return updatedJob;
    },
    [jobs, prependActivities, refreshAtsData],
  );

  const closeJob = useCallback(
    (jobId) => {
      let updatedJob = null;
      setJobs((prev) =>
        prev.map((job) => {
          if (job.id !== jobId) return job;
          updatedJob = { ...job, status: JOB_STATUSES.CLOSED };
          return updatedJob;
        }),
      );

      apiRequest(`/ats/jobs/${jobId}/close`, { method: 'POST' })
        .then((res) => {
          if (res?.job) {
            setJobs((prev) => prev.map((j) => (j.id === jobId ? res.job : j)));
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to close job:', err);
          refreshAtsData();
        });

      return updatedJob;
    },
    [prependActivities, refreshAtsData],
  );

  // Candidate & Pipeline Actions
  const addCandidateNote = useCallback(
    (candidateId, text) => {
      const cleanText = (text || '').trim();
      if (!cleanText) return null;

      const newNote = {
        id: `note-${Date.now()}`,
        author: user?.fullName || 'Ashoka HR',
        text: cleanText,
        createdAt: new Date().toISOString(),
      };

      setCandidates((prev) =>
        prev.map((c) =>
          c.id === candidateId ? { ...c, hrNotes: [newNote, ...(c.hrNotes || [])] } : c,
        ),
      );

      apiRequest(`/ats/candidates/${candidateId}/notes`, {
        method: 'POST',
        body: { text: cleanText },
      })
        .then((res) => {
          if (res?.candidate) {
            setCandidates((prev) =>
              prev.map((c) => (c.id === candidateId ? res.candidate : c)),
            );
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to add candidate note:', err);
          refreshAtsData();
        });

      return newNote;
    },
    [user, prependActivities, refreshAtsData],
  );

  const addCandidateTag = useCallback(
    (candidateId, tag) => {
      const cleanTag = (tag || '').trim();
      if (!cleanTag) return;

      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== candidateId) return c;
          const existing = c.tags || [];
          if (existing.some((t) => t.toLowerCase() === cleanTag.toLowerCase())) return c;
          return { ...c, tags: [...existing, cleanTag] };
        }),
      );

      apiRequest(`/ats/candidates/${candidateId}/tags`, {
        method: 'POST',
        body: { tag: cleanTag },
      })
        .then((res) => {
          if (res?.candidate) {
            setCandidates((prev) =>
              prev.map((c) => (c.id === candidateId ? res.candidate : c)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to add candidate tag:', err);
          refreshAtsData();
        });
    },
    [refreshAtsData],
  );

  const removeCandidateTag = useCallback(
    (candidateId, tag) => {
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === candidateId
            ? { ...c, tags: (c.tags || []).filter((t) => t !== tag) }
            : c,
        ),
      );

      apiRequest(`/ats/candidates/${candidateId}/tags`, {
        method: 'DELETE',
        body: { tag },
      }).catch((err) => {
        console.error('Failed to remove candidate tag:', err);
        refreshAtsData();
      });
    },
    [refreshAtsData],
  );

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

      setApplications((prev) =>
        prev.map((app) =>
          app.candidateId === duplicateId ? { ...app, candidateId: primaryId } : app,
        ),
      );
      setCandidates((prev) =>
        prev
          .filter((c) => c.id !== duplicateId)
          .map((c) => (c.id === primaryId ? { ...c, tags: mergedTags } : c)),
      );

      apiRequest('/ats/candidates/merge', {
        method: 'POST',
        body: { primaryId, duplicateId },
      })
        .then((res) => {
          if (res?.primary) {
            setCandidates((prev) =>
              prev
                .filter((c) => c.id !== duplicateId)
                .map((c) => (c.id === primaryId ? res.primary : c)),
            );
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to merge candidates:', err);
          refreshAtsData();
        });

      return true;
    },
    [candidates, prependActivities, refreshAtsData],
  );

  const updateApplicationStage = useCallback(
    (applicationId, newStage, noteText = '') => {
      let updatedApp = null;
      const nowIso = new Date().toISOString();

      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== applicationId) return app;
          const prevTimeline = (app.timeline || []).map((t) => ({ ...t, status: 'Completed' }));
          const stepNote =
            noteText.trim() || `Stage updated to ${newStage} by ${user?.fullName || 'HR'}`;

          updatedApp = {
            ...app,
            stage: newStage,
            status: mapStageToDashboardStatus(newStage),
            updatedAt: nowIso,
            timeline: [
              ...prevTimeline,
              { label: newStage, status: 'Current', date: nowIso, note: stepNote },
            ],
          };
          return updatedApp;
        }),
      );

      apiRequest(`/ats/applications/${applicationId}/stage`, {
        method: 'PATCH',
        body: { stage: newStage, noteText },
      })
        .then((res) => {
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === applicationId ? res.application : a)),
            );
          }
          prependActivities(res?.activity);
          prependNotifications(res?.notification);
        })
        .catch((err) => {
          console.error('Failed to update application stage:', err);
          refreshAtsData();
        });

      return updatedApp;
    },
    [user, prependActivities, prependNotifications, refreshAtsData],
  );

  const updateApplicationInterview = useCallback(
    (applicationId, interviewDetails) => {
      let updatedApp = null;
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== applicationId) return app;
          updatedApp = {
            ...app,
            interviewDate: interviewDetails.date
              ? `${interviewDetails.date}T10:00:00Z`
              : app.interviewDate,
            interviewDetails,
            updatedAt: new Date().toISOString(),
          };
          return updatedApp;
        }),
      );

      apiRequest(`/ats/applications/${applicationId}/interview`, {
        method: 'PATCH',
        body: { interviewDetails },
      })
        .then((res) => {
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === applicationId ? res.application : a)),
            );
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to update application interview:', err);
          refreshAtsData();
        });

      return updatedApp;
    },
    [prependActivities, refreshAtsData],
  );

  const reassignApplicationJob = useCallback(
    (applicationId, targetJobId, reason = '') => {
      const targetJob = jobs.find((j) => j.id === targetJobId);
      if (!targetJob) return null;

      let updatedApp = null;
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== applicationId) return app;
          updatedApp = {
            ...app,
            jobId: targetJob.id,
            brandId: targetJob.brandId,
            stage: 'Shortlisted',
            status: APPLICATION_STATUSES.SHORTLISTED,
            updatedAt: new Date().toISOString(),
          };
          return updatedApp;
        }),
      );

      apiRequest(`/ats/applications/${applicationId}/reassign`, {
        method: 'POST',
        body: { targetJobId, reason },
      })
        .then((res) => {
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === applicationId ? res.application : a)),
            );
          }
          prependActivities(res?.activity);
          prependNotifications(res?.notification);
        })
        .catch((err) => {
          console.error('Failed to reassign application:', err);
          refreshAtsData();
        });

      return updatedApp;
    },
    [jobs, prependActivities, prependNotifications, refreshAtsData],
  );

  const addApplicationNote = useCallback(
    (applicationId, noteText) => {
      const clean = (noteText || '').trim();
      if (!clean) return;

      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== applicationId) return app;
          const prefix = app.notes ? `${app.notes}\n` : '';
          return {
            ...app,
            notes: `${prefix}[${user?.fullName || 'HR'}]: ${clean}`,
            updatedAt: new Date().toISOString(),
          };
        }),
      );

      apiRequest(`/ats/applications/${applicationId}/notes`, {
        method: 'POST',
        body: { noteText: clean },
      })
        .then((res) => {
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === applicationId ? res.application : a)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to add application note:', err);
          refreshAtsData();
        });
    },
    [user, refreshAtsData],
  );

  // Assessments
  const saveAssessment = useCallback(
    (payload) => {
      const nowIso = new Date().toISOString();
      const attachedJobIds = Array.isArray(payload.attachedJobIds) ? payload.attachedJobIds : [];
      const tempId =
        payload.id || `${payload.kind === ASSESSMENT_KINDS.QUIZ ? 'quiz' : 'form'}-temp-${Date.now()}`;

      const optimistic = {
        ...payload,
        id: tempId,
        title: payload.title.trim(),
        description: (payload.description || '').trim(),
        attachedJobIds,
        updatedAt: nowIso,
      };

      if (payload.id) {
        setAssessments((prev) => prev.map((a) => (a.id === payload.id ? optimistic : a)));
      } else {
        setAssessments((prev) => [optimistic, ...prev]);
      }

      const fieldKey =
        optimistic.kind === ASSESSMENT_KINDS.QUIZ ? 'customQuizId' : 'customFormId';
      setJobs((prev) =>
        prev.map((job) => {
          if (attachedJobIds.includes(job.id)) return { ...job, [fieldKey]: tempId };
          if (job[fieldKey] === tempId) return { ...job, [fieldKey]: null };
          return job;
        }),
      );

      apiRequest('/ats/assessments', { method: 'POST', body: payload })
        .then((res) => {
          if (res?.assessment) {
            setAssessments((prev) =>
              prev.map((a) => (a.id === tempId ? res.assessment : a)),
            );
            setJobs((prev) =>
              prev.map((job) => {
                if (attachedJobIds.includes(job.id)) {
                  return { ...job, [fieldKey]: res.assessment.id };
                }
                if (job[fieldKey] === tempId || job[fieldKey] === res.assessment.id) {
                  return { ...job, [fieldKey]: null };
                }
                return job;
              }),
            );
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to save assessment:', err);
          refreshAtsData();
        });

      return optimistic;
    },
    [prependActivities, refreshAtsData],
  );

  const deleteAssessment = useCallback(
    (assessmentId) => {
      const target = assessments.find((a) => a.id === assessmentId);
      setAssessments((prev) => prev.filter((a) => a.id !== assessmentId));
      if (target) {
        const fieldKey = target.kind === ASSESSMENT_KINDS.QUIZ ? 'customQuizId' : 'customFormId';
        setJobs((prev) =>
          prev.map((job) => (job[fieldKey] === assessmentId ? { ...job, [fieldKey]: null } : job)),
        );
      }

      apiRequest(`/ats/assessments/${assessmentId}`, { method: 'DELETE' }).catch((err) => {
        console.error('Failed to delete assessment:', err);
        refreshAtsData();
      });
    },
    [assessments, refreshAtsData],
  );

  const assignAssessmentToApplication = useCallback(
    (applicationId, assessmentId) => {
      let updatedApp = null;
      setApplications((prev) =>
        prev.map((item) => {
          if (item.id !== applicationId) return item;
          const prevAssigned = Array.isArray(item.assignedAssessmentIds)
            ? item.assignedAssessmentIds
            : [];
          const nextAssigned = prevAssigned.includes(assessmentId)
            ? prevAssigned
            : [...prevAssigned, assessmentId];
          updatedApp = { ...item, assignedAssessmentIds: nextAssigned };
          return updatedApp;
        }),
      );

      apiRequest(`/ats/applications/${applicationId}/assign-assessment`, {
        method: 'POST',
        body: { assessmentId },
      })
        .then((res) => {
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === applicationId ? res.application : a)),
            );
          }
          prependActivities(res?.activity);
          prependNotifications(res?.notification);
        })
        .catch((err) => {
          console.error('Failed to assign assessment:', err);
          refreshAtsData();
        });

      return updatedApp;
    },
    [prependActivities, prependNotifications, refreshAtsData],
  );

  const evaluateManualAnswer = useCallback(
    (submissionId, { score, maxScore, manualNotes, status = 'Evaluated' }) => {
      let updatedSub = null;
      setAssessmentSubmissions((prev) =>
        prev.map((sub) => {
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
        }),
      );

      apiRequest(`/ats/assessments/submissions/${submissionId}/evaluate`, {
        method: 'PATCH',
        body: { score, maxScore, manualNotes, status },
      })
        .then((res) => {
          if (res?.submission) {
            setAssessmentSubmissions((prev) =>
              prev.map((s) => (s.id === submissionId ? res.submission : s)),
            );
          }
          prependActivities(res?.activity);
        })
        .catch((err) => {
          console.error('Failed to evaluate submission:', err);
          refreshAtsData();
        });

      return updatedSub;
    },
    [prependActivities, refreshAtsData],
  );

  // Dynamic Interviewers CRUD
  const createInterviewer = useCallback(async (payload) => {
    const res = await apiRequest('/ats/interviewers', {
      method: 'POST',
      body: payload,
    });
    if (res?.interviewer) {
      setInterviewers((prev) =>
        [...prev, res.interviewer].sort((a, b) => a.name.localeCompare(b.name)),
      );
    }
    return res?.interviewer || null;
  }, []);

  const updateInterviewer = useCallback(async (id, payload) => {
    const res = await apiRequest(`/ats/interviewers/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    if (res?.interviewer) {
      setInterviewers((prev) =>
        prev
          .map((item) => (item.id === id ? res.interviewer : item))
          .sort((a, b) => a.name.localeCompare(b.name)),
      );
    }
    return res?.interviewer || null;
  }, []);

  const deleteInterviewer = useCallback(async (id) => {
    await apiRequest(`/ats/interviewers/${id}`, { method: 'DELETE' });
    setInterviewers((prev) => prev.filter((item) => item.id !== id));
    return true;
  }, []);

  // Interviews & Feedback
  const scheduleInterview = useCallback(
    (payload) => {
      const app = applications.find((a) => a.id === payload.applicationId);
      if (!app) return null;

      const selectedInterviewer = payload.interviewerId
        ? interviewers.find((i) => i.id === payload.interviewerId)
        : null;
      const interviewerName = (
        selectedInterviewer?.name ||
        payload.interviewer ||
        ''
      ).trim();
      const interviewerEmail = (
        selectedInterviewer?.email ||
        payload.interviewerEmail ||
        ''
      ).trim();

      const tempId = `int-temp-${Date.now()}`;
      const optimisticInterview = {
        id: tempId,
        applicationId: app.id,
        candidateId: app.candidateId,
        jobId: app.jobId,
        workspaceId: app.workspaceId,
        round: payload.round,
        interviewerId: selectedInterviewer?.id || payload.interviewerId || null,
        interviewer: interviewerName,
        interviewerEmail,
        date: payload.date,
        time: payload.time.trim(),
        meetingLinkOrLocation: payload.meetingLinkOrLocation.trim(),
        status: 'Scheduled',
        feedback: null,
      };

      setInterviews((prev) => [optimisticInterview, ...prev]);

      apiRequest('/ats/interviews', {
        method: 'POST',
        body: {
          ...payload,
          interviewerId: optimisticInterview.interviewerId,
          interviewer: interviewerName,
          interviewerEmail,
        },
      })
        .then((res) => {
          if (res?.interview) {
            setInterviews((prev) =>
              prev.map((i) => (i.id === tempId ? res.interview : i)),
            );
          }
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === res.application.id ? res.application : a)),
            );
          }
          prependActivities(res?.activities);
          prependNotifications(res?.notifications);
        })
        .catch((err) => {
          console.error('Failed to schedule interview:', err);
          refreshAtsData();
        });

      return optimisticInterview;
    },
    [applications, interviewers, prependActivities, prependNotifications, refreshAtsData],
  );

  const submitInterviewFeedback = useCallback(
    (interviewId, feedbackPayload) => {
      let targetInterview = null;
      const nowIso = new Date().toISOString();

      setInterviews((prev) =>
        prev.map((item) => {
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
        }),
      );

      apiRequest(`/ats/interviews/${interviewId}/feedback`, {
        method: 'POST',
        body: feedbackPayload,
      })
        .then((res) => {
          if (res?.interview) {
            setInterviews((prev) =>
              prev.map((i) => (i.id === interviewId ? res.interview : i)),
            );
          }
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === res.application.id ? res.application : a)),
            );
          }
          prependActivities(res?.activity);
          prependNotifications(res?.notification);
        })
        .catch((err) => {
          console.error('Failed to submit interview feedback:', err);
          refreshAtsData();
        });

      return targetInterview;
    },
    [prependActivities, prependNotifications, refreshAtsData],
  );

  // Selection & Approvals
  const saveSelectionDecision = useCallback(
    (applicationId, { decision, decisionNotes }) => {
      const app = applications.find((a) => a.id === applicationId);
      if (!app) return null;

      const nowIso = new Date().toISOString();
      const optimistic = {
        id: `sel-${Date.now()}`,
        applicationId,
        workspaceId: app.workspaceId,
        decision,
        decisionNotes: (decisionNotes || '').trim(),
        decidedBy: user?.fullName || 'HR Leadership',
        decidedAt: nowIso,
      };

      setSelections((prev) => {
        const exists = prev.some((s) => s.applicationId === applicationId);
        return exists
          ? prev.map((s) => (s.applicationId === applicationId ? { ...s, ...optimistic, id: s.id } : s))
          : [optimistic, ...prev];
      });

      apiRequest(`/ats/selections/${applicationId}`, {
        method: 'PUT',
        body: { decision, decisionNotes },
      })
        .then((res) => {
          if (res?.selection) {
            setSelections((prev) =>
              prev.map((s) => (s.applicationId === applicationId ? res.selection : s)),
            );
          }
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === res.application.id ? res.application : a)),
            );
          }
          prependActivities(res?.activity);
          prependNotifications(res?.notification);
        })
        .catch((err) => {
          console.error('Failed to save selection decision:', err);
          refreshAtsData();
        });

      return optimistic;
    },
    [applications, user, prependActivities, prependNotifications, refreshAtsData],
  );

  // Onboarding
  const ensureOnboardingForApplication = useCallback(
    (applicationId, { offerId = '', joiningDate = '' } = {}) => {
      const existing = onboardings.find((o) => o.applicationId === applicationId);
      if (existing) return existing;

      const app = applications.find((a) => a.id === applicationId);
      if (!app) return null;

      const nowIso = new Date().toISOString();
      const tempId = `onb-temp-${Date.now()}`;
      const optimistic = {
        id: tempId,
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
          fileUrl: '',
          remarks: '',
          updatedAt: nowIso,
        })),
        updatedAt: nowIso,
      };

      setOnboardings((prev) => [optimistic, ...prev]);

      apiRequest('/ats/onboardings/ensure', {
        method: 'POST',
        body: { applicationId, offerId, joiningDate },
      })
        .then((res) => {
          if (res?.onboarding) {
            setOnboardings((prev) =>
              prev.map((o) => (o.id === tempId ? res.onboarding : o)),
            );
          }
          prependActivities(res?.activity);
          prependNotifications(res?.notification);
        })
        .catch((err) => {
          console.error('Failed to ensure onboarding:', err);
          refreshAtsData();
        });

      return optimistic;
    },
    [onboardings, applications, prependActivities, prependNotifications, refreshAtsData],
  );

  // Offers
  const createOffer = useCallback(
    (payload) => {
      const app = applications.find((a) => a.id === payload.applicationId);
      if (!app) return null;

      const job = jobs.find((j) => j.id === app.jobId);
      const nowIso = new Date().toISOString();
      const prefix = app.workspaceId === 'external-franchise' ? 'FRN' : 'INT';
      const tempId = `off-temp-${Date.now()}`;

      const optimisticOffer = {
        id: tempId,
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
        offerFileName: (payload.offerFileName || 'Offer_Letter.pdf').trim(),
        offerFileSize: payload.offerFileSize || '',
        offerFileType: payload.offerFileType || '',
        offerFileUrl: payload.offerFileUrl || '',
        offerLetterText: (payload.offerLetterText || '').trim(),
        history: [
          {
            status: payload.status || OFFER_STATUSES.GENERATED,
            date: nowIso,
            note: `Offer letter uploaded by ${user?.fullName || 'HR'}`,
          },
        ],
        updatedAt: nowIso,
      };

      setOffers((prev) => [optimisticOffer, ...prev]);

      apiRequest('/ats/offers', { method: 'POST', body: payload })
        .then((res) => {
          if (res?.offer) {
            setOffers((prev) => prev.map((o) => (o.id === tempId ? res.offer : o)));
          }
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === res.application.id ? res.application : a)),
            );
          }
          if (res?.onboarding) {
            setOnboardings((prev) =>
              prev.some((o) => o.id === res.onboarding.id) ? prev : [res.onboarding, ...prev],
            );
          }
          prependActivities(res?.activities);
          prependNotifications(res?.notifications);
        })
        .catch((err) => {
          console.error('Failed to create offer:', err);
          refreshAtsData();
        });

      return optimisticOffer;
    },
    [applications, jobs, offers.length, user, prependActivities, prependNotifications, refreshAtsData],
  );

  const updateOfferStatus = useCallback(
    (offerId, nextStatus, noteText = '') => {
      let targetOffer = null;
      const nowIso = new Date().toISOString();

      setOffers((prev) =>
        prev.map((off) => {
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
        }),
      );

      apiRequest(`/ats/offers/${offerId}/status`, {
        method: 'PATCH',
        body: { status: nextStatus, noteText },
      })
        .then((res) => {
          if (res?.offer) {
            setOffers((prev) => prev.map((o) => (o.id === offerId ? res.offer : o)));
          }
          if (res?.application) {
            setApplications((prev) =>
              prev.map((a) => (a.id === res.application.id ? res.application : a)),
            );
          }
          if (res?.onboarding) {
            setOnboardings((prev) =>
              prev.some((o) => o.id === res.onboarding.id) ? prev : [res.onboarding, ...prev],
            );
          }
          prependActivities(res?.activities);
          prependNotifications(res?.notifications);
        })
        .catch((err) => {
          console.error('Failed to update offer status:', err);
          refreshAtsData();
        });

      return targetOffer;
    },
    [user, prependActivities, prependNotifications, refreshAtsData],
  );

  const uploadOnboardingDoc = useCallback(
    (onboardingId, itemId, fileName, fileUrl = '') => {
      const nowIso = new Date().toISOString();
      setOnboardings((prev) =>
        prev.map((onb) => {
          if (onb.id !== onboardingId) return onb;
          return {
            ...onb,
            updatedAt: nowIso,
            checklist: onb.checklist.map((item) =>
              item.id === itemId
                ? {
                    ...item,
                    fileName,
                    fileUrl,
                    status: ONBOARDING_DOC_STATUSES.SUBMITTED,
                    updatedAt: nowIso,
                  }
                : item,
            ),
          };
        }),
      );

      apiRequest(`/ats/onboardings/${onboardingId}/items/${itemId}/upload`, {
        method: 'POST',
        body: { fileName, fileUrl },
      })
        .then((res) => {
          if (res?.onboarding) {
            setOnboardings((prev) =>
              prev.map((o) => (o.id === onboardingId ? res.onboarding : o)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to upload onboarding doc:', err);
          refreshAtsData();
        });
    },
    [refreshAtsData],
  );

  const updateOnboardingDocStatus = useCallback(
    (onboardingId, itemId, { status, remarks }) => {
      const nowIso = new Date().toISOString();
      setOnboardings((prev) =>
        prev.map((onb) => {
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
        }),
      );

      apiRequest(`/ats/onboardings/${onboardingId}/items/${itemId}/status`, {
        method: 'PATCH',
        body: { status, remarks },
      })
        .then((res) => {
          if (res?.onboarding) {
            setOnboardings((prev) =>
              prev.map((o) => (o.id === onboardingId ? res.onboarding : o)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to update onboarding doc status:', err);
          refreshAtsData();
        });
    },
    [refreshAtsData],
  );

  const addOnboardingChecklistItem = useCallback(
    (onboardingId, label) => {
      const clean = (label || '').trim();
      if (!clean) return;
      const nowIso = new Date().toISOString();

      setOnboardings((prev) =>
        prev.map((onb) => {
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
                fileUrl: '',
                remarks: '',
                updatedAt: nowIso,
              },
            ],
          };
        }),
      );

      apiRequest(`/ats/onboardings/${onboardingId}/items`, {
        method: 'POST',
        body: { label: clean },
      })
        .then((res) => {
          if (res?.onboarding) {
            setOnboardings((prev) =>
              prev.map((o) => (o.id === onboardingId ? res.onboarding : o)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to add onboarding checklist item:', err);
          refreshAtsData();
        });
    },
    [refreshAtsData],
  );

  const removeOnboardingChecklistItem = useCallback(
    (onboardingId, itemId) => {
      setOnboardings((prev) =>
        prev.map((onb) =>
          onb.id === onboardingId
            ? { ...onb, checklist: onb.checklist.filter((item) => item.id !== itemId) }
            : onb,
        ),
      );

      apiRequest(`/ats/onboardings/${onboardingId}/items/${itemId}`, {
        method: 'DELETE',
      })
        .then((res) => {
          if (res?.onboarding) {
            setOnboardings((prev) =>
              prev.map((o) => (o.id === onboardingId ? res.onboarding : o)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to remove onboarding item:', err);
          refreshAtsData();
        });
    },
    [refreshAtsData],
  );

  // Notifications, Templates, Brand Config & Settings
  const sendManualNotification = useCallback(
    ({ applicationId, eventType, channel, messagePreview }) => {
      const app = applications.find((a) => a.id === applicationId);
      if (!app) return null;

      const tempId = `nlog-temp-${Date.now()}`;
      const optimistic = {
        id: tempId,
        workspaceId: app.workspaceId,
        applicationId: app.id,
        candidateId: app.candidateId,
        jobId: app.jobId,
        eventType: eventType || NOTIFICATION_EVENTS.APPLICATION_RECEIVED,
        channel: channel || NOTIFICATION_CHANNELS.EMAIL,
        deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
        messagePreview: messagePreview || '',
        unread: true,
        sentAt: new Date().toISOString(),
      };

      setNotificationLogs((prev) => [optimistic, ...prev]);

      apiRequest('/ats/notifications/send', {
        method: 'POST',
        body: { applicationId, eventType, channel, messagePreview },
      })
        .then((res) => {
          if (res?.notification) {
            setNotificationLogs((prev) =>
              prev.map((n) => (n.id === tempId ? res.notification : n)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to send notification:', err);
          refreshAtsData();
        });

      return optimistic;
    },
    [applications, refreshAtsData],
  );

  const retryNotification = useCallback(
    (notificationId) => {
      setNotificationLogs((prev) =>
        prev.map((log) =>
          log.id === notificationId
            ? {
                ...log,
                deliveryStatus: NOTIFICATION_DELIVERY_STATUSES.SENT,
                sentAt: new Date().toISOString(),
              }
            : log,
        ),
      );

      apiRequest(`/ats/notifications/${notificationId}/retry`, { method: 'POST' }).catch((err) => {
        console.error('Failed to retry notification:', err);
        refreshAtsData();
      });
    },
    [refreshAtsData],
  );

  const markAllNotificationsRead = useCallback(
    (workspaceId) => {
      setNotificationLogs((prev) =>
        prev.map((log) =>
          !workspaceId || log.workspaceId === workspaceId ? { ...log, unread: false } : log,
        ),
      );

      apiRequest('/ats/notifications/mark-read', {
        method: 'POST',
        body: { workspaceId },
      }).catch((err) => {
        console.error('Failed to mark notifications read:', err);
        refreshAtsData();
      });
    },
    [refreshAtsData],
  );

  const updateNotificationTemplate = useCallback(
    (templateId, payload) => {
      setNotificationTemplates((prev) =>
        prev.map((tpl) => (tpl.id === templateId ? { ...tpl, ...payload } : tpl)),
      );

      apiRequest(`/ats/notifications/templates/${templateId}`, {
        method: 'PATCH',
        body: payload,
      }).catch((err) => {
        console.error('Failed to update template:', err);
        refreshAtsData();
      });
    },
    [refreshAtsData],
  );

  const updateAtsSettings = useCallback(
    (partialSettings) => {
      setAtsSettings((prev) => ({ ...prev, ...partialSettings }));

      apiRequest('/ats/settings', {
        method: 'PATCH',
        body: partialSettings,
      })
        .then((res) => {
          if (res?.settings) {
            setAtsSettings(res.settings);
          }
        })
        .catch((err) => {
          console.error('Failed to update ATS settings:', err);
          refreshAtsData();
        });
    },
    [refreshAtsData],
  );

  const updateBrandConfig = useCallback(
    (brandId, payload) => {
      setBrands((prev) =>
        prev.map((brand) => (brand.id === brandId ? { ...brand, ...payload } : brand)),
      );

      apiRequest(`/ats/brands/${brandId}`, {
        method: 'PATCH',
        body: payload,
      })
        .then((res) => {
          if (res?.brand) {
            setBrands((prev) => prev.map((b) => (b.id === brandId ? res.brand : b)));
          }
        })
        .catch((err) => {
          console.error('Failed to update brand config:', err);
          refreshAtsData();
        });
    },
    [refreshAtsData],
  );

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
      interviewers,
      selections,
      offers,
      onboardings,
      notificationLogs,
      notificationTemplates,
      atsSettings,
      loading,
      refreshAtsData,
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
      createInterviewer,
      updateInterviewer,
      deleteInterviewer,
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
      interviewers,
      selections,
      offers,
      onboardings,
      notificationLogs,
      notificationTemplates,
      atsSettings,
      loading,
      refreshAtsData,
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
      createInterviewer,
      updateInterviewer,
      deleteInterviewer,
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
