import type { GovernmentIssue, IssueSolution } from "../api/issues";

export const PREVIEW_USER_ID = 9001;
const STORAGE_KEY = "ecowise_preview_workspace_v1";

export type PreviewWorkspace = {
  issues: GovernmentIssue[];
  solutionsByIssueId: Record<string, IssueSolution[]>;
};

function buildDefaultWorkspace(): PreviewWorkspace {
  return {
    issues: [
      {
        id: 101,
        title: "Cool dense neighborhoods before the next heat season",
        summary: "A cross-district cooling program focused on shade, water, and walkable refuge points.",
        description:
          "The city needs a coordinated plan for shaded streets, small cooling hubs, and a community reporting loop before peak summer temperatures arrive.",
        country: "Lebanon",
        city: "Beirut",
        target_geography: "Dense urban neighborhoods",
        urgency_level: 4,
        expected_outcomes: "Visible cooling interventions in 3 districts with resident reporting and maintenance ownership.",
        government_user_id: PREVIEW_USER_ID
      },
      {
        id: 102,
        title: "Reduce organic waste leaking into landfill streams",
        summary: "Pilot a local sorting and composting loop with schools and food businesses.",
        description:
          "Municipal teams want an operator-ready proposal for neighborhood food-waste collection, public education, and a measurable diversion target.",
        country: "Jordan",
        city: "Amman",
        target_geography: "Mixed residential and market corridors",
        urgency_level: 3,
        expected_outcomes: "Operational pilot with clear routing, training, and diversion reporting."
      },
      {
        id: 103,
        title: "Make rooftop solar adoption easier for small businesses",
        summary: "Package trusted financing, procurement guidance, and installer coordination.",
        description:
          "Local economic teams need a practical activation model that helps small businesses understand savings, financing options, and vendor quality.",
        country: "United Arab Emirates",
        city: "Dubai",
        target_geography: "Commercial SME districts",
        urgency_level: 2,
        expected_outcomes: "A clearer onboarding path from assessment to install-ready vendor matching."
      }
    ],
    solutionsByIssueId: {
      "101": [
        {
          id: 201,
          issue_id: 101,
          title: "Shade and refuge sprint",
          summary: "A 90-day plan combining pop-up shade, hydration points, and resident reporting.",
          proposal_description:
            "Launch temporary shade kits, water stations, and a district operations dashboard while permanent upgrades are scoped.",
          implementation_approach: "Start with the most exposed corridors, pair with resident volunteers, and hand off maintenance to district teams.",
          estimated_budget_amount: "145000",
          estimated_budget_currency: "USD",
          proposed_timeline: "3-months",
          is_accepted: true,
          upvote_count: 18,
          total_interests: 7,
          viewer_has_upvoted: true,
          viewer_has_interested: true,
          viewer_interest_note: "Can help design resident outreach and measure usage.",
          viewer_interest_notification_status: 1,
          organization_user_id: PREVIEW_USER_ID
        },
        {
          id: 202,
          issue_id: 101,
          title: "Schoolyard cooling network",
          summary: "Turn selected schools into after-hours cooling anchors.",
          proposal_description:
            "Coordinate shaded courtyards, cooling hours, and neighborhood communications with school operators and local volunteers.",
          implementation_approach: "Use existing public assets and low-cost retrofits to open trusted cooling points quickly.",
          estimated_budget_amount: "98000",
          estimated_budget_currency: "USD",
          proposed_timeline: "4-months",
          upvote_count: 11,
          total_interests: 5,
          organization_user_id: 3020
        }
      ],
      "102": [
        {
          id: 203,
          issue_id: 102,
          title: "Market compost loop",
          summary: "Start with produce markets and nearby schools for a visible waste diversion pilot.",
          proposal_description:
            "Provide sorting stations, merchant training, school compost partners, and a public dashboard of weekly diversion.",
          implementation_approach: "Pilot in one district first, then expand route density and training based on contamination rates.",
          estimated_budget_amount: "76000",
          estimated_budget_currency: "USD",
          proposed_timeline: "6-months",
          upvote_count: 13,
          total_interests: 4,
          viewer_has_upvoted: true,
          organization_user_id: PREVIEW_USER_ID
        },
        {
          id: 204,
          issue_id: 102,
          title: "Food business circularity package",
          summary: "A lightweight operator program for restaurants and caterers.",
          proposal_description:
            "Bundle training, pickup schedules, and reusable measurement templates for smaller food businesses.",
          implementation_approach: "Pair municipal coordination with local operators who already manage neighborhood logistics.",
          estimated_budget_amount: "62000",
          estimated_budget_currency: "USD",
          proposed_timeline: "5-months",
          upvote_count: 9,
          total_interests: 2,
          viewer_has_interested: true,
          viewer_interest_note: "Can support partnerships with local schools and volunteer coordinators.",
          viewer_interest_notification_status: 1,
          organization_user_id: 3050
        }
      ],
      "103": [
        {
          id: 205,
          issue_id: 103,
          title: "SME solar launch desk",
          summary: "A single front door for assessment, financing, and installer readiness.",
          proposal_description:
            "Create a practical onboarding desk that guides owners from savings estimates to installer comparison and procurement support.",
          implementation_approach: "Use standard templates, local installer vetting, and clear financing explainers.",
          estimated_budget_amount: "54000",
          estimated_budget_currency: "USD",
          proposed_timeline: "4-months",
          upvote_count: 7,
          total_interests: 3,
          organization_user_id: PREVIEW_USER_ID
        }
      ]
    }
  };
}

export function loadPreviewWorkspace(): PreviewWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultWorkspace();
    const parsed = JSON.parse(raw) as PreviewWorkspace;
    if (!parsed || !Array.isArray(parsed.issues) || !parsed.solutionsByIssueId) {
      return buildDefaultWorkspace();
    }
    return parsed;
  } catch {
    return buildDefaultWorkspace();
  }
}

export function savePreviewWorkspace(workspace: PreviewWorkspace): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
  } catch {
    // ignore storage failures in preview mode
  }
}

export function resetPreviewWorkspace(): PreviewWorkspace {
  const workspace = buildDefaultWorkspace();
  savePreviewWorkspace(workspace);
  return workspace;
}

export function getPreviewIssue(workspace: PreviewWorkspace, issueId: number): GovernmentIssue | null {
  return workspace.issues.find((issue) => Number(issue.id) === issueId) ?? null;
}

export function getPreviewSolutions(workspace: PreviewWorkspace, issueId: number): IssueSolution[] {
  return workspace.solutionsByIssueId[String(issueId)] ?? [];
}

export function getPreviewAcceptedSolutions(workspace: PreviewWorkspace): IssueSolution[] {
  return flattenPreviewSolutions(workspace).filter((solution) => Boolean(solution.is_accepted));
}

export function getPreviewUpvotedSolutions(workspace: PreviewWorkspace): IssueSolution[] {
  return flattenPreviewSolutions(workspace).filter((solution) => solution.viewer_has_upvoted === true);
}

export function getPreviewInterestedSolutions(workspace: PreviewWorkspace): IssueSolution[] {
  return flattenPreviewSolutions(workspace).filter((solution) => solution.viewer_has_interested === true);
}

export function flattenPreviewSolutions(workspace: PreviewWorkspace): IssueSolution[] {
  return Object.values(workspace.solutionsByIssueId).flat();
}

export function updatePreviewIssue(
  workspace: PreviewWorkspace,
  issueId: number,
  updater: (issue: GovernmentIssue) => GovernmentIssue
): PreviewWorkspace {
  return {
    ...workspace,
    issues: workspace.issues.map((issue) =>
      Number(issue.id) === issueId ? updater(issue) : issue
    )
  };
}

export function createPreviewIssue(
  workspace: PreviewWorkspace,
  payload: Partial<GovernmentIssue>
): PreviewWorkspace {
  const nextId = workspace.issues.reduce((max, issue) => Math.max(max, Number(issue.id) || 0), 100) + 1;
  const issue: GovernmentIssue = {
    id: nextId,
    title: String(payload.title ?? "Untitled preview issue"),
    summary: payload.summary,
    description: String(payload.description ?? ""),
    country: payload.country,
    city: payload.city,
    target_geography: payload.target_geography,
    urgency_level: payload.urgency_level,
    expected_outcomes: payload.expected_outcomes,
    government_user_id: PREVIEW_USER_ID
  };

  return {
    issues: [issue, ...workspace.issues],
    solutionsByIssueId: {
      ...workspace.solutionsByIssueId,
      [String(nextId)]: []
    }
  };
}

export function deletePreviewIssue(workspace: PreviewWorkspace, issueId: number): PreviewWorkspace {
  const nextSolutionsByIssueId = { ...workspace.solutionsByIssueId };
  delete nextSolutionsByIssueId[String(issueId)];
  return {
    issues: workspace.issues.filter((issue) => Number(issue.id) !== issueId),
    solutionsByIssueId: nextSolutionsByIssueId
  };
}

export function updatePreviewSolutions(
  workspace: PreviewWorkspace,
  issueId: number,
  updater: (solutions: IssueSolution[]) => IssueSolution[]
): PreviewWorkspace {
  return {
    ...workspace,
    solutionsByIssueId: {
      ...workspace.solutionsByIssueId,
      [String(issueId)]: updater(getPreviewSolutions(workspace, issueId))
    }
  };
}

export function setPreviewAcceptedSolution(
  workspace: PreviewWorkspace,
  issueId: number,
  solutionId: number | null
): PreviewWorkspace {
  return updatePreviewSolutions(workspace, issueId, (solutions) =>
    solutions.map((solution) => ({
      ...solution,
      is_accepted: solutionId !== null && Number(solution.id) === solutionId
    }))
  );
}

export function togglePreviewUpvote(
  workspace: PreviewWorkspace,
  issueId: number,
  solutionId: number
): PreviewWorkspace {
  return updatePreviewSolutions(workspace, issueId, (solutions) =>
    solutions.map((solution) => {
      if (Number(solution.id) !== solutionId) return solution;
      const currentlyUpvoted = solution.viewer_has_upvoted === true;
      const currentCount = Number(solution.upvote_count ?? 0);
      return {
        ...solution,
        viewer_has_upvoted: !currentlyUpvoted,
        upvote_count: Math.max(0, currentCount + (currentlyUpvoted ? -1 : 1))
      };
    })
  );
}

export function updatePreviewInterest(
  workspace: PreviewWorkspace,
  issueId: number,
  solutionId: number,
  note: string,
  notificationStatus: number
): PreviewWorkspace {
  return updatePreviewSolutions(workspace, issueId, (solutions) =>
    solutions.map((solution) => {
      if (Number(solution.id) !== solutionId) return solution;
      const alreadyInterested = solution.viewer_has_interested === true;
      const currentTotal = Number(solution.total_interests ?? 0);
      return {
        ...solution,
        viewer_has_interested: true,
        viewer_interest_note: note,
        viewer_interest_notification_status: notificationStatus,
        total_interests: alreadyInterested ? currentTotal : currentTotal + 1
      };
    })
  );
}

export function withdrawPreviewInterest(
  workspace: PreviewWorkspace,
  issueId: number,
  solutionId: number
): PreviewWorkspace {
  return updatePreviewSolutions(workspace, issueId, (solutions) =>
    solutions.map((solution) => {
      if (Number(solution.id) !== solutionId) return solution;
      const alreadyInterested = solution.viewer_has_interested === true;
      const currentTotal = Number(solution.total_interests ?? 0);
      return {
        ...solution,
        viewer_has_interested: false,
        viewer_interest_note: "",
        viewer_interest_notification_status: 1,
        total_interests: alreadyInterested ? Math.max(0, currentTotal - 1) : currentTotal
      };
    })
  );
}
