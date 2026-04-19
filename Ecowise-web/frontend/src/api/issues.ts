import { API_URL, apiFetch } from "./client";

type ApiError = {
  message?: string;
  error?: string;
};

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Request failed with status ${res.status}`;
    try {
      const body = (await res.json()) as ApiError;
      if (body.error) msg = body.error;
      else if (body.message) msg = body.message;
    } catch {
      // ignore parse failures
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export type GovernmentIssue = Record<string, unknown> & {
  id?: number;
  title?: string;
  summary?: string;
  description?: string;
  city?: string;
  country?: string;
  target_geography?: string;
  urgency_level?: number;
  sector_id?: number;
  submission_status?: number;
  expected_outcomes?: string;
  /** ID of the government user who owns this issue — used for ownership checks. */
  government_user_id?: number;
};

export type IssueSolutionInterestsSummary = {
  issue_solution_id: number;
  total_interests: number;
  latest_note?: string;
  latest_interested_user_id?: number;
};

export type GovernmentIssueFilterBody = {
  country?: string;
  city?: string;
  sector_id?: number;
  urgency_level?: number;
  submission_status?: number;
};

export type IssueSolution = Record<string, unknown> & {
  id?: number;
  issue_id?: number;
  title?: string;
  proposal_description?: string;
  is_accepted?: boolean;
  /** Optional aggregate counters often returned by list endpoints. */
  upvotes_count?: number;
  upvote_count?: number;
  total_upvotes?: number;
  interests_count?: number;
  total_interests?: number;
  /** Per-viewer flag when the API includes it (e.g. solutions list for the current user). */
  viewer_has_upvoted?: boolean;
  viewer_has_interested?: boolean;
  viewer_interest_id?: number;
  viewer_interest_note?: string;
  viewer_interest_notification_status?: number;
  /** When present, matches the organization account `user_id` that submitted this proposal. */
  organization_user_id?: number;
};

/** True if the solution is owned by the logged-in organization account (by id set or API field). */
export function organizationCanManageIssueSolution(
  solution: IssueSolution,
  myOrgSolutionIds: ReadonlySet<number>,
  currentUserId: number | null
): boolean {
  if (currentUserId == null) return false;
  const raw = solution as Record<string, unknown>;
  const keys = ["organization_user_id", "organizationUserId", "created_by_user_id", "createdByUserId"] as const;
  let hasOwnershipField = false;
  for (const k of keys) {
    const v = raw[k];
    if (v != null && v !== "") {
      hasOwnershipField = true;
      return Number(v) === Number(currentUserId);
    }
  }
  // Fallback for payloads that do not expose owner fields.
  const sid = Number(solution.id ?? 0);
  if (!hasOwnershipField && sid > 0 && myOrgSolutionIds.has(sid)) return true;
  return false;
}

export type ContributorInterest = Record<string, unknown> & {
  id?: number;
  issue_solution_id?: number;
  note?: string;
};

export type GovernmentIssueCreateBody = {
  title: string;
  summary?: string;
  description: string;
  sector_id?: number;
  target_geography?: string;
  country?: string;
  city?: string;
  urgency_level?: number;
  expected_outcomes?: string;
  submission_status?: number;
  selected_solution_id?: number;
  published_at?: string | null;
};

export type GovernmentIssueUpdateBody = {
  id: number;
  title: string;
  summary?: string;
  description: string;
  sector_id?: number;
  target_geography?: string;
  country?: string;
  city?: string;
  urgency_level?: number;
  expected_outcomes?: string;
};

export type IssueSolutionCreateBody = {
  issue_id: number;
  title: string;
  summary?: string;
  proposal_description: string;
  implementation_approach?: string;
  estimated_budget_amount?: string;
  estimated_budget_currency?: string;
  proposed_timeline?: string;
  project_id?: number;
};

export type IssueSolutionUpdateBody = {
  id: number;
  title: string;
  summary?: string;
  proposal_description: string;
  implementation_approach?: string;
  estimated_budget_amount?: string;
  estimated_budget_currency?: string;
  proposed_timeline?: string;
  project_id?: number;
};

export async function getGovernmentIssues(signal?: AbortSignal): Promise<GovernmentIssue[]> {
  const res = await apiFetch(`${API_URL}/api/v1/government_issues`, { signal });
  const data = await handleResponse<{ government_issues: GovernmentIssue[] }>(res);
  return data.government_issues ?? [];
}

export async function getGovernmentIssueById(issue_id: number): Promise<GovernmentIssue> {
  const res = await apiFetch(`${API_URL}/api/v1/government_issues/by_id`, {
    method: "POST",
    body: JSON.stringify({ issue_id })
  });
  const data = await handleResponse<{ government_issue: GovernmentIssue }>(res);
  return data.government_issue;
}

export async function getGovernmentIssueSolutions(issue_id: number): Promise<IssueSolution[]> {
  const res = await apiFetch(`${API_URL}/api/v1/government_issues/solutions`, {
    method: "POST",
    body: JSON.stringify({ issue_id })
  });
  const data = await handleResponse<{ issue_solutions: IssueSolution[] }>(res);
  return data.issue_solutions ?? [];
}

export async function createGovernmentIssue(body: GovernmentIssueCreateBody): Promise<number> {
  const res = await apiFetch(`${API_URL}/api/v1/government_issues`, {
    method: "POST",
    body: JSON.stringify(body)
  });
  const data = await handleResponse<{ id: number }>(res);
  return data.id;
}

export async function updateGovernmentIssue(body: GovernmentIssueUpdateBody): Promise<boolean> {
  const res = await apiFetch(`${API_URL}/api/v1/government_issues/update`, {
    method: "POST",
    body: JSON.stringify(body)
  });
  const data = await handleResponse<{ updated: boolean }>(res);
  return Boolean(data.updated);
}

export async function deleteGovernmentIssues(ids: number[]): Promise<Record<string, boolean>> {
  const res = await apiFetch(`${API_URL}/api/v1/government_issues/delete`, {
    method: "POST",
    body: JSON.stringify({ ids })
  });
  const data = await handleResponse<{ deleted: Record<string, boolean> }>(res);
  return data.deleted ?? {};
}

export async function acceptGovernmentIssueSolution(issue_id: number, solution_id: number): Promise<boolean> {
  const res = await apiFetch(`${API_URL}/api/v1/government_issues/accept_solution`, {
    method: "POST",
    body: JSON.stringify({ issue_id, solution_id })
  });
  const data = await handleResponse<{ accepted: boolean }>(res);
  return Boolean(data.accepted);
}

export async function withdrawGovernmentIssueAcceptance(issue_id: number): Promise<boolean> {
  const res = await apiFetch(`${API_URL}/api/v1/government_issues/withdraw_acceptance`, {
    method: "POST",
    body: JSON.stringify({ issue_id })
  });
  const data = await handleResponse<{ withdrawn: boolean }>(res);
  return Boolean(data.withdrawn);
}

export async function getIssueSolutionById(issue_solution_id: number): Promise<IssueSolution> {
  const res = await apiFetch(`${API_URL}/api/v1/issue_solutions/by_id`, {
    method: "POST",
    body: JSON.stringify({ issue_solution_id })
  });
  const data = await handleResponse<{ issue_solution: IssueSolution }>(res);
  return data.issue_solution;
}

export async function createIssueSolution(body: IssueSolutionCreateBody): Promise<number> {
  const res = await apiFetch(`${API_URL}/api/v1/issue_solutions`, {
    method: "POST",
    body: JSON.stringify(body)
  });
  const data = await handleResponse<{ id: number }>(res);
  return data.id;
}

export async function updateIssueSolution(body: IssueSolutionUpdateBody): Promise<boolean> {
  const res = await apiFetch(`${API_URL}/api/v1/issue_solutions/update`, {
    method: "POST",
    body: JSON.stringify(body)
  });
  const data = await handleResponse<{ updated: boolean }>(res);
  return Boolean(data.updated);
}

export async function deleteIssueSolutions(ids: number[]): Promise<Record<string, boolean>> {
  const res = await apiFetch(`${API_URL}/api/v1/issue_solutions/delete`, {
    method: "POST",
    body: JSON.stringify({ ids })
  });
  const data = await handleResponse<{ deleted: Record<string, boolean> }>(res);
  return data.deleted ?? {};
}

export async function getOrganizationIssueSolutions(): Promise<IssueSolution[]> {
  const res = await apiFetch(`${API_URL}/api/v1/organization/issue_solutions`);
  const data = await handleResponse<{ issue_solutions: IssueSolution[] }>(res);
  return data.issue_solutions ?? [];
}

export async function getOrganizationHasAcceptedSolution(): Promise<boolean> {
  const res = await apiFetch(`${API_URL}/api/v1/organization/issue_solutions/has_accepted`);
  const data = await handleResponse<{ has_accepted: boolean }>(res);
  return Boolean(data.has_accepted);
}

export async function getIssueSolutionContributorInterests(issue_solution_id: number): Promise<ContributorInterest[]> {
  const res = await apiFetch(`${API_URL}/api/v1/issue_solutions/contributor_interests`, {
    method: "POST",
    body: JSON.stringify({ issue_solution_id })
  });
  const data = await handleResponse<{ contributor_interests: ContributorInterest[] }>(res);
  return data.contributor_interests ?? [];
}

export async function upvoteIssueSolution(issue_solution_id: number): Promise<boolean> {
  const res = await apiFetch(`${API_URL}/api/v1/issue_solutions/upvote`, {
    method: "POST",
    body: JSON.stringify({ issue_solution_id })
  });
  const data = await handleResponse<{ upvoted: boolean }>(res);
  return Boolean(data.upvoted);
}

export async function withdrawIssueSolutionUpvote(issue_solution_id: number): Promise<boolean> {
  const res = await apiFetch(`${API_URL}/api/v1/issue_solutions/withdraw_upvote`, {
    method: "POST",
    body: JSON.stringify({ issue_solution_id })
  });
  const data = await handleResponse<{ withdrawn: boolean }>(res);
  return Boolean(data.withdrawn);
}

export type ContributorInterestUpsertResult = {
  id: number;
  updated?: boolean;
  total_interests?: number;
};

export type ContributorInterestContext = {
  allowed: boolean;
  total_interests: number;
  contributor_interest?: {
    id?: number;
    issue_solution_id?: number;
    solution_id?: number;
    interested_user_id?: number;
    note?: string;
    notification_status?: number;
    notified_at?: string | null;
    status_id?: number;
    created_on?: string;
    updated_on?: string;
  } | null;
};

/** Individual: load headcount + optional existing interest for prefill (call before showing the form). */
export async function getContributorInterestContext(issue_solution_id: number): Promise<ContributorInterestContext> {
  const res = await apiFetch(`${API_URL}/api/v1/individual/issue_solutions/contributor_interest_context`, {
    method: "POST",
    body: JSON.stringify({ issue_solution_id })
  });
  return handleResponse<ContributorInterestContext>(res);
}

export async function createContributorInterest(
  issue_solution_id: number,
  note: string,
  notification_status?: number
): Promise<ContributorInterestUpsertResult> {
  const payload: { issue_solution_id: number; note: string; notification_status?: number } = {
    issue_solution_id,
    note
  };
  if (notification_status !== undefined) payload.notification_status = notification_status;

  const res = await apiFetch(`${API_URL}/api/v1/issue_solutions/contributor_interest`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
  const data = await handleResponse<ContributorInterestUpsertResult>(res);
  return data;
}

export async function getIndividualContributorInterests(): Promise<ContributorInterest[]> {
  const res = await apiFetch(`${API_URL}/api/v1/individual/contributor_interests`);
  const data = await handleResponse<{ contributor_interests: ContributorInterest[] }>(res);
  return data.contributor_interests ?? [];
}

// ─── New endpoints ────────────────────────────────────────────────────────────

export async function getGovernmentMyIssues(): Promise<GovernmentIssue[]> {
  const res = await apiFetch(`${API_URL}/api/v1/government/my_issues`, {
    method: "POST",
    body: JSON.stringify({})
  });
  const data = await handleResponse<{ government_issues: GovernmentIssue[] }>(res);
  return data.government_issues ?? [];
}

export async function getGovernmentMyIssueSolutions(issue_id: number): Promise<IssueSolution[]> {
  const res = await apiFetch(`${API_URL}/api/v1/government/my_issues/solutions`, {
    method: "POST",
    body: JSON.stringify({ issue_id })
  });
  const data = await handleResponse<{ issue_solutions: IssueSolution[] }>(res);
  return data.issue_solutions ?? [];
}

export async function filterGovernmentIssues(filter: GovernmentIssueFilterBody): Promise<GovernmentIssue[]> {
  const res = await apiFetch(`${API_URL}/api/v1/government_issues/filter`, {
    method: "POST",
    body: JSON.stringify(filter)
  });
  const data = await handleResponse<{ government_issues: GovernmentIssue[] }>(res);
  return data.government_issues ?? [];
}

export async function getOrganizationAcceptedSolutions(): Promise<IssueSolution[]> {
  const res = await apiFetch(`${API_URL}/api/v1/organization/issue_solutions/accepted`, {
    method: "POST",
    body: JSON.stringify({})
  });
  const data = await handleResponse<{ issue_solutions: IssueSolution[] }>(res);
  return data.issue_solutions ?? [];
}

export async function getOrganizationIssueSolutionInterestsSummary(
  issue_solution_id: number
): Promise<IssueSolutionInterestsSummary> {
  const res = await apiFetch(`${API_URL}/api/v1/organization/issue_solutions/interests_summary`, {
    method: "POST",
    body: JSON.stringify({ issue_solution_id })
  });
  const data = await handleResponse<{
    interests_summary?: IssueSolutionInterestsSummary;
    summary?: {
      solution_id?: number;
      total_interests?: number;
      latest_interest_id?: number;
      latest_interested_user_id?: number;
      latest_note?: string;
    };
  }>(res);
  if (data.interests_summary) return data.interests_summary;
  if (data.summary) {
    return {
      issue_solution_id: Number(data.summary.solution_id ?? issue_solution_id),
      total_interests: Number(data.summary.total_interests ?? 0),
      latest_interested_user_id: data.summary.latest_interested_user_id,
      latest_note: data.summary.latest_note
    };
  }
  return {
    issue_solution_id,
    total_interests: 0
  };
}

export async function getIndividualUpvotedSolutions(): Promise<IssueSolution[]> {
  const res = await apiFetch(`${API_URL}/api/v1/individual/issue_solutions/upvoted`, {
    method: "POST",
    body: JSON.stringify({})
  });
  const data = await handleResponse<{ issue_solutions: IssueSolution[] }>(res);
  return data.issue_solutions ?? [];
}

export async function getIndividualInterestedSolutions(): Promise<IssueSolution[]> {
  const res = await apiFetch(`${API_URL}/api/v1/individual/issue_solutions/interested`, {
    method: "POST",
    body: JSON.stringify({})
  });
  const data = await handleResponse<{ issue_solutions: IssueSolution[] }>(res);
  return data.issue_solutions ?? [];
}

export async function withdrawContributorInterest(issue_solution_id: number): Promise<boolean> {
  const res = await apiFetch(`${API_URL}/api/v1/issue_solutions/withdraw_contributor_interest`, {
    method: "POST",
    body: JSON.stringify({ issue_solution_id })
  });
  const data = await handleResponse<{ withdrawn: boolean }>(res);
  return Boolean(data.withdrawn);
}
