export interface LegalHighlight {
  label: string;
  value: string;
  detail: string;
}

export interface LegalSection {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
}

export interface LegalTableRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface LegalPageData {
  slug: string;
  badge: string;
  titlePrefix: string;
  titleGradient: string;
  subtitle: string;
  lastUpdated: string;
  effectiveNote: string;
  highlights: LegalHighlight[];
  sections: LegalSection[];
  table?: {
    title: string;
    headers: [string, string, string];
    rows: LegalTableRow[];
  };
}

export const legalNavLinks = [
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Cookie Policy", href: "/cookie-policy" },
  { label: "Security Policy", href: "/security-policy" },
];

export const termsPageData: LegalPageData = {
  slug: "/terms",
  badge: "TERMS & CONDITIONS",
  titlePrefix: "Terms &",
  titleGradient: "Conditions.",
  subtitle:
    "The rules, service scope, acceptable messaging standards, and commercial terms governing your use of the GotYourSocials unified marketing workspace.",
  lastUpdated: "December 2026",
  effectiveNote: "Applies to all GotYourSocials workspaces, APIs, and connected channels.",
  highlights: [
    {
      label: "Service Scope",
      value: "Unified Workspace",
      detail: "Email hygiene, campaigns, WhatsApp Cloud API, Meta social & analytics.",
    },
    {
      label: "Consent Rule",
      value: "Permission-First",
      detail: "Strict opt-in and suppression enforcement across outbound channels.",
    },
    {
      label: "Third-Party APIs",
      value: "BYO Credentials",
      detail: "Meta WABA, Facebook/Instagram OAuth, and Resend billing follow provider terms.",
    },
  ],
  sections: [
    {
      id: "acceptance",
      number: "01",
      title: "Acceptance of Terms & Workspace Eligibility",
      paragraphs: [
        "By creating an account, accessing a workspace, or using any feature of GotYourSocials ('Platform', 'we', 'us'), you agree to be bound by these Terms & Conditions and our Privacy, Cookie, and Security Policies.",
        "If you access GotYourSocials on behalf of a company, agency, or client organization, you represent that you have full authority to bind that entity to these terms and to authorize connected channel integrations.",
      ],
    },
    {
      id: "platform-services",
      number: "02",
      title: "Platform Services & Connected Channels",
      paragraphs: [
        "GotYourSocials provides an integrated workspace ('Marketing Without Multitasking') encompassing single and bulk email verification, email marketing campaigns, official Meta WhatsApp Business Cloud API messaging, Facebook Pages & Instagram Business publishing, contact & domain enrichment, and cross-channel CSV reporting.",
      ],
      bullets: [
        "You retain full ownership of your contact lists, templates, media assets, and campaign reports.",
        "Features marked 'Coming Soon' (such as LinkedIn Pages and X/Twitter publishing) are not active commercial commitments until generally released.",
        "Channel availability depends on maintaining valid OAuth 2.0 authorizations, verified sending domains (SPF/DKIM/DMARC), and compliant Meta Business accounts.",
      ],
    },
    {
      id: "acceptable-use",
      number: "03",
      title: "Acceptable Use & Anti-Spam Messaging Rules",
      paragraphs: [
        "GotYourSocials enforces zero tolerance for unsolicited bulk messaging, spam, phishing, deceptive content, or unauthorized scraping. You are solely responsible for obtaining and documenting verifiable recipient consent prior to launching Email or WhatsApp campaigns.",
      ],
      bullets: [
        "Email Campaigns must include accurate sender identification, valid physical/business context, and working one-click unsubscribe links.",
        "WhatsApp Cloud API broadcasts may only target OPTED_IN contacts using Meta-approved message templates.",
        "You must not bypass workspace suppression lists, upload harvested/purchased lists without lawful basis, or attempt to probe or disrupt multi-tenant workspace isolation.",
      ],
      callout:
        "We reserve the right to pause outbound queues or suspend workspaces showing elevated spam complaints, hard-bounce spikes, or Meta policy violations.",
    },
    {
      id: "third-party-providers",
      number: "04",
      title: "Bring Your Own Accounts & Third-Party Provider Terms",
      paragraphs: [
        "Certain GotYourSocials capabilities connect directly to external infrastructure using credentials or OAuth authorizations you provide, including Meta (WhatsApp Business Cloud API, Facebook Pages, Instagram Business), Resend, Reoon, and Cloudinary.",
      ],
      bullets: [
        "Your use of Meta products is governed by Meta's Platform Terms, WhatsApp Business Messaging Policy, and Commerce Policy.",
        "Direct Meta conversation fees, domain registrar charges, or third-party provider quotas outside your GotYourSocials plan are billed according to each provider's terms.",
        "GotYourSocials is not liable for external API outages, Meta template rejections, or recipient mailbox provider filtering.",
      ],
    },
    {
      id: "billing-plans",
      number: "05",
      title: "Subscriptions, Usage Allowances & Cancellations",
      paragraphs: [
        "Workspace plans (Starter, Growth, Pro, and Enterprise) include defined monthly email verification allowances, active contact limits, and channel access as published on our Pricing page.",
        "Monthly and Yearly subscriptions renew automatically unless cancelled prior to the next billing cycle. Upon cancellation or downgrade, your workspace remains accessible through the paid period, after which excess allowances may be restricted.",
      ],
    },
    {
      id: "liability-governing",
      number: "06",
      title: "Limitation of Liability & Updates to These Terms",
      paragraphs: [
        "To the maximum extent permitted by applicable law, GotYourSocials provides the platform on an 'as-is' and 'as-available' basis and shall not be liable for indirect, incidental, or consequential damages, including lost revenue or third-party messaging interruptions.",
        "We may update these Terms & Conditions as the platform evolves. Material updates will be reflected by the 'Last Updated' date above and communicated to workspace administrators.",
      ],
    },
  ],
};

export const privacyPageData: LegalPageData = {
  slug: "/privacy-policy",
  badge: "PRIVACY & DATA PROTECTION",
  titlePrefix: "Privacy",
  titleGradient: "Policy.",
  subtitle:
    "How GotYourSocials collects, isolates, processes, and protects account information, workspace contact data, and Meta/Email integration records.",
  lastUpdated: "December 2026",
  effectiveNote: "Applies across all GotYourSocials web pages, workspaces, and connected APIs.",
  highlights: [
    {
      label: "Data Isolation",
      value: "Tenant-Scoped",
      detail: "Contacts, campaigns, and tokens are strictly isolated per workspace.",
    },
    {
      label: "Token Storage",
      value: "AES-256 Encrypted",
      detail: "Meta OAuth and WABA tokens are encrypted at rest before persistence.",
    },
    {
      label: "Data Sales",
      value: "Never Sold",
      detail: "We never sell, rent, or cross-share customer contact lists between workspaces.",
    },
  ],
  sections: [
    {
      id: "information-collected",
      number: "01",
      title: "Information We Collect",
      paragraphs: [
        "We collect information necessary to operate your GotYourSocials workspace, authenticate sessions, execute authorized campaigns, and maintain platform reliability.",
      ],
      bullets: [
        "Account & Workspace Information: Name, work email, hashed password credentials, company/workspace name, and billing preferences.",
        "Customer & Contact Data You Upload: Contact emails, names, E.164 phone numbers, consent flags (OPTED_IN / OPTED_OUT), tags, verification statuses, and domain enrichment attributes.",
        "Integration & Channel Metadata: Meta WhatsApp Business Account IDs, Facebook Page IDs, Instagram Business Account IDs, encrypted OAuth access tokens, and verified sending domain records.",
        "Operational Logs: Delivery webhooks, bounce/unsubscribe events, CSV export activity, and diagnostic error logs.",
      ],
    },
    {
      id: "how-we-use-data",
      number: "02",
      title: "How We Use Your Information",
      paragraphs: [
        "GotYourSocials processes workspace data strictly to deliver the features you configure and maintain platform security.",
      ],
      bullets: [
        "Running single and bulk email verification checks and updating contact hygiene statuses.",
        "Dispatching scheduled Email campaigns, WhatsApp Cloud API broadcasts, and Facebook/Instagram posts you explicitly authorize.",
        "Performing automated domain MX lookups and website metadata enrichment requested within your CRM.",
        "Enforcing workspace-scoped suppression lists, one-click unsubscribes, and WhatsApp opt-out preferences.",
      ],
    },
    {
      id: "meta-google-apis",
      number: "03",
      title: "Connected Platform Data (Meta, Resend & Cloudinary)",
      paragraphs: [
        "When you connect Meta (Facebook Pages, Instagram Business, WhatsApp Cloud API), Resend, or Cloudinary to GotYourSocials, data is transmitted over TLS solely to perform your requested publishing, messaging, media hosting, or webhook tracking actions.",
        "GotYourSocials never uses your Meta OAuth tokens or contact data to train public AI models or serve third-party advertising.",
      ],
    },
    {
      id: "retention-deletion",
      number: "04",
      title: "Data Retention, Export & Deletion Rights",
      paragraphs: [
        "You can export your workspace records anytime using our 5-type CSV audit report tools (Contacts, Email Verification, Email Campaigns, WhatsApp, and Social Publishing).",
        "You may delete individual contacts, disconnect Meta/OAuth integrations (which revokes and removes stored tokens), or request full workspace deletion by contacting our team via the Contact Us page.",
      ],
      callout:
        "Suppression records (unsubscribes and opt-outs) may be minimally retained while a workspace remains active so previously opted-out recipients are never accidentally re-emailed.",
    },
    {
      id: "your-rights",
      number: "05",
      title: "Your Privacy Rights & Contact",
      paragraphs: [
        "Depending on your jurisdiction (including GDPR, CCPA/CPRA, and India's DPDP Act), you may have rights to access, correct, export, or request deletion of your personal information.",
        "For privacy requests, workspace data deletion, or DPA inquiries, please reach out through our Contact Us page selecting 'General Inquiries' or 'Technical Support'.",
      ],
    },
  ],
};

export const cookiePageData: LegalPageData = {
  slug: "/cookie-policy",
  badge: "COOKIES & SESSION TECHNOLOGIES",
  titlePrefix: "Cookie",
  titleGradient: "Policy.",
  subtitle:
    "Clear details on the essential session cookies and browser storage technologies GotYourSocials uses to keep your workspace secure and responsive.",
  lastUpdated: "December 2026",
  effectiveNote: "GotYourSocials prioritizes minimal, strictly necessary cookies without invasive ad-tracking.",
  highlights: [
    {
      label: "Primary Use",
      value: "Auth & Security",
      detail: "HttpOnly session cookies protect dashboard routes and API requests.",
    },
    {
      label: "Ad Trackers",
      value: "None Used",
      detail: "We do not sell browsing profiles or run third-party retargeting pixels.",
    },
    {
      label: "Control",
      value: "Browser Managed",
      detail: "Manage or clear non-essential preferences anytime in browser settings.",
    },
  ],
  table: {
    title: "Cookies & Storage Used on GotYourSocials",
    headers: ["Cookie / Key", "Category", "Purpose & Duration"],
    rows: [
      {
        col1: "nexareach_session",
        col2: "Strictly Necessary",
        col3: "HttpOnly authentication cookie verifying signed-in workspace sessions across /dashboard and /api/dashboard routes.",
      },
      {
        col1: "OAuth State Nonce",
        col2: "Strictly Necessary (Temporary)",
        col3: "Short-lived CSRF protection state used during Meta Facebook/Instagram OAuth 2.0 connection flows.",
      },
      {
        col1: "UI Preference State",
        col2: "Functional",
        col3: "Remembers workspace navigation preferences, pricing billing toggle state, and table filter selections.",
      },
    ],
  },
  sections: [
    {
      id: "what-are-cookies",
      number: "01",
      title: "What Are Cookies?",
      paragraphs: [
        "Cookies are small text files placed on your device by websites you visit. They allow web applications like GotYourSocials to recognize an authenticated session, protect against cross-site request forgery (CSRF), and remember interface preferences.",
      ],
    },
    {
      id: "how-we-use-cookies",
      number: "02",
      title: "Types of Cookies We Use",
      paragraphs: [
        "GotYourSocials keeps cookie usage lean and transparent:",
      ],
      bullets: [
        "Strictly Necessary Cookies: Required for user login, workspace routing protection, and secure API authorization. Disabling these will prevent signing into the dashboard.",
        "Functional Storage: Preserves non-sensitive UI states such as sidebar layout, active filter views, or billing cadence selection.",
        "No Third-Party Advertising Cookies: We do not embed third-party ad-network tracking cookies inside your GotYourSocials marketing workspace.",
      ],
    },
    {
      id: "managing-cookies",
      number: "03",
      title: "Managing Your Cookie Preferences",
      paragraphs: [
        "Most web browsers allow you to view, block, or delete cookies through browser settings. Please note that blocking strictly necessary session cookies will log you out of your GotYourSocials workspace.",
        "If you have questions about cookies or session handling, contact us anytime via the Contact Us page.",
      ],
    },
  ],
};

export const securityPageData: LegalPageData = {
  slug: "/security-policy",
  badge: "SECURITY & INFRASTRUCTURE",
  titlePrefix: "Security",
  titleGradient: "Policy.",
  subtitle:
    "How GotYourSocials safeguards multi-tenant workspaces, encrypts Meta & email credentials, enforces route-level authentication, and protects customer data.",
  lastUpdated: "December 2026",
  effectiveNote: "Security controls are built into every layer of the GotYourSocials architecture.",
  highlights: [
    {
      label: "Token Encryption",
      value: "AES-256",
      detail: "OAuth & WhatsApp Cloud API tokens encrypted at rest.",
    },
    {
      label: "Transport Security",
      value: "TLS / HTTPS",
      detail: "All browser, webhook, and external API calls encrypted in transit.",
    },
    {
      label: "Tenant Boundary",
      value: "Strict Isolation",
      detail: "Every database query and export is scoped to the authenticated workspace.",
    },
  ],
  table: {
    title: "Platform Security Controls Matrix",
    headers: ["Security Layer", "Implementation", "Protection Scope"],
    rows: [
      {
        col1: "Credential & Token Encryption",
        col2: "AES-256 encryption at rest + bcrypt password hashing",
        col3: "Protects user passwords, Meta OAuth tokens, and WABA credentials.",
      },
      {
        col1: "Session & Route Guard",
        col2: "Edge Proxy + HttpOnly session cookie verification",
        col3: "Enforces authentication across all /dashboard and /api/dashboard endpoints.",
      },
      {
        col1: "Multi-Tenant Data Isolation",
        col2: "Workspace-scoped Prisma queries & suppression lists",
        col3: "Prevents cross-workspace access to contacts, logs, or CSV exports.",
      },
      {
        col1: "Email & Channel Authentication",
        col2: "SPF, DKIM, DMARC verification + Meta Webhook signature checks",
        col3: "Guards domain sending reputation and validates authentic Meta webhook events.",
      },
    ],
  },
  sections: [
    {
      id: "encryption-credentials",
      number: "01",
      title: "Encryption in Transit & at Rest",
      paragraphs: [
        "All communications between your browser, GotYourSocials servers, and connected providers (Meta Graph API, Resend, Reoon, Cloudinary, PostgreSQL) are encrypted in transit using industry-standard TLS/HTTPS.",
        "Sensitive third-party access tokens—including WhatsApp Cloud API tokens and Facebook/Instagram OAuth tokens—are encrypted using AES-256 before being stored, and user account passwords are salted and hashed with bcrypt.",
      ],
    },
    {
      id: "workspace-isolation",
      number: "02",
      title: "Multi-Tenant Workspace Isolation & Access Control",
      paragraphs: [
        "GotYourSocials enforces strict workspace boundaries at both the application proxy layer and the database query layer. Every contact list, verification batch, email domain, social account, and CSV audit report belongs exclusively to its owning workspace.",
      ],
      bullets: [
        "Unauthenticated requests to /dashboard or /api/dashboard endpoints are automatically blocked or redirected.",
        "Session cookies are HttpOnly to mitigate client-side script access (XSS).",
        "OAuth connections use state verification to protect against CSRF attacks during channel linking.",
      ],
    },
    {
      id: "channel-deliverability-safety",
      number: "03",
      title: "Sending Infrastructure & Abuse Prevention",
      paragraphs: [
        "To protect shared reputation and customer trust, GotYourSocials enforces domain DNS verification (SPF, DKIM, DMARC), automated pre-send email hygiene checks, hard-bounce suppression, and strict OPTED_IN consent verification for WhatsApp broadcasts.",
      ],
    },
    {
      id: "vulnerability-reporting",
      number: "04",
      title: "Responsible Disclosure & Security Reporting",
      paragraphs: [
        "If you discover a potential security vulnerability, misconfiguration, or unauthorized access concern in GotYourSocials, please notify our engineering team immediately via the Contact Us page under 'Technical Support'.",
        "We investigate all security reports promptly and kindly ask reporters not to access, modify, or exfiltrate other users' workspace data during testing.",
      ],
      callout:
        "Never share API secrets, WABA permanent tokens, or passwords in support tickets. Our team will only verify workspace IDs or safe diagnostic references.",
    },
  ],
};
