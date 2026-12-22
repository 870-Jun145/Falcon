import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_EVENTS,
  DEFAULT_LEADERSHIP,
  DEFAULT_OPPORTUNITIES,
  DEFAULT_PARTNERS,
  DEFAULT_PROGRAMMES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_CONFIG,
} from '../data/defaultContent';
import type {
  AdminUser,
  AgeGroup,
  Announcement,
  Enquiry,
  EnquiryStatus,
  EnquiryType,
  EventItem,
  EventRegistration,
  LeadershipMember,
  MembershipApplication,
  MembershipCategory,
  MembershipStatus,
  Opportunity,
  OpportunityApplication,
  Partner,
  Programme,
  ProjectItem,
  SiteConfig,
} from '../types';

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

function clamp(str: string | undefined, max: number): string {
  return (str ?? '').trim().slice(0, max);
}

function stripAiAssetUrl(url: string | undefined): string {
  const cleaned = (url ?? '').trim();
  return cleaned.startsWith('/src/assets/images/') ? '' : cleaned;
}

export async function checkIsAdmin(uid: string | undefined, email: string | null | undefined, emailVerified: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export interface PublicBundle {
  siteConfig: SiteConfig;
  programmes: Programme[];
  projects: ProjectItem[];
  opportunities: Opportunity[];
  events: EventItem[];
  announcements: Announcement[];
  leadership: LeadershipMember[];
  partners: Partner[];
  isFromDatabase: boolean;
}

export async function loadPublicBundle(): Promise<PublicBundle> {
  try {
    const [
      configSnap,
      programmesSnap,
      projectsSnap,
      opportunitiesSnap,
      eventsSnap,
      announcementsSnap,
      leadershipSnap,
      partnersSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'siteConfig', 'public')),
      getDocs(query(collection(db, 'programmes'), where('published', '==', true), limit(50))),
      getDocs(query(collection(db, 'projects'), where('published', '==', true), limit(50))),
      getDocs(query(collection(db, 'opportunities'), where('published', '==', true), limit(50))),
      getDocs(query(collection(db, 'events'), where('published', '==', true), limit(50))),
      getDocs(query(collection(db, 'announcements'), where('published', '==', true), limit(25))),
      getDocs(query(collection(db, 'leadership'), where('published', '==', true), limit(30))),
      getDocs(query(collection(db, 'partners'), where('published', '==', true), limit(30))),
    ]);

    const hasDbData =
      configSnap.exists() ||
      !programmesSnap.empty ||
      !projectsSnap.empty ||
      !opportunitiesSnap.empty ||
      !eventsSnap.empty ||
      !announcementsSnap.empty ||
      !leadershipSnap.empty ||
      !partnersSnap.empty;

    const mapDocs = <T extends { id: string }>(snap: { docs: { id: string; data: () => Record<string, unknown> }[] }): T[] =>
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T);

    return {
      siteConfig: configSnap.exists()
        ? { ...DEFAULT_SITE_CONFIG, ...(configSnap.data() as Partial<SiteConfig>) }
        : DEFAULT_SITE_CONFIG,
      programmes: programmesSnap.empty
        ? DEFAULT_PROGRAMMES
        : mapDocs<Programme>(programmesSnap)
            .map((item) => ({ ...item, imageUrl: stripAiAssetUrl(item.imageUrl) }))
            .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      projects: projectsSnap.empty
        ? DEFAULT_PROJECTS
        : mapDocs<ProjectItem>(projectsSnap).map((item) => ({
            ...item,
            imageUrl: stripAiAssetUrl(item.imageUrl),
          })),
      opportunities: opportunitiesSnap.empty ? DEFAULT_OPPORTUNITIES : mapDocs<Opportunity>(opportunitiesSnap),
      events: eventsSnap.empty
        ? DEFAULT_EVENTS
        : mapDocs<EventItem>(eventsSnap).map((item) => ({
            ...item,
            imageUrl: stripAiAssetUrl(item.imageUrl),
          })),
      announcements: announcementsSnap.empty ? DEFAULT_ANNOUNCEMENTS : mapDocs<Announcement>(announcementsSnap),
      leadership: leadershipSnap.empty
        ? DEFAULT_LEADERSHIP
        : mapDocs<LeadershipMember>(leadershipSnap)
            .map((item) => ({ ...item, imageUrl: stripAiAssetUrl(item.imageUrl) }))
            .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      partners: partnersSnap.empty
        ? DEFAULT_PARTNERS
        : mapDocs<Partner>(partnersSnap).sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      isFromDatabase: hasDbData,
    };
  } catch (error) {
    console.warn('Loading public fallback content:', error);
    return {
      siteConfig: DEFAULT_SITE_CONFIG,
      programmes: DEFAULT_PROGRAMMES,
      projects: DEFAULT_PROJECTS,
      opportunities: DEFAULT_OPPORTUNITIES,
      events: DEFAULT_EVENTS,
      announcements: DEFAULT_ANNOUNCEMENTS,
      leadership: DEFAULT_LEADERSHIP,
      partners: DEFAULT_PARTNERS,
      isFromDatabase: false,
    };
  }
}

// ------------------------------------------------------------------
// Verified User Submissions (PII Isolated)
// ------------------------------------------------------------------
export async function submitMembershipApplication(input: {
  fullName: string;
  email: string;
  phone: string;
  subCounty: string;
  ward: string;
  ageGroup: AgeGroup;
  category: MembershipCategory;
  interestArea: string;
  motivation: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to submit your application.');
  const id = makeSafeId('mem');
  const path = 'membershipApplications';
  try {
    await setDoc(doc(db, path, id), {
      ownerId: user.uid,
      fullName: clamp(input.fullName, 120),
      email: clamp(input.email || user.email || '', 140),
      phone: clamp(input.phone, 30),
      subCounty: clamp(input.subCounty, 80),
      ward: clamp(input.ward, 80),
      ageGroup: input.ageGroup,
      category: input.category,
      interestArea: clamp(input.interestArea, 120),
      motivation: clamp(input.motivation, 1200),
      status: 'Pending',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function submitOpportunityApplication(input: {
  opportunityId: string;
  opportunityTitle: string;
  fullName: string;
  email: string;
  phone: string;
  subCounty: string;
  statement: string;
  portfolioUrl: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to apply.');
  const id = makeSafeId('oppapp');
  const path = 'opportunityApplications';
  try {
    await setDoc(doc(db, path, id), {
      ownerId: user.uid,
      opportunityId: clamp(input.opportunityId.replace(/[^a-zA-Z0-9_-]/g, ''), 128),
      opportunityTitle: clamp(input.opportunityTitle, 160),
      fullName: clamp(input.fullName, 120),
      email: clamp(input.email || user.email || '', 140),
      phone: clamp(input.phone, 30),
      subCounty: clamp(input.subCounty, 80),
      statement: clamp(input.statement, 1500),
      portfolioUrl: clamp(input.portfolioUrl, 300),
      status: 'Submitted',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function submitOpportunityProposal(input: {
  title: string;
  organization: string;
  category: Opportunity['category'];
  location: string;
  deadline: string;
  description: string;
  requirements: string;
  applicationUrl: string;
  contactNote: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to submit an opportunity.');
  const id = makeSafeId('opp');
  const path = 'opportunities';
  try {
    await setDoc(doc(db, path, id), {
      title: clamp(input.title, 140),
      organization: clamp(input.organization, 140),
      category: input.category,
      location: clamp(input.location, 140),
      deadline: clamp(input.deadline, 80),
      description: clamp(input.description, 2000),
      requirements: clamp(input.requirements, 1000),
      applicationUrl: clamp(input.applicationUrl, 400),
      contactNote: clamp(input.contactNote, 240),
      status: 'Open',
      published: false,
      submittedByUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function submitEventRegistration(input: {
  eventId: string;
  eventTitle: string;
  fullName: string;
  email: string;
  phone: string;
  subCounty: string;
  organization: string;
  notes: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to register for this event.');
  const id = makeSafeId('rsvp');
  const path = 'eventRegistrations';
  try {
    await setDoc(doc(db, path, id), {
      ownerId: user.uid,
      eventId: clamp(input.eventId.replace(/[^a-zA-Z0-9_-]/g, ''), 128),
      eventTitle: clamp(input.eventTitle, 160),
      fullName: clamp(input.fullName, 120),
      email: clamp(input.email || user.email || '', 140),
      phone: clamp(input.phone, 30),
      subCounty: clamp(input.subCounty, 80),
      organization: clamp(input.organization, 140),
      notes: clamp(input.notes, 500),
      status: 'Confirmed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function submitEnquiry(input: {
  type: EnquiryType;
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to send your enquiry.');
  const id = makeSafeId('enq');
  const path = 'enquiries';
  try {
    await setDoc(doc(db, path, id), {
      ownerId: user.uid,
      type: input.type,
      fullName: clamp(input.fullName, 120),
      organization: clamp(input.organization, 140),
      email: clamp(input.email || user.email || '', 140),
      phone: clamp(input.phone, 30),
      subject: clamp(input.subject, 160),
      message: clamp(input.message, 2000),
      status: 'New',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

// ------------------------------------------------------------------
// Admin Operations
// ------------------------------------------------------------------
export interface AdminDashboardData {
  siteConfig: SiteConfig;
  programmes: Programme[];
  projects: ProjectItem[];
  opportunities: Opportunity[];
  events: EventItem[];
  announcements: Announcement[];
  leadership: LeadershipMember[];
  partners: Partner[];
  memberships: MembershipApplication[];
  opportunityApplications: OpportunityApplication[];
  eventRegistrations: EventRegistration[];
  enquiries: Enquiry[];
  admins: AdminUser[];
  checklistIds: string[];
  checklistNotes: string;
}

export async function loadAdminDashboardData(): Promise<AdminDashboardData> {
  const path = 'admin-dashboard';
  try {
    const [
      configSnap,
      programmesSnap,
      projectsSnap,
      opportunitiesSnap,
      eventsSnap,
      announcementsSnap,
      leadershipSnap,
      partnersSnap,
      membershipsSnap,
      oppAppsSnap,
      rsvpSnap,
      enquiriesSnap,
      adminsSnap,
      checklistSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'siteConfig', 'public')),
      getDocs(query(collection(db, 'programmes'), limit(100))),
      getDocs(query(collection(db, 'projects'), limit(100))),
      getDocs(query(collection(db, 'opportunities'), limit(100))),
      getDocs(query(collection(db, 'events'), limit(100))),
      getDocs(query(collection(db, 'announcements'), limit(100))),
      getDocs(query(collection(db, 'leadership'), limit(50))),
      getDocs(query(collection(db, 'partners'), limit(50))),
      getDocs(query(collection(db, 'membershipApplications'), limit(150))),
      getDocs(query(collection(db, 'opportunityApplications'), limit(150))),
      getDocs(query(collection(db, 'eventRegistrations'), limit(150))),
      getDocs(query(collection(db, 'enquiries'), limit(150))),
      getDocs(query(collection(db, 'admins'), limit(50))),
      getDoc(doc(db, 'onboardingChecklist', 'main')),
    ]);

    const mapDocs = <T extends { id: string }>(snap: { docs: { id: string; data: () => Record<string, unknown> }[] }): T[] =>
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T);

    const clData = checklistSnap.exists() ? checklistSnap.data() : null;

    return {
      siteConfig: configSnap.exists()
        ? { ...DEFAULT_SITE_CONFIG, ...(configSnap.data() as Partial<SiteConfig>) }
        : DEFAULT_SITE_CONFIG,
      programmes: mapDocs<Programme>(programmesSnap).sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      projects: mapDocs<ProjectItem>(projectsSnap),
      opportunities: mapDocs<Opportunity>(opportunitiesSnap),
      events: mapDocs<EventItem>(eventsSnap),
      announcements: mapDocs<Announcement>(announcementsSnap),
      leadership: mapDocs<LeadershipMember>(leadershipSnap).sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      partners: mapDocs<Partner>(partnersSnap).sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
      memberships: mapDocs<MembershipApplication>(membershipsSnap),
      opportunityApplications: mapDocs<OpportunityApplication>(oppAppsSnap),
      eventRegistrations: mapDocs<EventRegistration>(rsvpSnap),
      enquiries: mapDocs<Enquiry>(enquiriesSnap),
      admins: mapDocs<AdminUser>(adminsSnap),
      checklistIds: Array.isArray(clData?.completedIds) ? (clData.completedIds as string[]) : [],
      checklistNotes: typeof clData?.notes === 'string' ? clData.notes : '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function seedInitialContent(): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const batch = writeBatch(db);
  const now = serverTimestamp();

  batch.set(doc(db, 'siteConfig', 'public'), {
    ...DEFAULT_SITE_CONFIG,
    updatedAt: now,
    updatedBy: user.uid,
  });

  for (const p of DEFAULT_PROGRAMMES) {
    batch.set(doc(db, 'programmes', p.id), {
      title: p.title,
      category: p.category,
      summary: p.summary,
      description: p.description,
      objectives: p.objectives,
      targetBeneficiaries: p.targetBeneficiaries,
      location: p.location,
      impact: p.impact,
      status: p.status,
      imageUrl: p.imageUrl,
      published: p.published,
      featured: p.featured,
      sortOrder: p.sortOrder,
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const proj of DEFAULT_PROJECTS) {
    batch.set(doc(db, 'projects', proj.id), {
      title: proj.title,
      category: proj.category,
      summary: proj.summary,
      location: proj.location,
      dateLabel: proj.dateLabel,
      status: proj.status,
      impactSummary: proj.impactSummary,
      imageUrl: proj.imageUrl,
      mediaType: proj.mediaType,
      videoUrl: proj.videoUrl,
      published: proj.published,
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const opp of DEFAULT_OPPORTUNITIES) {
    batch.set(doc(db, 'opportunities', opp.id), {
      title: opp.title,
      organization: opp.organization,
      category: opp.category,
      location: opp.location,
      deadline: opp.deadline,
      description: opp.description,
      requirements: opp.requirements,
      applicationUrl: opp.applicationUrl,
      contactNote: opp.contactNote,
      status: opp.status,
      published: opp.published,
      submittedByUid: user.uid,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const ev of DEFAULT_EVENTS) {
    batch.set(doc(db, 'events', ev.id), {
      title: ev.title,
      category: ev.category,
      dateLabel: ev.dateLabel,
      isoDate: ev.isoDate,
      timeLabel: ev.timeLabel,
      venue: ev.venue,
      summary: ev.summary,
      description: ev.description,
      isUpcoming: ev.isUpcoming,
      registrationRequired: ev.registrationRequired,
      reportSummary: ev.reportSummary,
      imageUrl: ev.imageUrl,
      published: ev.published,
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const ann of DEFAULT_ANNOUNCEMENTS) {
    batch.set(doc(db, 'announcements', ann.id), {
      title: ann.title,
      category: ann.category,
      dateLabel: ann.dateLabel,
      summary: ann.summary,
      body: ann.body,
      published: ann.published,
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const l of DEFAULT_LEADERSHIP) {
    batch.set(doc(db, 'leadership', l.id), {
      name: l.name,
      position: l.position,
      department: l.department,
      bio: l.bio,
      imageUrl: l.imageUrl,
      publicContact: l.publicContact,
      sortOrder: l.sortOrder,
      published: l.published,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const part of DEFAULT_PARTNERS) {
    batch.set(doc(db, 'partners', part.id), {
      name: part.name,
      tier: part.tier,
      description: part.description,
      websiteUrl: part.websiteUrl,
      sortOrder: part.sortOrder,
      published: part.published,
      createdAt: now,
      updatedAt: now,
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-batch');
  }
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  try {
    await setDoc(doc(db, 'siteConfig', 'public'), {
      organizationName: clamp(config.organizationName, 140),
      tagline: clamp(config.tagline, 220),
      mission: clamp(config.mission, 800),
      vision: clamp(config.vision, 800),
      history: clamp(config.history, 2500),
      coreValuesText: clamp(config.coreValuesText, 2500),
      objectivesText: clamp(config.objectivesText, 2500),
      whatsappGroupMembers: clamp(config.whatsappGroupMembers, 40),
      whatsappGroupVerifiedNote: clamp(config.whatsappGroupVerifiedNote, 240),
      youthReachedLabel: clamp(config.youthReachedLabel, 40),
      projectsCountLabel: clamp(config.projectsCountLabel, 40),
      officialPhone: clamp(config.officialPhone, 40),
      officialWhatsapp: clamp(config.officialWhatsapp, 40),
      officialEmail: clamp(config.officialEmail, 120),
      officeLocation: clamp(config.officeLocation, 200),
      registrationInfo: clamp(config.registrationInfo, 300),
      facebookUrl: clamp(config.facebookUrl, 240),
      instagramUrl: clamp(config.instagramUrl, 240),
      tiktokUrl: clamp(config.tiktokUrl, 240),
      xUrl: clamp(config.xUrl, 240),
      languageNote: clamp(config.languageNote, 120),
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/public');
  }
}

export async function saveProgramme(item: Omit<Programme, 'id'> & { id?: string }): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const id = item.id || makeSafeId('prog');
  const isEdit = Boolean(item.id);
  const payload = {
    title: clamp(item.title, 120),
    category: item.category,
    summary: clamp(item.summary, 320),
    description: clamp(item.description, 2500),
    objectives: clamp(item.objectives, 1200),
    targetBeneficiaries: clamp(item.targetBeneficiaries, 240),
    location: clamp(item.location, 160),
    impact: clamp(item.impact, 320),
    status: item.status,
    imageUrl: clamp(item.imageUrl, 400),
    published: Boolean(item.published),
    featured: Boolean(item.featured),
    sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 10,
    updatedAt: serverTimestamp(),
  };
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'programmes', id), payload);
    } else {
      await setDoc(doc(db, 'programmes', id), {
        ...payload,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, `programmes/${id}`);
  }
}

export async function saveProject(item: Omit<ProjectItem, 'id'> & { id?: string }): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const id = item.id || makeSafeId('proj');
  const isEdit = Boolean(item.id);
  const payload = {
    title: clamp(item.title, 140),
    category: clamp(item.category, 80),
    summary: clamp(item.summary, 800),
    location: clamp(item.location, 140),
    dateLabel: clamp(item.dateLabel, 80),
    status: item.status,
    impactSummary: clamp(item.impactSummary, 320),
    imageUrl: clamp(item.imageUrl, 400),
    mediaType: item.mediaType,
    videoUrl: clamp(item.videoUrl, 400),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'projects', id), payload);
    } else {
      await setDoc(doc(db, 'projects', id), {
        ...payload,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, `projects/${id}`);
  }
}

export async function saveOpportunity(item: Omit<Opportunity, 'id'> & { id?: string }): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const id = item.id || makeSafeId('opp');
  const isEdit = Boolean(item.id);
  const payload = {
    title: clamp(item.title, 140),
    organization: clamp(item.organization, 140),
    category: item.category,
    location: clamp(item.location, 140),
    deadline: clamp(item.deadline, 80),
    description: clamp(item.description, 2000),
    requirements: clamp(item.requirements, 1000),
    applicationUrl: clamp(item.applicationUrl, 400),
    contactNote: clamp(item.contactNote, 240),
    status: item.status,
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'opportunities', id), payload);
    } else {
      await setDoc(doc(db, 'opportunities', id), {
        ...payload,
        submittedByUid: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, `opportunities/${id}`);
  }
}

export async function saveEvent(item: Omit<EventItem, 'id'> & { id?: string }): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const id = item.id || makeSafeId('evt');
  const isEdit = Boolean(item.id);
  const payload = {
    title: clamp(item.title, 140),
    category: clamp(item.category, 80),
    dateLabel: clamp(item.dateLabel, 80),
    isoDate: clamp(item.isoDate, 40),
    timeLabel: clamp(item.timeLabel, 80),
    venue: clamp(item.venue, 160),
    summary: clamp(item.summary, 400),
    description: clamp(item.description, 2000),
    isUpcoming: Boolean(item.isUpcoming),
    registrationRequired: Boolean(item.registrationRequired),
    reportSummary: clamp(item.reportSummary, 1200),
    imageUrl: clamp(item.imageUrl, 400),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'events', id), payload);
    } else {
      await setDoc(doc(db, 'events', id), {
        ...payload,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, `events/${id}`);
  }
}

export async function saveAnnouncement(item: Omit<Announcement, 'id'> & { id?: string }): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const id = item.id || makeSafeId('ann');
  const isEdit = Boolean(item.id);
  const payload = {
    title: clamp(item.title, 140),
    category: clamp(item.category, 60),
    dateLabel: clamp(item.dateLabel, 60),
    summary: clamp(item.summary, 320),
    body: clamp(item.body, 2500),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'announcements', id), payload);
    } else {
      await setDoc(doc(db, 'announcements', id), {
        ...payload,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, `announcements/${id}`);
  }
}

export async function saveLeadershipMember(
  item: Omit<LeadershipMember, 'id'> & { id?: string },
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const id = item.id || makeSafeId('lead');
  const isEdit = Boolean(item.id);
  const payload = {
    name: clamp(item.name, 120),
    position: clamp(item.position, 120),
    department: clamp(item.department, 100),
    bio: clamp(item.bio, 600),
    imageUrl: clamp(item.imageUrl, 400),
    publicContact: clamp(item.publicContact, 140),
    sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 10,
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'leadership', id), payload);
    } else {
      await setDoc(doc(db, 'leadership', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, `leadership/${id}`);
  }
}

export async function savePartner(
  item: Omit<Partner, 'id'> & { id?: string },
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const id = item.id || makeSafeId('part');
  const isEdit = Boolean(item.id);
  const payload = {
    name: clamp(item.name, 120),
    tier: item.tier,
    description: clamp(item.description, 400),
    websiteUrl: clamp(item.websiteUrl, 240),
    sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 10,
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'partners', id), payload);
    } else {
      await setDoc(doc(db, 'partners', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, `partners/${id}`);
  }
}

export async function updateItemImageUrl(
  collectionName: 'events' | 'projects' | 'leadership' | 'programmes',
  id: string,
  imageUrl: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  try {
    await updateDoc(doc(db, collectionName, id), {
      imageUrl: clamp(imageUrl, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${collectionName}/${id}`);
  }
}

export async function updateMembershipStatus(id: string, status: MembershipStatus, adminNote: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'membershipApplications', id), {
      status,
      adminNote: clamp(adminNote, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `membershipApplications/${id}`);
  }
}

export async function updateEnquiryStatus(id: string, status: EnquiryStatus, adminNote: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      adminNote: clamp(adminNote, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
  }
}

export async function deleteDocument(collectionName: string, id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

export async function saveOnboardingChecklist(completedIds: string[], notes: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  try {
    await setDoc(doc(db, 'onboardingChecklist', 'main'), {
      completedIds: completedIds.slice(0, 40),
      notes: clamp(notes, 2000),
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'onboardingChecklist/main');
  }
}

export async function saveAdminUser(uid: string, email: string, displayName: string, role: 'Super Admin' | 'Content Editor'): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const safeUid = uid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(safeUid)) {
    throw new Error('Firebase Auth UID may only contain letters, numbers, underscores, and hyphens.');
  }
  try {
    await setDoc(doc(db, 'admins', safeUid), {
      email: clamp(email, 140),
      displayName: clamp(displayName, 120),
      role,
      addedBy: user.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${safeUid}`);
  }
}

export async function loadMySubmissions(uid: string) {
  try {
    const [memSnap, oppSnap, rsvpSnap, enqSnap] = await Promise.all([
      getDocs(query(collection(db, 'membershipApplications'), where('ownerId', '==', uid), limit(25))),
      getDocs(query(collection(db, 'opportunityApplications'), where('ownerId', '==', uid), limit(25))),
      getDocs(query(collection(db, 'eventRegistrations'), where('ownerId', '==', uid), limit(25))),
      getDocs(query(collection(db, 'enquiries'), where('ownerId', '==', uid), limit(25))),
    ]);
    return {
      memberships: memSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MembershipApplication, 'id'>) })),
      opportunityApplications: oppSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OpportunityApplication, 'id'>) })),
      eventRegistrations: rsvpSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventRegistration, 'id'>) })),
      enquiries: enqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Enquiry, 'id'>) })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'my-submissions');
  }
}
