/**
 * Content for the Maritime page.
 *
 * Shapes mirror the admin (CMS) fields so the dev can swap these constants
 * for API data without touching the components:
 *  - DirectoryItem      → "Our Directories" (logo upload + headline + subtext)
 *  - ServiceTag         → "Our Services" tags + recommended service + steps
 *  - FaqItem            → "FAQ" (title + answer)
 *  - banner.text        → "Notification Banner"
 * Everything else here is copy that is hardcoded on the current site.
 * Directory logos and service content below are the live CMS data from maritimeclinic.sg.
 */

export type DirectoryItem = { logoUrl: string; headline: string; subtext?: string };
export type ServiceTag = {
  label: string;
  recommended: { title: string; description: string; steps: string[] };
};
export type FaqItem = { title: string; answer: string };
export type WhyUsItem = { title: string; points: string[]; image: string; imageAlt: string; scene: "reliability" | "full-suite" | "fair-dealing" };

const S3 = "https://amg-general-prod.s3.ap-southeast-1.amazonaws.com/public/directories/";
/**
 * Logos come from the CMS (S3). The hosted preview can't load remote images, so a preview build
 * (VITE_PREVIEW_LOGOS=1) swaps in local copies. Production builds always use the CMS URLs.
 */
const PREVIEW_LOGOS = import.meta.env.VITE_PREVIEW_LOGOS === "1";
const logo = (file: string, local: string) => (PREVIEW_LOGOS ? `${import.meta.env.BASE_URL}images/logos/${local}.png` : S3 + file);

export const contact = {
  phoneDisplay: "+65 9788 6689",
  phoneHref: "tel:+6597886689",
  whatsapp: "https://wa.me/6597886689",
  operationsEmail: "operations@maritimeclinic.sg",
  commercialEmail: "commercial@maritimeclinic.sg",
  commercialPhone: "+65 8998 8225",
  portalLogin: "https://patient.familyclinic.sg/login",
};

export const banner = {
  text: "Contact us for a customised tariff for your company — WhatsApp or call anytime.",
  linkLabel: "WhatsApp Us",
  linkHref: contact.whatsapp,
};

export const nav = [
  { label: "Services", href: "#services", hasMenu: true },
  { label: "Statutory & Flag Exams", href: "#certifications" },
  { label: "For Crew", href: "#for-crew" },
  { label: "Why Us", href: "#why-us" },
  { label: "About & Team", href: "#about" },
  { label: "Contact", href: "#enquiry" },
];

export const hero = {
  headlineStrong: "Your crew needs a doctor.",
  headlineMuted: "Any hour, any berth.",
  body: "Our 24/7 full-suite maritime medical service in Singapore — clinic and teleconsultations, port, anchorage, shipyard and hotel attendance, statutory and flag-state examinations, hospital admissions, evacuation and escort.",
  primaryCta: { label: "Open a Corporate Account", href: "#enquiry" },
  secondaryCta: { label: "See What We Cover", href: "#services" },
};

export const enquiry = {
  title: "Corporate Enquiry",
  replyNote: "Reply within one working day",
  needs: [
    "Pre-employment / statutory exams",
    "Flag-state medicals",
    "Port or anchorage attendance",
    "Drug & alcohol testing",
    "Vaccinations",
    "Ground transport",
    "Hospital admission support",
    "Evacuation & escort",
    "Others",
  ],
  footnote: "Priority activation for partners. Itemised quotation, no add-ons.",
};

export const certifications = {
  eyebrow: "Our certifications",
  title: "Statutory, flag-state and offshore examinations we certify",
  description: "Certified in-house, or examined with a local partner where the administration requires it.",
  items: [
    { logoUrl: logo("1789051688638-cropped-Untitled-1-1.jpg", "cert-01"), headline: "OEUK Certification" },
    { logoUrl: logo("1789051708318-images-2.png", "cert-02"), headline: "Norwegian Medical" },
    { logoUrl: logo("1789051783284-images-3.png", "cert-03"), headline: "Petronas Medical" },
    { logoUrl: logo("1789608163656-Picture1.png", "cert-04"), headline: "MLC/STCW" },
    { logoUrl: logo("1789608214422-mpa_logo_media_release_teaser.png", "cert-05"), headline: "MPA" },
    { logoUrl: logo("1796035962060-Saipem%20logo.png", "cert-06"), headline: "Saipem Medical" },
    { logoUrl: logo("1796036073165-PTTEP%20logo.png", "cert-07"), headline: "PTTEP Medical" },
    { logoUrl: logo("1796036103166-Medco%20logo%20(placeholder).png", "cert-08"), headline: "Medco Medical" },
    { logoUrl: logo("1796036138244-Eni%20logo.png", "cert-09"), headline: "Eni Medical" },
    { logoUrl: logo("1796036180519-Aramco%20logo.png", "cert-10"), headline: "Aramco Medical" },
  ] satisfies DirectoryItem[],
};

export const partners = {
  eyebrow: "Our partners",
  title: "Owners, managers and agencies who trust us with their crew",
  description: "A selection of the owners, managers, agencies and industry bodies we work with.",
  items: [
    { logoUrl: logo("1789607326308-unnamed.jpg", "partner-01"), headline: "HMM" },
    { logoUrl: logo("1789607336993-images-3.jpg", "partner-02"), headline: "Franklin" },
    { logoUrl: logo("1789607480244-Picture1.png", "partner-03"), headline: "Cambiaso Risso" },
    { logoUrl: logo("1789607525878-Picture1.png", "partner-04"), headline: "Shin Yamato" },
    { logoUrl: logo("1789607573752-Picture1.png", "partner-05"), headline: "Hellenic" },
    { logoUrl: logo("1789607614225-Picture1.png", "partner-06"), headline: "Johnasia" },
    { logoUrl: logo("1789607675845-Picture1.png", "partner-07"), headline: "Evergreen" },
    { logoUrl: logo("1789607733909-Picture1.png", "partner-08"), headline: "Benline" },
    { logoUrl: logo("1789607811869-Picture1.png", "partner-09"), headline: "SSA" },
    { logoUrl: logo("1789607877191-Picture1.png", "partner-10"), headline: "Hapag Lloyd" },
  ] satisfies DirectoryItem[],
};

const viaForm = "Make an appointment via Webform / E-mail / Whatsapp";
export const services = {
  eyebrow: "Our services",
  title: "From a routine consult to a hospital admission at 3am",
  body: "End-to-end cover across the crew lifecycle — pre-employment, during employment and sign-off — coordinated by full-time maritime operations staff who work to vessel schedules, not office hours.",
  bookHref: contact.whatsapp,
  tags: [
    { label: "Maritime Medical Examination", recommended: { title: "Maritime Medical Consultation", description: "We work closely with ship owners and ship agents to ensure that seafarers are well managed.", steps: ["Book an appointment via e-mail or WhatsApp", "Bring identification and all relevant ship documents", "Consult our Maritime Physicians at the Clinic", "Specialist / Scans / X-Ray / Blood Work (if necessary)", "Medical Report and Ship Documents Endorsed", "Medications Provided", "Transport / Launch Boat back to vessel (can be arranged)"] } },
    { label: "Maritime Dental Service", recommended: { title: "Maritime Dental Service", description: "24/7 Dental Concierge Service with partner dentists experienced in Maritime / Seafarer Management. Any procedures will be authorised with Owners/Agency.", steps: [viaForm, "Transport/Launch to clinic (can be arranged)", "Attend Dental Visit", "Authorization for procedures", "Medical Report and Ship Documents Endorsed", "Transport/Launch back to vessel (can be arranged)"] } },
    { label: "Drug and Alcohol Testing", recommended: { title: "UDAT (5 Panel/10 Panel)", description: "Service can be performed in Clinic / Shipyard / Port / Anchorage. Experienced operators with chain of custody preserved.", steps: [viaForm, "Furnish Crew List", "Attendance in Clinic / Shipyard / Port / Anchorage", "Results furnished Individually and Summed same day"] } },
    { label: "STCW/MLC", recommended: { title: "STCW / MLC Examination", description: "In compliance with IMO/ILO certification.", steps: [viaForm, "Attend appointment with all verification documents and previous MLC/STCW certification", "Consultation with Maritime Physician", "Blood Work, XRAY, Spirometry, Audiogram (if applicable)", "Certification Endorsed"] } },
    { label: "OEUK Medical", recommended: { title: "OEUK Examination", description: "More than 100s of examinations performed yearly with availability year round. Superior turn around time.", steps: [viaForm, "Attend appointment with all verification documents and previous OEUK certification", "Consultation with OEUK certified physician", "Blood Work, XRAY, Spirometry, Audiogram (if applicable)", "Results certified by OEUK physician"] } },
    { label: "Petronas Medical", recommended: { title: "Petronas Examination", description: "100s of comprehensive Petronas Examinations performed yearly with robust partners locally and abroad coordinating for certification.", steps: [viaForm, "Attend appointment with all verification documents and previous Petronas Medical", "Consultation with MOM certified Designated Workplace Doctor", "Blood Work, XRAY, Spirometry, Audiogram, UDAT (if applicable)", "Results reviewed together with Petronas Certified Physician", "Additional testing/specialist visit coordinated (if applicable)", "Results certified by Petronas Certified Physician"] } },
    { label: "Norwegian Medical", recommended: { title: "Norwegian Medical Examination", description: "Selected clinic by Norwegian Embassy to provide high quality service with superior turn around time. Experienced Maritime Physicians with high yearly quantity and quality of certification.", steps: [viaForm, "Attend appointment with all verification documents and previous Norwegian Certification", "Consultation by Norwegian Embassy Approved Maritime Physician", "Blood Work, XRAY, Spirometry, Audiogram (if applicable)", "Certification by Norwegian Embassy Approved Maritime Physician"] } },
    { label: "MOM Work Permit Medical", recommended: { title: "MOM Work Permit (WP/SP/EP) Certification & Renewal", description: "Mandatory statutory medical check-up mandated by the Ministry of Manpower (MOM) for migrant workers, covering screening for pregnancy, syphilis, HIV, and tuberculosis (TB) and Chest X-Rays.", steps: [viaForm, "Bring along your Identification, In-Principle Approval (IPA) letter, or official MOM medical form.", "Undergo physical evaluation and required statutory tests (e.g., chest X-ray, HIV/syphilis screening, pregnancy screening) with our anchor Designated Workplace Doctors (DWD)", "Completed medical forms endorsed or uploaded directly to the MOM online portal."] } },
    { label: "Fitness to Fly", recommended: { title: "Fit to Fly", description: "Assist Agencies and Ship Owners for Seafarer's Fitness to Fly.", steps: [viaForm, "Consultation with experienced Maritime Physician", "Issuance of Certification"] } },
    { label: "24/7 Retainer Services", recommended: { title: "24/7 Online Support", description: "We provide retainer services for 24/7 e-mail/phone support for World Wide Trading Vessels.", steps: ["Enquire with our corporate commercial team", "Call / Whatsapp us at +65 8998 8225", "Email us at commercial@maritimeclinic.sg"] } },
  ] satisfies ServiceTag[],
};

export const whyUs = {
  eyebrow: "Why us",
  title: "Reliability is the whole product",
  intervalMs: 6000,
  items: [
    { title: "Reliability", scene: "reliability", image: "images/why-us/reliability@2x.webp", imageAlt: "A lighthouse on a grid floor, its beam sweeping right", points: ["Trusted partners' activations answered, including at under three hours' notice.", "Shortest hospitalisation turnaround, with up to 50% total cost savings to owners."] },
    { title: "Full suite", scene: "full-suite", image: "images/why-us/full-suite@2x.webp", imageAlt: "Three glass discs on one line: pre-employment, during employment and post-employment", points: ["Pre-employment: statutory and flag-state exams.", "During employment: consultations, shipboarding, vaccinations, dental, procedures, admissions.", "Post-employment: sign-off, workman compensation, escort and repatriation.", "Clinics near both of Singapore's main ports — call or write in for the nearest one."] },
    { title: "Fair dealing", scene: "fair-dealing", image: "images/why-us/fair-dealing@2x.webp", imageAlt: "An itemised quotation with earlier quotes behind it", points: ["Itemised quotations — no hidden charges or surprise add-ons.", "Cost savings passed directly to ship owners.", "Anti-bribery and anti-corruption policies, all staff trained."] },
  ] satisfies WhyUsItem[],
};

export const forCrew = {
  eyebrow: "For crew",
  title: "Coming in for a medical?",
  body: "Bring your passport, seaman's book, previous medical certificate and any medication you take. No fasting required.",
  cta: { label: "What to prepare", href: "#for-crew-faq" },
  faqs: [
    { title: "How long does a pre-employment medical take?", answer: "Plan for half a day at the clinic, with no fasting required. Crew arriving before mid-morning are normally completed the same day." },
    { title: "Can you see several crew at once?", answer: "Yes — send the crew list and we will staff the panel so the whole batch clears in one visit." },
    { title: "Do you attend vessels at anchorage?", answer: "Yes, around the clock, with launch and boarding coordinated by our operations desk." },
    { title: "Who do we call at 3am?", answer: "Operations, on +65 9788 6689 — answered 24/7. After-hours and emergency activation is reserved for our trusted, long-standing partners and account holders, so open an account before you need it." },
  ] satisfies FaqItem[],
};

export const opsBar = {
  title: "Maritime Clinic · 24/7 operations +65 9788 6689",
  subtitle: "Port, anchorage, shipyard & hotel call-outs",
  cta: { label: "Corporate Enquiry", href: "#enquiry" },
};

/**
 * Footer (Figma Option A). Every value comes from the clinic's Location record in the CMS:
 * description, opening hours (label + value rows), phone, WhatsApp and enquiry emails (label + email).
 * No address or clinic switcher — HQ asked for clinic locations to stay off the Maritime site.
 */
export const footer = {
  description: "Neighborhood general practice, dental and maritime medicine across 2 Singapore locations.",
  columns: [
    {
      heading: "Opening hours",
      rows: [
        { label: "Monday - Friday", value: "8:00 AM - 5:00 PM" },
        { label: "24/7", value: "After Hours Support" },
      ],
    },
    {
      heading: "Contact",
      rows: [
        { label: "Phone", value: "+6597886689", href: contact.phoneHref },
        { label: "WhatsApp", value: "+6597886689", href: contact.whatsapp },
      ],
    },
    {
      heading: "Enquiries",
      rows: [
        { label: "Operational Enquiries", value: contact.operationsEmail, href: `mailto:${contact.operationsEmail}` },
        { label: "Commercial Enquiries", value: contact.commercialEmail, href: `mailto:${contact.commercialEmail}` },
      ],
    },
  ] as { heading: string; rows: { label: string; value: string; href?: string }[] }[],
  legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms-and-conditions" },
  ],
  linkedin: "https://www.linkedin.com/",
};
