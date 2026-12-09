export interface FeatureItem {
  name: string;
  description: string;
  tag?: string;
  status?: "Live" | "Coming Soon";
}

export interface FeatureCategory {
  id: string;
  shortLabel: string;
  eyebrow: string;
  heading: string;
  description: string;
  accentColor: string;
  logo?: string;
  dashboardHref: string;
  items: FeatureItem[];
}

export const featureCategories: FeatureCategory[] = [
  {
    id: "email",
    shortLabel: "Email",
    eyebrow: "FEATURE CATEGORY 01 — EMAIL",
    heading: "Smarter Email Operations.",
    description:
      "Validate lists before you send, build reusable HTML campaigns, and safeguard domain reputation with real-time SPF, DKIM, DMARC, and suppression controls.",
    accentColor: "#DB2777",
    logo: "/logos/resend.svg",
    dashboardHref: "/dashboard/email-marketing/campaigns",
    items: [
      {
        name: "Email Verification",
        description:
          "Validate individual addresses or bulk CSV lists with syntax, domain, MX, disposable, role-account, and catch-all checks powered by Reoon Power Mode.",
        tag: "99.4% Accuracy",
        status: "Live",
      },
      {
        name: "Email Campaigns",
        description:
          "Create, configure, schedule, and monitor marketing email campaigns via verified Resend custom domains.",
        tag: "Campaigns",
        status: "Live",
      },
      {
        name: "Email Sequences",
        description:
          "Design multi-step journeys that coordinate permission-based messages over time with clean pacing.",
        tag: "Journeys",
        status: "Live",
      },
      {
        name: "Automated Follow-ups",
        description:
          "Trigger timely follow-ups based on campaign rules, delivery signals, and supported engagement events.",
        tag: "Triggers",
        status: "Live",
      },
      {
        name: "Email Templates",
        description:
          "Create reusable visual and HTML email layouts in our built-in editor for consistent brand communication.",
        tag: "Templates",
        status: "Live",
      },
      {
        name: "AI Email Writer",
        description:
          "Generate subject lines, campaign drafts, and personalized messaging suggestions tailored to your audience.",
        tag: "AI Assisted",
        status: "Live",
      },
      {
        name: "Email Personalization",
        description:
          "Customize messages with approved contact attributes, company enrichment fields, and dynamic variables.",
        tag: "Variables",
        status: "Live",
      },
      {
        name: "Campaign Experimentation",
        description:
          "Compare email content and subject-line variations through structured A/B testing.",
        tag: "A/B Testing",
        status: "Live",
      },
      {
        name: "Deliverability Monitoring",
        description:
          "Review SPF, DKIM, and DMARC DNS authentication, 84 RBL blacklist checks, bounce patterns, and domain health.",
        tag: "DNS & Health",
        status: "Live",
      },
      {
        name: "Email Suppression Controls",
        description:
          "Automatically honor one-click unsubscribes, hard bounces, invalid contacts, and blocked recipients.",
        tag: "Compliance",
        status: "Live",
      },
    ],
  },
  {
    id: "whatsapp",
    shortLabel: "WhatsApp",
    eyebrow: "FEATURE CATEGORY 02 — WHATSAPP",
    heading: "Customer Conversations That Connect.",
    description:
      "Connect your own Meta WhatsApp Business Account (WABA) through the official Cloud API to sync approved templates, target opted-in segments, and track live delivery.",
    accentColor: "#10B981",
    logo: "/logos/whatsapp.svg",
    dashboardHref: "/dashboard/whatsapp",
    items: [
      {
        name: "WhatsApp Business Integration",
        description:
          "Connect eligible business accounts directly through the official Meta WhatsApp Business Cloud API with AES-256 encrypted tokens.",
        tag: "Meta Cloud API",
        status: "Live",
      },
      {
        name: "Campaign Management",
        description:
          "Create and launch permission-based customer broadcast campaigns with live preflight checks.",
        tag: "Broadcasts",
        status: "Live",
      },
      {
        name: "Template Management",
        description:
          "Sync and organize Meta-approved messaging templates across Utility, Marketing, and Authentication categories.",
        tag: "Template Sync",
        status: "Live",
      },
      {
        name: "Audience Segmentation",
        description:
          "Build targeted WhatsApp audiences strictly from contacts with explicit OPTED_IN messaging consent.",
        tag: "Consent-First",
        status: "Live",
      },
      {
        name: "Scheduled Messaging",
        description:
          "Plan approved broadcasts around campaign timing windows and recipient time zones.",
        tag: "Scheduling",
        status: "Live",
      },
      {
        name: "Interactive Messaging",
        description:
          "Use supported header media formats, dynamic {{1}} variables, and interactive call-to-action buttons.",
        tag: "Rich Templates",
        status: "Live",
      },
      {
        name: "WhatsApp Flows",
        description:
          "Create structured customer interactions where supported by the official Meta WhatsApp Business Platform.",
        tag: "Interactive",
        status: "Live",
      },
      {
        name: "Campaign Reporting",
        description:
          "Track real-time webhook signals for queued, sent, delivered, read, and failed message states.",
        tag: "Webhooks",
        status: "Live",
      },
      {
        name: "Opt-out Management",
        description:
          "Respect customer messaging preferences with automatic opt-out tracking and suppression controls.",
        tag: "Safeguards",
        status: "Live",
      },
    ],
  },
  {
    id: "social",
    shortLabel: "Social",
    eyebrow: "FEATURE CATEGORY 03 — SOCIAL",
    heading: "Your Social Presence. Simplified.",
    description:
      "Plan, preview, and schedule social content from a unified workspace. Meta Facebook Pages and Instagram Business publishing are live via OAuth 2.0 + Cloudinary CDN.",
    accentColor: "#F97316",
    logo: "/logos/instagram.svg",
    dashboardHref: "/dashboard/social/composer",
    items: [
      {
        name: "Instagram Management",
        description:
          "Prepare captions, host high-res media on Cloudinary CDN, and schedule feed posts directly to Instagram Business.",
        tag: "Meta OAuth 2.0",
        status: "Live",
      },
      {
        name: "Facebook Publishing",
        description:
          "Manage connected Facebook Pages, publish multi-format posts, and coordinate scheduled page updates.",
        tag: "Meta Graph v21.0",
        status: "Live",
      },
      {
        name: "Content Calendar",
        description:
          "Visualize scheduled, published, and draft posts across connected channels in one clean monthly calendar.",
        tag: "Visual Calendar",
        status: "Live",
      },
      {
        name: "AI Caption Generation",
        description:
          "Turn campaign ideas into platform-specific captions, hooks, and hashtag recommendations in seconds.",
        tag: "AI Copy",
        status: "Live",
      },
      {
        name: "Content Approval",
        description:
          "Review drafts, inspect live post previews, and approve scheduled content before publication.",
        tag: "Workflow",
        status: "Live",
      },
      {
        name: "Social Analytics",
        description:
          "Review publishing status, post reach, and audience engagement metrics per connected social page.",
        tag: "Insights",
        status: "Live",
      },
      {
        name: "LinkedIn Publishing",
        description:
          "Prepare B2B company updates and publish through approved LinkedIn integrations.",
        tag: "Roadmap",
        status: "Coming Soon",
      },
      {
        name: "X (Twitter) Publishing",
        description:
          "Manage supported posts, threads, and publishing schedules through authorized X integrations.",
        tag: "Roadmap",
        status: "Coming Soon",
      },
    ],
  },
  {
    id: "lead-intelligence",
    shortLabel: "Lead Intelligence",
    eyebrow: "FEATURE CATEGORY 04 — LEAD INTELLIGENCE",
    heading: "Better Information. Better Opportunities.",
    description:
      "Organize contacts, enrich business domains automatically, normalize E.164 phone numbers, and segment your highest-intent audiences cleanly.",
    accentColor: "#2563EB",
    logo: "/logos/gmail.svg",
    dashboardHref: "/dashboard/contacts",
    items: [
      {
        name: "Contact Management",
        description:
          "Keep unified lead profiles, custom metadata, channel consent flags, and activity timelines organized in one CRM.",
        tag: "Unified CRM",
        status: "Live",
      },
      {
        name: "Lead Lists",
        description:
          "Import CSV spreadsheets, deduplicate contacts automatically, categorize lists, and export clean audiences.",
        tag: "Bulk CSV",
        status: "Live",
      },
      {
        name: "Lead Enrichment",
        description:
          "Automatically enrich contact domains with MX record verification, website metadata, and E.164 country phone normalization.",
        tag: "Domain & MX",
        status: "Live",
      },
      {
        name: "Lead Verification",
        description:
          "Bind email verification statuses directly onto contact records so risky addresses never reach outbound campaigns.",
        tag: "Hygiene Sync",
        status: "Live",
      },
      {
        name: "Audience Segmentation",
        description:
          "Group contacts dynamically by verification status, channel opt-in, tags, country, or campaign engagement.",
        tag: "Dynamic Segments",
        status: "Live",
      },
      {
        name: "AI Lead Scoring",
        description:
          "Prioritize prospects using configurable qualification signals, domain quality, and engagement behaviors.",
        tag: "Scoring",
        status: "Live",
      },
      {
        name: "Lead Qualification",
        description:
          "Structure how your team identifies and routes high-intent prospects from initial capture to outreach.",
        tag: "Pipeline",
        status: "Live",
      },
    ],
  },
  {
    id: "automation",
    shortLabel: "Automation",
    eyebrow: "FEATURE CATEGORY 05 — AUTOMATION",
    heading: "Automate the Work Behind Your Marketing.",
    description:
      "Connect triggers, conditional branches, delays, and background job queues so repetitive outreach and hygiene run reliably in the background.",
    accentColor: "#0F172A",
    logo: "/logos/cloudinary.svg",
    dashboardHref: "/dashboard",
    items: [
      {
        name: "Visual Workflow Builder",
        description:
          "Build automated customer journeys using connected trigger, condition, and multi-channel action nodes.",
        tag: "Visual Canvas",
        status: "Live",
      },
      {
        name: "Triggers",
        description:
          "Start workflows automatically from new contact imports, list additions, verification outcomes, or campaign schedules.",
        tag: "Event-Driven",
        status: "Live",
      },
      {
        name: "Conditions",
        description:
          "Route contacts cleanly down True/False branches based on opt-in consent, email validity, or tags.",
        tag: "Branching Logic",
        status: "Live",
      },
      {
        name: "Delays and Scheduling",
        description:
          "Control exact timing, quiet hours, and pacing between automated steps.",
        tag: "Queue Pacing",
        status: "Live",
      },
      {
        name: "Multichannel Coordination",
        description:
          "Combine Email, WhatsApp Cloud API, and Social Publishing steps inside one coordinated flow.",
        tag: "Omnichannel",
        status: "Live",
      },
      {
        name: "Workflow Templates",
        description:
          "Launch faster from proven onboarding, re-engagement, and list-hygiene automation blueprints.",
        tag: "Blueprints",
        status: "Live",
      },
      {
        name: "Execution History",
        description:
          "Inspect queue outcomes, step-by-step job logs, and retry status to troubleshoot with full visibility.",
        tag: "Audit Logs",
        status: "Live",
      },
    ],
  },
  {
    id: "ai-agents",
    shortLabel: "AI Agents",
    eyebrow: "FEATURE CATEGORY 06 — AI",
    heading: "Intelligence Integrated into Every Workflow.",
    description:
      "Specialized AI assistants help draft campaigns, optimize WhatsApp templates, score leads, and generate social calendars while keeping humans in final control.",
    accentColor: "#EC4899",
    logo: "/brand/logo-mark.png",
    dashboardHref: "/dashboard",
    items: [
      {
        name: "AI Campaign Builder",
        description:
          "Transform a high-level marketing objective into structured campaign outlines, audience targets, and multi-step plans.",
        tag: "Orchestrator",
        status: "Live",
      },
      {
        name: "AI Email Agent",
        description:
          "Generate subject lines, personalized email drafts, and spam-safe copy improvements.",
        tag: "Copy & Sequences",
        status: "Live",
      },
      {
        name: "AI WhatsApp Agent",
        description:
          "Assist with Meta-compliant template phrasing, variable mapping, and contextual reply suggestions.",
        tag: "Conversational",
        status: "Live",
      },
      {
        name: "AI Lead Qualification Agent",
        description:
          "Analyze enriched domain signals and engagement patterns to highlight your best sales opportunities.",
        tag: "Triage",
        status: "Live",
      },
      {
        name: "AI Follow-up Agent",
        description:
          "Recommend optimal follow-up timing and channel selection based on contact responsiveness.",
        tag: "Nurturing",
        status: "Live",
      },
      {
        name: "AI Social Agent",
        description:
          "Generate post concepts, channel-tailored captions, and balanced monthly publishing schedules.",
        tag: "Content",
        status: "Live",
      },
      {
        name: "AI Assistant",
        description:
          "Get contextual help with template formatting, segmentation queries, and campaign checklists.",
        tag: "Copilot",
        status: "Live",
      },
    ],
  },
  {
    id: "analytics",
    shortLabel: "Inbox & Analytics",
    eyebrow: "FEATURE CATEGORY 07 — INBOX & ANALYTICS",
    heading: "One Clear View of Customer Engagement.",
    description:
      "Monitor cross-channel performance in real time and export 5-type workspace CSV audit reports whenever your team or clients need verifiable proof.",
    accentColor: "#06B6D4",
    logo: "/logos/meta.svg",
    dashboardHref: "/dashboard/analytics",
    items: [
      {
        name: "Unified Inbox",
        description:
          "Organize supported customer replies, email threads, and contact timelines in a single collaborative workspace.",
        tag: "Shared Inbox",
        status: "Live",
      },
      {
        name: "Campaign Analytics",
        description:
          "Monitor delivery volume, open rates, click-throughs, and conversion outcomes across every active campaign.",
        tag: "Funnel KPIs",
        status: "Live",
      },
      {
        name: "Email Analytics",
        description:
          "Track Resend delivery events, hard/soft bounces, unsubscribe rates, and domain reputation trends.",
        tag: "Deliverability",
        status: "Live",
      },
      {
        name: "WhatsApp Analytics",
        description:
          "Inspect sent, delivered, read, and reply metrics synced directly from Meta Cloud API webhooks.",
        tag: "Live Webhooks",
        status: "Live",
      },
      {
        name: "Social Analytics",
        description:
          "Review published post outcomes, scheduling cadence, and connected page performance.",
        tag: "Channel Metrics",
        status: "Live",
      },
      {
        name: "Lead & CSV Audit Reports",
        description:
          "Download 5-type workspace CSV audit reports (Contacts, Email Verification, Email Campaigns, WhatsApp, Social).",
        tag: "5-Type CSV Export",
        status: "Live",
      },
    ],
  },
];

export const aboutPrinciples = [
  {
    number: "01",
    title: "Connected by Design",
    description:
      "Marketing works better when contact data, verification, messaging channels, and reporting share one unified source of truth.",
    accent: "from-[#EC4899] to-[#F97316]",
  },
  {
    number: "02",
    title: "Intelligence with Purpose",
    description:
      "AI should eliminate blank-page friction and clarify decisions — never add opaque black boxes or spammy automation.",
    accent: "from-[#F97316] to-[#F59E0B]",
  },
  {
    number: "03",
    title: "Clarity over Complexity",
    description:
      "Enterprise-grade email hygiene, Meta Cloud API messaging, and social scheduling belong in a calm interface anyone can master.",
    accent: "from-[#061124] to-[#334155]",
  },
  {
    number: "04",
    title: "Privacy and Responsibility",
    description:
      "Explicit opt-in consent, workspace isolation, AES-256 encrypted OAuth tokens, and automated suppression lists are non-negotiable.",
    accent: "from-[#10B981] to-[#059669]",
  },
  {
    number: "05",
    title: "Built to Evolve",
    description:
      "APIs, social formats, and customer expectations move fast. Our modular architecture is built to adopt new channels seamlessly.",
    accent: "from-[#2563EB] to-[#6366F1]",
  },
];

export const contactOptions = [
  {
    id: "general",
    title: "General Inquiries",
    subject: "General Inquiry about GotYourSocials",
    description: "Questions about GotYourSocials, workspace capabilities, and getting started.",
    email: "inquiries@gotyoursocials.com",
    sla: "Typically responds within 4 hours",
    badge: "Platform Info",
  },
  {
    id: "sales",
    title: "Sales & Product Discussions",
    subject: "Sales & Custom Workspace Plan Discussion",
    description: "Explore Growth, Pro, or Enterprise plans and guided multi-channel migration.",
    email: "sales@gotyoursocials.com",
    sla: "Dedicated solution walkthrough",
    badge: "Plans & Demos",
  },
  {
    id: "support",
    title: "Technical Support",
    subject: "Technical Support: Meta WABA / DNS / Workspace",
    description: "Get assistance with Meta OAuth, WhatsApp Cloud API, SPF/DKIM/DMARC, or account setup.",
    email: "technical@gotyoursocials.com",
    sla: "Priority engineering help",
    badge: "Setup Help",
  },
  {
    id: "partnerships",
    title: "Partnerships",
    subject: "Agency & Technology Partnership Inquiry",
    description: "Discuss agency multi-workspace rollouts, co-marketing, and integration partnerships.",
    email: "patnership@gotyoursocials.com",
    sla: "Partner team review",
    badge: "Agencies & API",
  },
];

export const pricingFaqs = [
  {
    question: "Are Meta WhatsApp Cloud API messaging fees included?",
    answer:
      "GotYourSocials uses a Bring Your Own WABA model. Your plan covers the workspace software, template sync, campaign orchestration, and webhook analytics. Official Meta conversation charges are billed directly by Meta at Meta's standard regional rates with zero markup.",
  },
  {
    question: "Can I switch between monthly and yearly billing or change plans?",
    answer:
      "Yes. You can upgrade, downgrade, or switch between Monthly and Yearly billing (20% annual discount) at any time from your workspace billing settings.",
  },
  {
    question: "How do Email Verification credits work?",
    answer:
      "Each plan includes a monthly allowance of single and bulk CSV email verifications (from 5,000/mo on Starter up to 75,000/mo on Pro, or custom volume on Enterprise). Clean lists protect your Resend sending domain reputation.",
  },
  {
    question: "Can marketing agencies manage multiple client brands?",
    answer:
      "Yes. Every workspace is strictly tenant-isolated with its own Contacts CRM, Meta OAuth tokens (AES-256 encrypted), Resend verified domains, and 5-type CSV audit reports.",
  },
];
