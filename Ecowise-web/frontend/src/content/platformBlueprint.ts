export type PlatformCategory = {
  id: string;
  title: string;
  eyebrow: string;
  summary: string;
  vision: string;
};

export type PlatformPage = {
  id: string;
  title: string;
  categoryId: string;
  audience: string;
  summary: string;
  goals: string[];
  modules: string[];
  content: {
    title: string;
    body: string;
  }[];
};

export const platformCategories: PlatformCategory[] = [
  {
    id: "public",
    title: "Public experience",
    eyebrow: "Open web",
    summary: "Pages that explain the platform, build trust, and direct visitors into the right workflow.",
    vision: "The public site should feel credible, modern, and specific about what Ecowise already does versus what is coming next."
  },
  {
    id: "onboarding",
    title: "Auth and onboarding",
    eyebrow: "Entry layer",
    summary: "Pages that let users enter the ecosystem, choose a role, and complete account setup.",
    vision: "Onboarding should stay lightweight while collecting enough structure to support role-aware workspaces and future matching."
  },
  {
    id: "workspace",
    title: "Shared workspace",
    eyebrow: "Core shell",
    summary: "Pages every role depends on once inside the product.",
    vision: "The shell should feel consistent across roles so the platform behaves like one product instead of multiple disconnected apps."
  },
  {
    id: "government",
    title: "Government operations",
    eyebrow: "Public sector",
    summary: "Pages for publishing issues, evaluating proposals, and managing accepted work.",
    vision: "Government users need pages that make issue ownership, review state, and decisions explicit and auditable."
  },
  {
    id: "organization",
    title: "Organization operations",
    eyebrow: "Delivery teams",
    summary: "Pages for proposing solutions, winning work, and presenting team credibility.",
    vision: "Organizations should be able to move from discovery to proposal to delivery without losing narrative coherence."
  },
  {
    id: "contributors",
    title: "Individuals and contributors",
    eyebrow: "People layer",
    summary: "Pages for discovery, support signals, contribution history, and personal profile building.",
    vision: "Individuals need pages that make it easy to support strong work and become discoverable for deeper collaboration."
  },
  {
    id: "intelligence",
    title: "Projects and intelligence",
    eyebrow: "Deeper product",
    summary: "Pages for projects, matching, readiness, analytics, and graph intelligence.",
    vision: "These pages turn the workflow foundation into a higher-value intelligence platform once the underlying data is trustworthy."
  },
  {
    id: "admin",
    title: "Admin and platform ops",
    eyebrow: "Operations",
    summary: "Pages for moderation, model operations, system health, verification, and governance.",
    vision: "The platform needs strong operational pages so quality, safety, and model behavior are visible and manageable."
  }
];

export const platformPages: PlatformPage[] = [
  {
    id: "home",
    title: "Home",
    categoryId: "public",
    audience: "New visitors and returning stakeholders",
    summary: "A high-trust landing page that explains the current workflow, shows product direction, and offers clear role-based entry points.",
    goals: [
      "Explain the live issue workflow in plain language",
      "Build confidence without overselling unfinished features",
      "Route visitors toward signup, login, preview, or deeper product pages"
    ],
    modules: ["Hero", "Role switcher", "Trust proof", "Preview call-to-action"],
    content: [
      {
        title: "Narrative focus",
        body: "The home page should frame Ecowise as a coordination platform for public issues, organization proposals, and contributor momentum. It should make the current scope feel deliberate rather than incomplete."
      },
      {
        title: "Key content",
        body: "This page needs a strong overview of who the platform is for, what is live now, and how the product will expand into project delivery and matching later."
      }
    ]
  },
  {
    id: "how-it-works",
    title: "How It Works",
    categoryId: "public",
    audience: "Stakeholders evaluating the workflow",
    summary: "A step-by-step explanation of how issues become proposals, accepted solutions, projects, and measurable outcomes.",
    goals: [
      "Clarify the end-to-end operating flow",
      "Reduce confusion between roles and responsibilities",
      "Set expectations for what happens before and after acceptance"
    ],
    modules: ["Workflow timeline", "Role transitions", "Decision checkpoints", "Outcome examples"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should visually move from issue intake to proposal review to accepted delivery and future matching. It should make the product feel operational, not abstract."
      },
      {
        title: "Key content",
        body: "Each stage needs short examples of what government teams, organizations, and individuals do at that moment and what data gets created."
      }
    ]
  },
  {
    id: "role-overview",
    title: "Role Overview",
    categoryId: "public",
    audience: "Users deciding how they fit into the ecosystem",
    summary: "A role comparison page for government, organizations, individuals, investors, and specialists.",
    goals: [
      "Help visitors quickly find their path into the platform",
      "Explain how work differs by role",
      "Reduce onboarding friction before signup"
    ],
    modules: ["Role cards", "Comparison matrix", "Entry links", "Common questions"],
    content: [
      {
        title: "Narrative focus",
        body: "The role overview should compare capabilities, not just labels. Visitors should leave understanding what they will see in the product and what actions they can take."
      },
      {
        title: "Key content",
        body: "Each role block should include expected goals, primary screens, and the value they receive from the platform."
      }
    ]
  },
  {
    id: "about-trust",
    title: "About and Trust",
    categoryId: "public",
    audience: "Institutions, partners, and skeptical first-time visitors",
    summary: "A page that explains mission, governance posture, data handling, and why the product can be trusted.",
    goals: [
      "Establish product credibility",
      "Explain data, privacy, and workflow integrity",
      "Support institutional conversations and pilot readiness"
    ],
    modules: ["Mission statement", "Trust principles", "Data use", "Partner readiness"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should sound grounded and professional. It should explain how Ecowise treats user roles, moderation, and eventual intelligence features with care."
      },
      {
        title: "Key content",
        body: "The page needs sections for privacy, auditability, workflow transparency, and the difference between operational records and recommendation layers."
      }
    ]
  },
  {
    id: "contact-demo",
    title: "Contact and Demo Request",
    categoryId: "public",
    audience: "Institutions, investors, and pilot partners",
    summary: "A page for booking demos, pilot conversations, support requests, and partnership interest.",
    goals: [
      "Capture serious institutional leads",
      "Route requests to the right follow-up",
      "Support pilot and partnership conversations"
    ],
    modules: ["Contact form", "Demo request form", "Partnership options", "Support channels"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should feel like the beginning of a real engagement, with tailored forms for demos, institutional pilots, and support needs."
      },
      {
        title: "Key content",
        body: "Request types, expected response time, and available conversation tracks should be visible so the page feels intentional and operational."
      }
    ]
  },
  {
    id: "login",
    title: "Login",
    categoryId: "onboarding",
    audience: "Returning users",
    summary: "A focused sign-in screen with clear recovery paths and an optional preview experience.",
    goals: [
      "Enable fast re-entry into the platform",
      "Surface session and account state clearly",
      "Offer a no-backend preview path when needed"
    ],
    modules: ["Email and password form", "Session alerts", "Preview entry", "Recovery links"],
    content: [
      {
        title: "Narrative focus",
        body: "The login page should feel premium and calm. It should not just be a form; it should reinforce that users are returning to a role-aware mission control environment."
      },
      {
        title: "Key content",
        body: "It needs clear sign-in, session-expired feedback, post-registration guidance, and fallback access to a preview mode if live auth is not available."
      }
    ]
  },
  {
    id: "signup-hub",
    title: "Signup Hub",
    categoryId: "onboarding",
    audience: "New users choosing a role",
    summary: "A role-selection page that branches users into the right onboarding flow.",
    goals: [
      "Help users self-identify correctly",
      "Explain the difference between role tracks",
      "Reduce wrong-path onboarding"
    ],
    modules: ["Role cards", "Eligibility notes", "Coming-soon roles", "Role comparison copy"],
    content: [
      {
        title: "Narrative focus",
        body: "The signup hub should feel like a confident funnel rather than a generic account chooser. It should use strong role language and explain why the choice matters."
      },
      {
        title: "Key content",
        body: "Each role card should include who it is for, what it unlocks, and what the first workspace experience will focus on."
      }
    ]
  },
  {
    id: "government-signup",
    title: "Government Signup",
    categoryId: "onboarding",
    audience: "Public-sector entities",
    summary: "An onboarding form for jurisdiction, department, public entity identity, and verification context.",
    goals: [
      "Collect reliable public-entity metadata",
      "Prepare accounts for issue ownership and review",
      "Support institutional trust from day one"
    ],
    modules: ["Entity identity", "Jurisdiction details", "Department fields", "Verification notes"],
    content: [
      {
        title: "Narrative focus",
        body: "Government signup should feel structured, serious, and institution-ready. The copy should reinforce why data quality matters for issue ownership and downstream trust."
      },
      {
        title: "Key content",
        body: "This page needs fields for government level, entity name, jurisdiction country and region, department, and official contact information."
      }
    ]
  },
  {
    id: "organization-signup",
    title: "Organization Signup",
    categoryId: "onboarding",
    audience: "NGOs, startups, universities, and mission-driven companies",
    summary: "A signup form focused on organizational credibility, mission, and operational capacity.",
    goals: [
      "Create a trustworthy organization profile",
      "Support better proposal review later",
      "Capture enough structure for future discovery and matching"
    ],
    modules: ["Organization basics", "Mission and website", "Capacity fields", "Location and registration"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should help organizations present themselves credibly without making signup feel heavy. The form should show how profile strength translates into better proposal trust."
      },
      {
        title: "Key content",
        body: "Important fields include organization kind, registration number, mission, implementation capacity, founded year, location, and website."
      }
    ]
  },
  {
    id: "individual-signup",
    title: "Individual Signup",
    categoryId: "onboarding",
    audience: "Founders, volunteers, specialists, and contributors",
    summary: "A multi-step signup flow for identity basics, location, and optional profile signal.",
    goals: [
      "Keep onboarding approachable for people",
      "Create enough profile context for contribution flows",
      "Prepare the individual profile for future matching"
    ],
    modules: ["Account setup", "Essentials", "Optional profile signal", "Availability"],
    content: [
      {
        title: "Narrative focus",
        body: "Individual signup should feel light, warm, and purposeful. It should make it obvious that support signals and later matching depend on thoughtful profile basics."
      },
      {
        title: "Key content",
        body: "The flow should capture name, location, optional phone and links, a short headline, bio, and availability status."
      }
    ]
  },
  {
    id: "verification",
    title: "Verification and Identity Review",
    categoryId: "onboarding",
    audience: "All roles after account creation",
    summary: "A page that explains verification status, next steps, and missing trust signals.",
    goals: [
      "Make trust-building visible",
      "Prevent unclear account state after signup",
      "Support staged access if needed"
    ],
    modules: ["Verification status", "Required steps", "Submitted evidence", "Support path"],
    content: [
      {
        title: "Narrative focus",
        body: "Verification should feel transparent, not punitive. Users should know what is complete, what is missing, and what actions unlock fuller participation."
      },
      {
        title: "Key content",
        body: "Status labels, submitted evidence, review expectations, and role-specific verification requirements should all be visible."
      }
    ]
  },
  {
    id: "first-time-setup",
    title: "First-Time Setup",
    categoryId: "onboarding",
    audience: "Newly created accounts",
    summary: "A post-signup wizard that finishes the most important profile and workspace settings.",
    goals: [
      "Reduce empty-state confusion after signup",
      "Collect missing settings without blocking users excessively",
      "Prepare users for their primary workflow"
    ],
    modules: ["Profile completion", "Notification settings", "Workspace preferences", "Suggested next action"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should bridge signup and the live workspace. It should immediately show what the user should do next based on role."
      },
      {
        title: "Key content",
        body: "It should include quick profile completion prompts, notification preferences, and role-specific first actions like post an issue or browse open needs."
      }
    ]
  },
  {
    id: "dashboard",
    title: "Dashboard",
    categoryId: "workspace",
    audience: "All authenticated users",
    summary: "A role-aware home that surfaces current tasks, momentum, and next best actions.",
    goals: [
      "Give every user a focused starting point",
      "Reflect role-specific priorities without changing the whole shell",
      "Keep the platform honest about what is live today"
    ],
    modules: ["Role-aware hero", "Task cards", "Momentum metrics", "Action shortcuts"],
    content: [
      {
        title: "Narrative focus",
        body: "The dashboard should feel like mission control rather than a decorative analytics wall. It should guide users into the next workflow instead of showing empty vanity charts."
      },
      {
        title: "Key content",
        body: "Role-sensitive modules should highlight issues to review, proposals to track, wins to manage, or contribution paths to revisit."
      }
    ]
  },
  {
    id: "notifications",
    title: "Notifications Center",
    categoryId: "workspace",
    audience: "All authenticated users",
    summary: "A central place for issue updates, proposal changes, accepted solutions, mentions, and system alerts.",
    goals: [
      "Reduce missed updates",
      "Provide a clean triage layer for incoming platform activity",
      "Differentiate urgent from informational events"
    ],
    modules: ["Unread stream", "Grouped activity", "Priority filters", "Notification settings shortcuts"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should feel triage-friendly. Users should be able to distinguish between urgent review, passive updates, and account or system actions."
      },
      {
        title: "Key content",
        body: "Include filters by role, object type, urgency, and whether an item requires action, plus links straight into the relevant record."
      }
    ]
  },
  {
    id: "activity-feed",
    title: "Activity Feed",
    categoryId: "workspace",
    audience: "All authenticated users",
    summary: "A chronological stream of issue, proposal, project, and collaboration events.",
    goals: [
      "Provide a living record of platform motion",
      "Help users understand what changed since last visit",
      "Support team awareness across workflows"
    ],
    modules: ["Timeline", "Event filters", "Object links", "Digest view"],
    content: [
      {
        title: "Narrative focus",
        body: "The activity feed should feel like a shared operating log. It should help users recover context quickly after time away from the product."
      },
      {
        title: "Key content",
        body: "Important events include issue creation, proposal submission, acceptance, milestone updates, comments, and moderation actions."
      }
    ]
  },
  {
    id: "global-search",
    title: "Global Search",
    categoryId: "workspace",
    audience: "All authenticated users",
    summary: "A cross-entity search experience covering issues, projects, organizations, individuals, investors, and grants.",
    goals: [
      "Make the growing ecosystem navigable",
      "Reduce hidden information across modules",
      "Support power users and operations teams"
    ],
    modules: ["Unified search input", "Entity tabs", "Filters", "Saved searches"],
    content: [
      {
        title: "Narrative focus",
        body: "Search should feel like a first-class platform capability rather than a fallback utility. It becomes more valuable as projects, profiles, and intelligence layers expand."
      },
      {
        title: "Key content",
        body: "Search results should clearly label entity type, status, and why a result matters, with deep links into the correct workspace page."
      }
    ]
  },
  {
    id: "profile-settings",
    title: "Profile and Settings",
    categoryId: "workspace",
    audience: "All authenticated users",
    summary: "Pages for account identity, profile editing, security, notifications, and workspace preferences.",
    goals: [
      "Give users control over their public presence and account settings",
      "Separate profile editing from operational workflows",
      "Support long-term trust and account hygiene"
    ],
    modules: ["Public profile", "Account security", "Notification preferences", "Workspace preferences"],
    content: [
      {
        title: "Narrative focus",
        body: "Settings should feel structured and safe. Profile state, security state, and workspace preferences should not be buried inside unrelated screens."
      },
      {
        title: "Key content",
        body: "This area should include public profile preview, password and security controls, role information, notification channels, and saved preferences."
      }
    ]
  },
  {
    id: "issues-marketplace",
    title: "Issues Marketplace",
    categoryId: "government",
    audience: "Government, organizations, and individuals",
    summary: "The central browsing page for public issues, filters, search, and issue creation.",
    goals: [
      "Show the current issue landscape clearly",
      "Support government ownership and public discovery in one surface",
      "Provide filtering and creation without breaking flow"
    ],
    modules: ["Feed", "Search", "Filter panel", "Create issue action", "Role-specific tabs"],
    content: [
      {
        title: "Narrative focus",
        body: "This is the operational center of the current product. It should feel live, scannable, and action-oriented for different roles."
      },
      {
        title: "Key content",
        body: "The page needs strong filters, good empty states, clear issue cards, and ownership cues for government users."
      }
    ]
  },
  {
    id: "issue-detail",
    title: "Issue Detail and Proposal Review",
    categoryId: "government",
    audience: "Government owners, responding organizations, and supporting individuals",
    summary: "A page where one issue is inspected, proposals are reviewed, and acceptance decisions are made.",
    goals: [
      "Make issue context, solutions, and momentum visible together",
      "Support acceptance and editing decisions confidently",
      "Show individuals where support and interest matter"
    ],
    modules: ["Issue hero", "Proposal feed", "Acceptance actions", "Momentum signals", "Edit modals"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should feel like the strongest operational page in the product. It is where public needs meet concrete organizational responses and contributor energy."
      },
      {
        title: "Key content",
        body: "It needs issue context, solution cards, accept and withdraw actions, contributor interest views, and budget or timeline detail."
      }
    ]
  },
  {
    id: "government-projects",
    title: "Government Projects",
    categoryId: "government",
    audience: "Government teams moving from accepted solution to delivery",
    summary: "A page for tracking accepted solutions as projects with milestones, risks, and accountability.",
    goals: [
      "Bridge decision-making and execution",
      "Keep implementation visible after acceptance",
      "Support governance and public accountability"
    ],
    modules: ["Project list", "Status filters", "Milestones", "Delivery ownership", "Risk flags"],
    content: [
      {
        title: "Narrative focus",
        body: "The moment a solution is accepted, the platform should not stop being useful. This page becomes the government-side bridge into execution."
      },
      {
        title: "Key content",
        body: "It should list active projects, project health, milestone state, accepted organizations, and evidence of progress."
      }
    ]
  },
  {
    id: "impact-reporting",
    title: "Impact Reporting",
    categoryId: "government",
    audience: "Government teams and public reviewers",
    summary: "A reporting page for issue outcomes, project delivery, and public-facing impact metrics.",
    goals: [
      "Make outcomes legible",
      "Support stakeholder communication",
      "Create an evidence layer for future learning and trust"
    ],
    modules: ["Outcome summaries", "Impact metrics", "Milestone evidence", "Public narrative exports"],
    content: [
      {
        title: "Narrative focus",
        body: "Impact reporting should translate operational work into clear evidence. It is part accountability page, part portfolio page, and part future learning asset."
      },
      {
        title: "Key content",
        body: "Include outcome dashboards, delivery summaries, before and after signals, and exportable briefings for leadership or public communication."
      }
    ]
  },
  {
    id: "proposal-builder",
    title: "Proposal Builder",
    categoryId: "organization",
    audience: "Organizations responding to issues",
    summary: "A structured page for composing and editing proposals with budget, approach, timeline, and execution detail.",
    goals: [
      "Improve proposal quality",
      "Reduce vague submissions",
      "Support side-by-side government review later"
    ],
    modules: ["Proposal form", "Budget fields", "Timeline builder", "Implementation approach", "Save and edit"],
    content: [
      {
        title: "Narrative focus",
        body: "The proposal builder should help organizations look credible and specific. It should guide stronger submissions rather than just accept freeform text."
      },
      {
        title: "Key content",
        body: "The page needs structured sections for summary, detailed plan, timeline, budget, and what makes the organization capable of delivery."
      }
    ]
  },
  {
    id: "my-proposals",
    title: "My Proposals",
    categoryId: "organization",
    audience: "Organizations",
    summary: "A management page for all submitted proposals and their statuses across issues.",
    goals: [
      "Prevent proposal state from getting lost",
      "Show accepted, pending, and rejected work clearly",
      "Help teams prioritize follow-up"
    ],
    modules: ["Proposal list", "Status tabs", "Upcoming actions", "Links to issues and wins"],
    content: [
      {
        title: "Narrative focus",
        body: "Organizations need a home for all active responses, not just accepted work. This page should make the response pipeline easy to manage."
      },
      {
        title: "Key content",
        body: "Each proposal row should show issue title, status, traction, last update, and whether contributor interest is increasing."
      }
    ]
  },
  {
    id: "organization-wins",
    title: "Organization Wins",
    categoryId: "organization",
    audience: "Organizations with accepted work",
    summary: "A page dedicated to accepted proposals and the contributor energy around them.",
    goals: [
      "Make wins visible and manageable",
      "Track momentum around accepted work",
      "Prepare the transition into project delivery"
    ],
    modules: ["Accepted proposal cards", "Interest summaries", "Issue links", "Project handoff actions"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should feel like a high-signal operating board for accepted work. It is where proposals become credible proof that the organization is winning and delivering."
      },
      {
        title: "Key content",
        body: "Show accepted status, issue context, contributor interest, and clear entry points into project execution or coordination."
      }
    ]
  },
  {
    id: "organization-profile",
    title: "Organization Profile",
    categoryId: "organization",
    audience: "Organizations and reviewers",
    summary: "A rich profile page presenting mission, capabilities, credibility, prior work, and delivery signals.",
    goals: [
      "Help reviewers assess trust quickly",
      "Support discovery by governments and partners",
      "Build a reusable institutional identity inside the platform"
    ],
    modules: ["Mission", "Capabilities", "Geography", "Past work", "Delivery proof"],
    content: [
      {
        title: "Narrative focus",
        body: "This page is a trust surface. It should help organizations show who they are, what they do well, and whether they are ready for serious work."
      },
      {
        title: "Key content",
        body: "Relevant sections include mission, operating regions, expertise areas, previous accepted solutions, impact evidence, and verification state."
      }
    ]
  },
  {
    id: "individual-discovery",
    title: "Individual Discovery",
    categoryId: "contributors",
    audience: "Individual contributors and specialists",
    summary: "A browsing page for open issues, high-traction solutions, and opportunities to support meaningful work.",
    goals: [
      "Help individuals discover where they can matter",
      "Highlight high-potential proposals",
      "Connect support signals to real issue context"
    ],
    modules: ["Opportunity feed", "Issue and solution highlights", "Cause filters", "Contribution prompts"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should help people move from passive interest to targeted participation. It needs to feel inspiring but still grounded in real work."
      },
      {
        title: "Key content",
        body: "Important content includes issue themes, highly upvoted proposals, contribution opportunities, and role-aware suggestions."
      }
    ]
  },
  {
    id: "my-upvotes",
    title: "My Upvotes",
    categoryId: "contributors",
    audience: "Individuals",
    summary: "A personal page for all proposals the user has endorsed.",
    goals: [
      "Preserve the user's expressed support signals",
      "Make it easy to revisit strong ideas",
      "Show how support choices evolve over time"
    ],
    modules: ["Upvoted proposal list", "Status indicators", "Momentum summaries", "Quick return to issue detail"],
    content: [
      {
        title: "Narrative focus",
        body: "Upvotes should feel meaningful, not disposable. This page becomes a personal ledger of support and a shortcut back to promising work."
      },
      {
        title: "Key content",
        body: "Each entry should show proposal state, issue link, current traction, and whether the proposal has been accepted or still needs support."
      }
    ]
  },
  {
    id: "my-contributions",
    title: "My Contributions",
    categoryId: "contributors",
    audience: "Individuals",
    summary: "A page for proposals where the user has offered contributor interest or active help.",
    goals: [
      "Give contributors a clean list of active commitments",
      "Support easy withdrawal or follow-up",
      "Keep contribution context visible"
    ],
    modules: ["Interested proposal list", "Interest notes", "Status cues", "Withdraw action"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should feel like a personal contribution board. It helps users remember where they leaned in and whether further action is needed."
      },
      {
        title: "Key content",
        body: "It should show which proposal the user supported, the issue context, current status, and the note or offer they originally provided."
      }
    ]
  },
  {
    id: "personal-profile",
    title: "Personal Profile",
    categoryId: "contributors",
    audience: "Individuals, specialists, and reviewers",
    summary: "A profile page for skills, interests, availability, proof of work, and contribution identity.",
    goals: [
      "Help people become discoverable",
      "Support future matching and trust",
      "Provide a reusable public-facing contribution identity"
    ],
    modules: ["Headline and bio", "Skills", "Availability", "Portfolio links", "Contribution history"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should help individuals look credible and specific without feeling corporate. It should balance personality with operational clarity."
      },
      {
        title: "Key content",
        body: "Important content includes headline, cause areas, expertise, linked work, availability, and evidence of past platform participation."
      }
    ]
  },
  {
    id: "project-detail",
    title: "Project Detail",
    categoryId: "intelligence",
    audience: "Government teams, organizations, contributors, and funders",
    summary: "A central delivery page for active projects created from accepted solutions.",
    goals: [
      "Track execution after decision-making",
      "Give all stakeholders one place to understand project state",
      "Support richer reporting and matching later"
    ],
    modules: ["Project summary", "Milestones", "Stakeholders", "Budget", "Evidence", "Risk flags"],
    content: [
      {
        title: "Narrative focus",
        body: "Project detail is where operational credibility really compounds. It should make delivery legible and create a bridge to capital, intelligence, and reporting layers."
      },
      {
        title: "Key content",
        body: "The page should include objective, owners, accepted organization, milestone health, budget state, collaboration history, and uploaded evidence."
      }
    ]
  },
  {
    id: "milestones-tasks",
    title: "Milestones and Tasks",
    categoryId: "intelligence",
    audience: "Project owners and delivery teams",
    summary: "A planning and tracking page for project execution details.",
    goals: [
      "Translate projects into accountable work",
      "Track progress over time",
      "Support clear delivery status and blockers"
    ],
    modules: ["Milestone list", "Task board", "Owners", "Deadlines", "Status updates"],
    content: [
      {
        title: "Narrative focus",
        body: "This page turns strategy into operational rhythm. It should feel structured and update-friendly rather than like a bloated project management tool."
      },
      {
        title: "Key content",
        body: "Milestone ownership, deadlines, blockers, and evidence of completion should all be visible and tied back to the project story."
      }
    ]
  },
  {
    id: "matching-overview",
    title: "Matching Overview",
    categoryId: "intelligence",
    audience: "Project owners, funders, and contributors",
    summary: "A gateway page for recommendation flows across investors, grants, specialists, and analogous activity.",
    goals: [
      "Present intelligence outputs clearly",
      "Separate operational data from recommendation logic",
      "Make recommendation surfaces explainable"
    ],
    modules: ["Match categories", "Confidence explanation", "Saved candidates", "Refresh actions"],
    content: [
      {
        title: "Narrative focus",
        body: "Matching should feel useful and explainable, not magical. This page should frame recommendations as decision support built on structured project and entity data."
      },
      {
        title: "Key content",
        body: "Users should see what kinds of matches exist, why they are being shown, and what additional profile or project quality would improve the results."
      }
    ]
  },
  {
    id: "project-readiness",
    title: "Project Readiness",
    categoryId: "intelligence",
    audience: "Organizations, governments, and funders",
    summary: "A page showing readiness scoring, weak points, and concrete improvement suggestions for a project.",
    goals: [
      "Help teams strengthen a project before funding or expansion",
      "Surface missing data and quality gaps",
      "Provide a practical bridge between analysis and action"
    ],
    modules: ["Readiness score", "Factor breakdown", "Improvement suggestions", "Comparative view"],
    content: [
      {
        title: "Narrative focus",
        body: "Readiness should feel actionable. Instead of a mysterious score, users should see what is strong, what is missing, and how to improve."
      },
      {
        title: "Key content",
        body: "This page should include factor-level explanations, plain-language rationale, and specific next steps to make the project more fundable or executable."
      }
    ]
  },
  {
    id: "ecosystem-graph",
    title: "Ecosystem Graph and Analytics",
    categoryId: "intelligence",
    audience: "Power users, researchers, leadership, and platform operations",
    summary: "A page for exploring entity relationships, clusters, and ecosystem-level intelligence.",
    goals: [
      "Reveal network structure across stakeholders",
      "Support ecosystem mapping and partnership thinking",
      "Turn platform data into strategic intelligence"
    ],
    modules: ["Graph view", "Cluster insights", "Entity drill-downs", "Analytics overlays"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should show the platform maturing beyond workflow management into ecosystem intelligence. It needs to stay interpretable, not visually noisy."
      },
      {
        title: "Key content",
        body: "Include network clusters, relationship types, high-impact entities, and links to deeper entity intelligence pages."
      }
    ]
  },
  {
    id: "admin-dashboard",
    title: "Admin Dashboard",
    categoryId: "admin",
    audience: "Internal operators and platform owners",
    summary: "A command center for system health, usage, moderation load, and operational alerts.",
    goals: [
      "Give operators a high-signal health overview",
      "Surface urgent problems quickly",
      "Support safe, trustworthy platform growth"
    ],
    modules: ["System health", "User and content volume", "Risk alerts", "Operational shortcuts"],
    content: [
      {
        title: "Narrative focus",
        body: "The admin dashboard should feel like a control room, not a dumping ground. Operators need immediate visibility into what requires attention."
      },
      {
        title: "Key content",
        body: "Show recent signups, moderation queue size, model or pipeline failures, verification backlog, and unhealthy services."
      }
    ]
  },
  {
    id: "moderation-queue",
    title: "Moderation and Verification Queue",
    categoryId: "admin",
    audience: "Moderators and trust operators",
    summary: "A page for reviewing flagged content, account verification requests, and trust-related edge cases.",
    goals: [
      "Centralize trust operations",
      "Keep harmful or low-quality content manageable",
      "Make moderation actions auditable"
    ],
    modules: ["Flag queue", "Verification queue", "Decision history", "Escalation actions"],
    content: [
      {
        title: "Narrative focus",
        body: "This page should support careful, accountable decision-making. It needs enough context to act confidently without forcing operators to jump across unrelated tools."
      },
      {
        title: "Key content",
        body: "Each queue item should include the object in question, why it was flagged, risk context, and available actions with an audit trail."
      }
    ]
  },
  {
    id: "model-ops",
    title: "Model and Pipeline Operations",
    categoryId: "admin",
    audience: "Technical operators and platform owners",
    summary: "A page for ingestion status, feature rebuilds, ML jobs, model registry, and operational logs.",
    goals: [
      "Make backend intelligence operations visible",
      "Support safe refreshes and incident response",
      "Create confidence in the recommendation layer"
    ],
    modules: ["Pipeline status", "Feature rebuild actions", "Job queue", "Model registry", "Operational logs"],
    content: [
      {
        title: "Narrative focus",
        body: "As Ecowise grows into matching and analytics, the platform needs a strong operator-facing page for ML and data workflows. This is that page."
      },
      {
        title: "Key content",
        body: "Operators should be able to inspect ingestion state, trigger rebuilds, view job outcomes, and understand the status of the current model layer."
      }
    ]
  },
];

export function getCategoryById(categoryId: string): PlatformCategory | undefined {
  return platformCategories.find((category) => category.id === categoryId);
}

export function getPagesForCategory(categoryId: string): PlatformPage[] {
  return platformPages.filter((page) => page.categoryId === categoryId);
}

export function getPlatformPage(pageId: string): PlatformPage | undefined {
  return platformPages.find((page) => page.id === pageId);
}
