export type ProgrammeCategory =
  | 'Empowerment'
  | 'Skills'
  | 'Enterprise'
  | 'Education'
  | 'Talent'
  | 'Community'
  | 'Leadership';

export type LifecycleStatus = 'Planned' | 'Ongoing' | 'Completed';

export type OpportunityCategory =
  | 'Job'
  | 'Scholarship'
  | 'Internship'
  | 'Training'
  | 'Grant'
  | 'Volunteer'
  | 'Competition';

export type PartnerTier = 'Strategic Partner' | 'Sponsor' | 'Supporting Organization';

export type MembershipCategory =
  | 'General Youth'
  | 'Student'
  | 'Volunteer'
  | 'Community Leader'
  | 'Partner / Alumni';

export type AgeGroup =
  | '18-21'
  | '22-25'
  | '26-30'
  | '31-35'
  | 'Under 18 (Parental Consent)';

export type MembershipStatus = 'Pending' | 'Under Review' | 'Approved' | 'Declined';

export type EnquiryType = 'General Contact' | 'Partnership' | 'Sponsorship' | 'Media';
export type EnquiryStatus = 'New' | 'In Review' | 'Responded';

export type PageRoute =
  | 'home'
  | 'events'
  | 'gallery'
  | 'about'
  | 'leadership'
  | 'opportunities'
  | 'contact'
  | 'admin';

export interface SiteConfig {
  organizationName: string;
  tagline: string;
  mission: string;
  vision: string;
  history: string;
  coreValuesText?: string;
  objectivesText?: string;
  whatsappGroupMembers: string;
  whatsappGroupVerifiedNote: string;
  youthReachedLabel: string;
  projectsCountLabel: string;
  officialPhone: string;
  officialWhatsapp: string;
  officialEmail: string;
  officeLocation: string;
  registrationInfo: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  xUrl: string;
  languageNote: string;
}

export interface Programme {
  id: string;
  title: string;
  category: ProgrammeCategory;
  summary: string;
  description: string;
  objectives: string;
  targetBeneficiaries: string;
  location: string;
  impact: string;
  status: LifecycleStatus;
  imageUrl: string;
  published: boolean;
  featured: boolean;
  sortOrder: number;
  createdBy?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  location: string;
  dateLabel: string;
  status: LifecycleStatus;
  impactSummary: string;
  imageUrl: string;
  mediaType: 'photo' | 'video';
  videoUrl: string;
  published: boolean;
  createdBy?: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  location: string;
  deadline: string;
  description: string;
  requirements: string;
  applicationUrl: string;
  contactNote: string;
  status: 'Open' | 'Closed';
  published: boolean;
  submittedByUid?: string;
}

export interface EventItem {
  id: string;
  title: string;
  category: string;
  dateLabel: string;
  isoDate: string;
  timeLabel: string;
  venue: string;
  summary: string;
  description: string;
  isUpcoming: boolean;
  registrationRequired: boolean;
  reportSummary: string;
  imageUrl: string;
  published: boolean;
  createdBy?: string;
}

export interface Announcement {
  id: string;
  title: string;
  category: string;
  dateLabel: string;
  summary: string;
  body: string;
  published: boolean;
  createdBy?: string;
}

export interface LeadershipMember {
  id: string;
  name: string;
  position: string;
  department: string;
  bio: string;
  imageUrl: string;
  publicContact: string;
  sortOrder: number;
  published: boolean;
}

export interface Partner {
  id: string;
  name: string;
  tier: PartnerTier;
  description: string;
  websiteUrl: string;
  sortOrder: number;
  published: boolean;
}

export interface MembershipApplication {
  id: string;
  ownerId: string;
  fullName: string;
  email: string;
  phone: string;
  subCounty: string;
  ward: string;
  ageGroup: AgeGroup;
  category: MembershipCategory;
  interestArea: string;
  motivation: string;
  status: MembershipStatus;
  adminNote: string;
  createdAt?: unknown;
}

export interface OpportunityApplication {
  id: string;
  ownerId: string;
  opportunityId: string;
  opportunityTitle: string;
  fullName: string;
  email: string;
  phone: string;
  subCounty: string;
  statement: string;
  portfolioUrl: string;
  status: 'Submitted' | 'Shortlisted' | 'Closed';
  createdAt?: unknown;
}

export interface EventRegistration {
  id: string;
  ownerId: string;
  eventId: string;
  eventTitle: string;
  fullName: string;
  email: string;
  phone: string;
  subCounty: string;
  organization: string;
  notes: string;
  status: 'Confirmed' | 'Cancelled';
  createdAt?: unknown;
}

export interface Enquiry {
  id: string;
  ownerId: string;
  type: EnquiryType;
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  adminNote: string;
  createdAt?: unknown;
}

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: 'Super Admin' | 'Content Editor';
  addedBy: string;
}

export interface OnboardingChecklistItem {
  id: string;
  section: string;
  label: string;
}
