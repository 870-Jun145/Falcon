import type {
  Announcement,
  EventItem,
  LeadershipMember,
  OnboardingChecklistItem,
  Opportunity,
  Partner,
  Programme,
  ProjectItem,
  SiteConfig,
} from '../types';

export const MIGORI_SUB_COUNTIES = [
  'Suna East',
  'Suna West',
  'Awendo',
  'Rongo',
  'Uriri',
  'Nyatike',
  'Kuria East',
  'Kuria West',
  'Outside Migori / Diaspora',
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  organizationName: 'Falcon Pacific Migori County Youth Movement',
  tagline: 'Connecting, empowering and transforming young people across Migori County.',
  mission:
    'To unite, equip, and advocate for young people across Migori County through skills training, entrepreneurship support, civic participation, mentorship, and community-led development.',
  vision:
    'An empowered, skilled, and economically resilient generation of youth driving sustainable progress across all eight sub-counties of Migori County.',
  history:
    'Falcon Pacific Migori County Youth Movement began as a grassroots collective uniting young leaders, students, artisans, and community organizers across Migori County. Built around mutual support and opportunity sharing, the movement is expanding into a structured county-wide headquarters for youth programmes, verified opportunities, and strategic partnerships. Official founding year and registration documents will be published here once confirmed by leadership.',
  coreValuesText: [
    'Integrity and Accountability | Transparent governance, honest public reporting, and verified representation of community figures and partnerships.',
    'Inclusivity Across Migori | Equal participation for young women, men, students, persons with disabilities, and grassroots groups across all eight sub-counties.',
    'Practical Empowerment | Prioritizing tangible skills, mentorship, enterprise readiness, and direct access to real opportunities over rhetoric.',
    'Collaborative Stewardship | Working constructively with county institutions, NGOs, schools, businesses, and community elders to multiply youth impact.',
  ].join('\n'),
  objectivesText: [
    'Create a trusted central hub for jobs, scholarships, internships, grants, and skills programmes accessible to Migori youth.',
    'Equip young people with vocational, digital, financial literacy, and entrepreneurship skills matched to local economic demand.',
    'Foster civic literacy, ethical youth leadership, and constructive participation in county and community decision-making.',
    'Support youth-led agribusiness, environmental stewardship, and social outreach projects in every sub-county.',
    'Build durable partnerships with NGOs, private-sector sponsors, and government departments to expand youth resources.',
  ].join('\n'),
  whatsappGroupMembers: '263+',
  whatsappGroupVerifiedNote:
    'Based on the existing WhatsApp group membership screenshot; verified organizational registry count pending formal onboarding.',
  youthReachedLabel: 'Pending',
  projectsCountLabel: 'Pending',
  officialPhone: 'To be confirmed',
  officialWhatsapp: '254700000000',
  officialEmail: 'info@falconpacificmigori.org',
  officeLocation: 'Migori Town, Suna East Sub-County, Migori County, Kenya',
  registrationInfo:
    'Registration certificate number and organizational constitution summary awaiting confirmation from Falcon Pacific leadership.',
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  xUrl: '',
  languageNote: 'English (Kiswahili edition optional upon leadership confirmation)',
};

export const CORE_VALUES = [
  {
    number: '01',
    title: 'Integrity and Accountability',
    description:
      'Transparent governance, honest public reporting, and verified representation of community figures and partnerships.',
  },
  {
    number: '02',
    title: 'Inclusivity Across Migori',
    description:
      'Equal participation for young women, men, students, persons with disabilities, and grassroots groups across all eight sub-counties.',
  },
  {
    number: '03',
    title: 'Practical Empowerment',
    description:
      'Prioritizing tangible skills, mentorship, enterprise readiness, and direct access to real opportunities over rhetoric.',
  },
  {
    number: '04',
    title: 'Collaborative Stewardship',
    description:
      'Working constructively with county institutions, NGOs, schools, businesses, and community elders to multiply youth impact.',
  },
];

export const ORGANIZATIONAL_OBJECTIVES = [
  'Create a trusted central hub for jobs, scholarships, internships, grants, and skills programmes accessible to Migori youth.',
  'Equip young people with vocational, digital, financial literacy, and entrepreneurship skills matched to local economic demand.',
  'Foster civic literacy, ethical youth leadership, and constructive participation in county and community decision-making.',
  'Support youth-led agribusiness, environmental stewardship, and social outreach projects in every sub-county.',
  'Build durable partnerships with NGOs, private-sector sponsors, and government departments to expand youth resources.',
];

export const DEFAULT_PROGRAMMES: Programme[] = [
  {
    id: 'prog-skills-digital',
    title: 'Skills Development & Digital Training',
    category: 'Skills',
    summary:
      'Practical bootcamps in digital literacy, graphic design, bookkeeping, and vocational trades aligned with local employer needs.',
    description:
      'This programme connects young people across Migori County with hands-on technical workshops, workplace readiness coaching, and certification pathways. Sessions are structured around accessible weekend and cohort schedules so students and working youth can participate.',
    objectives:
      'Train cohorts in practical digital productivity, improve employability, and pair graduates with local internship placements.',
    targetBeneficiaries: 'Youth aged 18–35, recent graduates, and informal-sector apprentices across Migori County.',
    location: 'Suna East, Rongo & Awendo (rotating cohorts)',
    impact: 'Curriculum active in draft; official cohort counts to be published after verification.',
    status: 'Ongoing',
    imageUrl: '',
    published: true,
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'prog-agribusiness',
    title: 'Community & Sustainable Agribusiness',
    category: 'Community',
    summary:
      'Climate-smart farming demonstrations, kitchen garden initiatives, and market-linkage training for rural youth groups.',
    description:
      'Recognizing agriculture as the backbone of Migori County, this programme equips young farmers with modern soil stewardship, horticulture, and cooperative marketing practices that strengthen food security and household income.',
    objectives:
      'Establish youth demonstration plots, promote value addition, and organize group market access.',
    targetBeneficiaries: 'Rural youth groups and young agripreneurs in Nyatike, Uriri, Kuria East & Kuria West.',
    location: 'Uriri, Nyatike & Kuria sub-counties',
    impact: 'Pilot activities documented; verified acreage and yield data pending.',
    status: 'Ongoing',
    imageUrl: '',
    published: true,
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'prog-leadership',
    title: 'Youth Leadership & Civic Participation',
    category: 'Leadership',
    summary:
      'Structured town halls, governance forums, and community advocacy training cultivating ethical county leaders.',
    description:
      'Through quarterly civic forums and sub-county representative assemblies, young people gain the confidence and policy literacy to engage responsibly in county budgeting, peacebuilding, and ward-level development.',
    objectives:
      'Build informed youth delegates in all eight sub-counties and promote constructive dialogue with county leadership.',
    targetBeneficiaries: 'Community organizers, student leaders, and aspiring civic stewards.',
    location: 'County-wide (all 8 sub-counties)',
    impact: 'Quarterly leadership forums planned for the upcoming annual calendar.',
    status: 'Ongoing',
    imageUrl: '',
    published: true,
    featured: true,
    sortOrder: 3,
  },
  {
    id: 'prog-enterprise',
    title: 'Entrepreneurship & Business Development',
    category: 'Enterprise',
    summary:
      'Business plan clinics, savings-group mentorship, and grant-application readiness for early-stage youth ventures.',
    description:
      'Supports young founders moving from micro-enterprises to registered, bankable businesses through bookkeeping mentorship, pitch preparation, and introductions to local enterprise funds.',
    objectives:
      'Improve venture survival rates and guide youth enterprises toward registration and funding opportunities.',
    targetBeneficiaries: 'Aspiring founders, small traders, and youth cooperatives.',
    location: 'Migori Town & Awendo',
    impact: 'Programme framework prepared for partner sponsorship.',
    status: 'Planned',
    imageUrl: '',
    published: true,
    featured: false,
    sortOrder: 4,
  },
  {
    id: 'prog-education-mentorship',
    title: 'Education & Mentorship Circles',
    category: 'Education',
    summary:
      'Peer-to-peer career guidance, secondary school outreach, and scholarship application clinics across Migori.',
    description:
      'Links university students and young professionals with high school learners and TVET candidates to broaden career horizons, demystify bursary applications, and encourage academic completion.',
    objectives:
      'Host mentorship days in local schools and guide learners through verified bursary and scholarship portals.',
    targetBeneficiaries: 'Secondary school students, TVET trainees, and first-year university entrants.',
    location: 'County-wide schools and community halls',
    impact: 'School partnership schedule awaiting confirmation.',
    status: 'Ongoing',
    imageUrl: '',
    published: true,
    featured: false,
    sortOrder: 5,
  },
  {
    id: 'prog-talent',
    title: 'Talent, Sports & Creative Development',
    category: 'Talent',
    summary:
      'Local sports tournaments, spoken word showcases, and creative media platforms celebrating Migori youth talent.',
    description:
      'Uses athletics, music, visual arts, and storytelling to unite youth across communities, build teamwork, and open pathways into creative and sporting livelihoods.',
    objectives:
      'Organize inter-ward talent showcases and connect standout creators with regional mentorship.',
    targetBeneficiaries: 'Athletes, artists, musicians, and content creators aged 16–30.',
    location: 'Migori County Stadium & sub-county grounds',
    impact: 'Annual calendar in preparation.',
    status: 'Planned',
    imageUrl: '',
    published: true,
    featured: false,
    sortOrder: 6,
  },
  {
    id: 'prog-empowerment',
    title: 'Core Youth Empowerment & Inclusion',
    category: 'Empowerment',
    summary:
      'Safe community spaces, wellness awareness, and targeted outreach ensuring marginalized youth have voice and access.',
    description:
      'Focuses on holistic youth wellbeing—mental health awareness, gender equity, financial resilience, and direct connection to community support networks across Migori County.',
    objectives:
      'Provide accessible peer networks and amplify under-represented youth voices.',
    targetBeneficiaries: 'Young women, out-of-school youth, and persons with disabilities.',
    location: 'All 8 sub-counties of Migori County',
    impact: 'Community network anchored by 263+ WhatsApp group participants (pending formal registry).',
    status: 'Ongoing',
    imageUrl: '',
    published: true,
    featured: false,
    sortOrder: 7,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-digital-clinic',
    title: 'Youth Digital Skills & CV Readiness Clinic',
    category: 'Skills & Training',
    summary:
      'Representative project profile: An interactive workshop introducing young job seekers to digital productivity, CV structure, and online opportunity applications.',
    location: 'Migori Town, Suna East',
    dateLabel: 'Sample Entry · 2026',
    status: 'Ongoing',
    impactSummary: 'Official attendance and outcome metrics pending verification from leadership.',
    imageUrl: '',
    mediaType: 'photo',
    videoUrl: '',
    published: true,
  },
  {
    id: 'proj-green-plots',
    title: 'Sustainable Community Kitchen Garden Drive',
    category: 'Community Outreach',
    summary:
      'Representative project profile: Youth volunteers collaborating on demonstration beds, mulching methods, and sustainable water conservation for local food resilience.',
    location: 'Uriri & Suna West',
    dateLabel: 'Sample Entry · 2026',
    status: 'Ongoing',
    impactSummary: 'Partner schools and harvest figures to be confirmed during client onboarding.',
    imageUrl: '',
    mediaType: 'photo',
    videoUrl: '',
    published: true,
  },
  {
    id: 'proj-county-dialogue',
    title: 'Migori County Youth Leadership Dialogue',
    category: 'Leadership Forum',
    summary:
      'Representative project profile: Bringing young representatives, mentors, and stakeholders together to map youth priorities across sub-counties.',
    location: 'Migori County Civic Hall',
    dateLabel: 'Sample Entry · 2026',
    status: 'Completed',
    impactSummary: 'Official communique and photo archive awaiting final upload.',
    imageUrl: '',
    mediaType: 'photo',
    videoUrl: '',
    published: true,
  },
];

export const DEFAULT_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'opp-cohort-skills',
    title: 'Digital Literacy & Entrepreneurship Cohort (Sample Listing)',
    organization: 'Falcon Pacific Youth Movement',
    category: 'Training',
    location: 'Migori Town & Hybrid',
    deadline: 'Rolling intake',
    description:
      'Placeholder opportunity illustrating the live opportunities portal structure. Replace or approve verified opportunities from partners via the Administration Dashboard.',
    requirements: 'Open to Migori County youth aged 18–35 with interest in practical digital or business skills.',
    applicationUrl: '',
    contactNote: 'Submit interest directly through this portal once verified listings are published.',
    status: 'Open',
    published: true,
  },
  {
    id: 'opp-volunteer-reps',
    title: 'Sub-County Youth Outreach Volunteer',
    organization: 'Falcon Pacific Migori County',
    category: 'Volunteer',
    location: 'All 8 Sub-Counties',
    deadline: 'Open',
    description:
      'Help coordinate community notices, youth mobilization, and mentorship sessions across Suna East, Suna West, Awendo, Rongo, Uriri, Nyatike, Kuria East, and Kuria West.',
    requirements: 'Active resident of Migori County, reliable communication, and commitment to community service.',
    applicationUrl: '',
    contactNote: 'Apply via the form to connect with the organizing committee.',
    status: 'Open',
    published: true,
  },
  {
    id: 'opp-scholarship-notice',
    title: 'County Bursary & Scholarship Guidance Desk',
    organization: 'Community Mentorship Desk',
    category: 'Scholarship',
    location: 'Migori County',
    deadline: 'Next cycle TBA',
    description:
      'Receive structured checklists and peer review support before national and county bursary deadlines close. Official partner scholarship notices will be posted here as received.',
    requirements: 'Secondary, TVET, or university students residing in Migori County.',
    applicationUrl: '',
    contactNote: 'Verified external scholarship links will be added by dashboard administrators.',
    status: 'Open',
    published: true,
  },
];

export const DEFAULT_EVENTS: EventItem[] = [
  {
    id: 'evt-youth-forum-2026',
    title: 'Migori County Youth Empowerment & Planning Forum',
    category: 'Leadership Forum',
    dateLabel: 'Date to be confirmed',
    isoDate: '2027-01-24',
    timeLabel: '09:00 AM – 03:00 PM EAT',
    venue: 'Migori Town Civic Hall (Venue TBC)',
    summary:
      'A county-wide convening for registered members, youth leaders, and prospective partners to align the 2027 programmes calendar.',
    description:
      'Planned agenda includes sub-county representation updates, skills and enterprise breakout sessions, partnership briefings, and open floor youth recommendations.',
    isUpcoming: true,
    registrationRequired: true,
    reportSummary: '',
    imageUrl: '',
    published: true,
  },
  {
    id: 'evt-skills-bootcamp',
    title: 'Practical Digital & Business Readiness Workshop',
    category: 'Training',
    dateLabel: 'Date to be confirmed',
    isoDate: '2027-02-14',
    timeLabel: '10:00 AM – 02:00 PM EAT',
    venue: 'Suna East Community Hub (Venue TBC)',
    summary:
      'Hands-on training covering CV preparation, online applications, bookkeeping fundamentals, and pitching for small grants.',
    description:
      'Participants should bring a notebook or phone. Certificates of participation and follow-up mentorship circles will be coordinated by the training desk.',
    isUpcoming: true,
    registrationRequired: true,
    reportSummary: '',
    imageUrl: '',
    published: true,
  },
  {
    id: 'evt-agribusiness-fieldday',
    title: 'Community Agribusiness Exchange Day',
    category: 'Community Outreach',
    dateLabel: 'Previous Report Template',
    isoDate: '2026-10-12',
    timeLabel: '08:30 AM – 01:00 PM EAT',
    venue: 'Uriri Sub-County Demonstration Plot',
    summary:
      'Sample previous event record showing how post-event reports, attendance summaries, and lessons learned are archived for stakeholders.',
    description:
      'Full report, verified participant numbers, and partner acknowledgments to be updated from Falcon Pacific records.',
    isUpcoming: false,
    registrationRequired: false,
    reportSummary: 'Report placeholder: Upload final summary PDF link or verified outcomes via the Admin Dashboard.',
    imageUrl: '',
    published: true,
  },
];

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-portal-launch',
    title: 'Official Digital Headquarters & Membership Portal Prepared',
    category: 'Organization',
    dateLabel: 'December 2026',
    summary:
      'Falcon Pacific Migori County Youth Movement is transitioning from informal chat updates to a centralized platform for programmes, verified opportunities, and member registration.',
    body:
      'Young people across Migori County can now submit membership applications, register for upcoming forums, and follow verified opportunities in one structured portal. Administrators will publish official contact details, registration documents, and partner announcements as client onboarding completes.',
    published: true,
  },
  {
    id: 'ann-partner-call',
    title: 'Open Call for Strategic Partners & Programme Sponsors',
    category: 'Partnerships',
    dateLabel: 'December 2026',
    summary:
      'NGOs, county departments, training institutions, and private-sector sponsors are invited to collaborate on 2027 youth skills and outreach initiatives.',
    body:
      'Use the Contact & Partnerships page to express interest in co-hosting training clinics, sponsoring youth talent events, or advertising verified job, internship, and scholarship opportunities.',
    published: true,
  },
];

export const DEFAULT_LEADERSHIP: LeadershipMember[] = [
  {
    id: 'lead-chair',
    name: 'Chairperson (To Be Confirmed)',
    position: 'Movement Chairperson',
    department: 'Executive Committee',
    bio: 'Leads strategic direction, official county representation, and stakeholder engagement across Migori County. Official name, photograph, and biography will be updated upon onboarding.',
    imageUrl: '',
    publicContact: 'Pending official email',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'lead-secretary',
    name: 'Secretary General (To Be Confirmed)',
    position: 'Secretary General',
    department: 'Administration & Records',
    bio: 'Coordinates movement correspondence, membership registry governance, event documentation, and partner communications. Official profile awaiting leadership approval.',
    imageUrl: '',
    publicContact: 'Pending official email',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'lead-treasurer',
    name: 'Treasurer (To Be Confirmed)',
    position: 'Movement Treasurer',
    department: 'Finance & Compliance',
    bio: 'Oversees budgeting, transparent financial reporting, and resource accountability for programmes and community projects.',
    imageUrl: '',
    publicContact: 'Pending official email',
    sortOrder: 3,
    published: true,
  },
  {
    id: 'lead-programmes',
    name: 'Programmes Coordinator (To Be Confirmed)',
    position: 'Director of Programmes & Outreach',
    department: 'Operations',
    bio: 'Manages field implementation across Migori’s eight sub-counties, training partnerships, and opportunity verification.',
    imageUrl: '',
    publicContact: 'Pending official email',
    sortOrder: 4,
    published: true,
  },
];

export const DEFAULT_PARTNERS: Partner[] = [
  {
    id: 'part-ngo-slot',
    name: 'Strategic Development Partner (Open Slot)',
    tier: 'Strategic Partner',
    description:
      'Reserved for confirmed NGO, foundation, or county government partners co-implementing youth empowerment programmes.',
    websiteUrl: '',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'part-sponsor-slot',
    name: 'Programme & Event Sponsor (Open Slot)',
    tier: 'Sponsor',
    description:
      'Reserved for private-sector sponsors supporting training cohorts, youth summits, bursary drives, and community outreach.',
    websiteUrl: '',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'part-community-slot',
    name: 'Community & Academic Ally (Open Slot)',
    tier: 'Supporting Organization',
    description:
      'Reserved for local schools, TVET institutions, youth-led CBOs, and community associations hosting workshops and referrals.',
    websiteUrl: '',
    sortOrder: 3,
    published: true,
  },
];

export const ONBOARDING_CHECKLIST: OnboardingChecklistItem[] = [
  // 1. Organization profile (5)
  { id: 'c01', section: '1. Organization profile', label: 'Official organization name and high-resolution logo (PNG)' },
  { id: 'c02', section: '1. Organization profile', label: 'Background, history, and year established' },
  { id: 'c03', section: '1. Organization profile', label: 'Mission, vision, core values, and objectives' },
  { id: 'c04', section: '1. Organization profile', label: 'Registration certificate & constitution (if available)' },
  { id: 'c05', section: '1. Organization profile', label: 'Counties, sub-counties, and communities served' },
  // 2. Leadership (4)
  { id: 'c06', section: '2. Leadership', label: 'Organizational leadership structure' },
  { id: 'c07', section: '2. Leadership', label: 'Full names and positions of officials' },
  { id: 'c08', section: '2. Leadership', label: 'Professional individual leadership photographs' },
  { id: 'c09', section: '2. Leadership', label: 'Short biographies and official contact details' },
  // 3. Programmes and activities (5)
  { id: 'c10', section: '3. Programmes and activities', label: 'Verified list of active and planned programmes' },
  { id: 'c11', section: '3. Programmes and activities', label: 'Programme descriptions, objectives, and beneficiaries' },
  { id: 'c12', section: '3. Programmes and activities', label: 'Previous projects, verified metrics, and achievements' },
  { id: 'c13', section: '3. Programmes and activities', label: 'Authentic activity photographs and videos' },
  { id: 'c14', section: '3. Programmes and activities', label: 'Upcoming projects schedule and locations' },
  // 4. Membership (4)
  { id: 'c15', section: '4. Membership', label: 'Membership eligibility criteria' },
  { id: 'c16', section: '4. Membership', label: 'Membership requirements (free or paid)' },
  { id: 'c17', section: '4. Membership', label: 'Membership categories' },
  { id: 'c18', section: '4. Membership', label: 'Registration data fields and approval workflow' },
  // 5. Opportunities and events (4)
  { id: 'c19', section: '5. Opportunities and events', label: 'Existing opportunities ready to be advertised' },
  { id: 'c20', section: '5. Opportunities and events', label: 'Upcoming events calendar, venues, and dates' },
  { id: 'c21', section: '5. Opportunities and events', label: 'Event registration and direct-application rules' },
  { id: 'c22', section: '5. Opportunities and events', label: 'Person responsible for publishing regular updates' },
  // 6. Partnerships and contacts (6)
  { id: 'c23', section: '6. Partnerships and contacts', label: 'Existing partners and sponsors list' },
  { id: 'c24', section: '6. Partnerships and contacts', label: 'Partner logos and publishable descriptions' },
  { id: 'c25', section: '6. Partnerships and contacts', label: 'Official phone number and WhatsApp number' },
  { id: 'c26', section: '6. Partnerships and contacts', label: 'Official organization email address' },
  { id: 'c27', section: '6. Partnerships and contacts', label: 'Social media links (Facebook, Instagram, TikTok, X)' },
  { id: 'c28', section: '6. Partnerships and contacts', label: 'Confirmed physical office / meeting location & pin' },
  // 7. Technical decisions (5)
  { id: 'c29', section: '7. Technical decisions', label: 'Preferred website name and domain (.org / .or.ke)' },
  { id: 'c30', section: '7. Technical decisions', label: 'Confirmed brand colours and visual identity' },
  { id: 'c31', section: '7. Technical decisions', label: 'Authorized website administrators list' },
  { id: 'c32', section: '7. Technical decisions', label: 'Donation / online contribution requirements' },
  { id: 'c33', section: '7. Technical decisions', label: 'Language preference (English only or English & Kiswahili)' },
];
