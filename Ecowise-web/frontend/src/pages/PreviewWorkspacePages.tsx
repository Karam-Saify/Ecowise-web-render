import { FormEvent, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ProtectedAppShell } from "../components/ProtectedAppShell";
import type { GovernmentIssue, IssueSolution } from "../api/issues";
import {
  PREVIEW_USER_ID,
  createPreviewIssue,
  deletePreviewIssue,
  getPreviewAcceptedSolutions,
  getPreviewInterestedSolutions,
  getPreviewIssue,
  getPreviewSolutions,
  getPreviewUpvotedSolutions,
  loadPreviewWorkspace,
  savePreviewWorkspace,
  setPreviewAcceptedSolution,
  togglePreviewUpvote,
  updatePreviewInterest,
  updatePreviewIssue,
  withdrawPreviewInterest,
  type PreviewWorkspace
} from "../lib/previewWorkspace";

function usePreviewWorkspaceState() {
  const [workspace, setWorkspace] = useState<PreviewWorkspace>(() => loadPreviewWorkspace());

  function commit(next: PreviewWorkspace) {
    setWorkspace(next);
    savePreviewWorkspace(next);
  }

  return { workspace, commit };
}

function formatCount(value: number, noun: string): string {
  return `${value} ${noun}${value === 1 ? "" : "s"}`;
}

function summaryCards(workspace: PreviewWorkspace) {
  const accepted = getPreviewAcceptedSolutions(workspace).length;
  const upvoted = getPreviewUpvotedSolutions(workspace).length;
  const interested = getPreviewInterestedSolutions(workspace).length;

  return [
    {
      label: "Live issues",
      value: String(workspace.issues.length),
      text: "Working preview records you can open, filter, and edit from the browser."
    },
    {
      label: "Accepted proposals",
      value: String(accepted),
      text: "Organization wins and government acceptance are visible across the preview workspace."
    },
    {
      label: "Momentum signals",
      value: `${upvoted} / ${interested}`,
      text: "The first number is upvoted proposals. The second is proposals where contributor interest is active."
    },
    {
      label: "Review lane",
      value: "Platform map",
      text: "Open the interactive map to review all live and planned pages in one place."
    }
  ];
}

function buildIssueSummary(issue: GovernmentIssue): string {
  return [issue.city, issue.country].filter(Boolean).join(", ") || "Shared preview record";
}

function PreviewSummaryBand({ workspace }: { workspace: PreviewWorkspace }) {
  return (
    <section className="workspace-summary-band">
      {summaryCards(workspace).map((card) => (
        <article key={card.label} className="workspace-summary-card">
          <span className="workspace-summary-card__label">{card.label}</span>
          <strong className="workspace-summary-card__value">{card.value}</strong>
          <p className="workspace-summary-card__text">{card.text}</p>
        </article>
      ))}
    </section>
  );
}

function PreviewIssueComposer({
  onClose,
  onCreate
}: {
  onClose: () => void;
  onCreate: (payload: Partial<GovernmentIssue>) => void;
}) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [urgency, setUrgency] = useState("3");
  const [expectedOutcomes, setExpectedOutcomes] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !description.trim()) return;
    onCreate({
      title: title.trim(),
      summary: summary.trim() || undefined,
      description: description.trim(),
      country: country.trim() || undefined,
      city: city.trim() || undefined,
      urgency_level: Number(urgency),
      expected_outcomes: expectedOutcomes.trim() || undefined
    });
  }

  return (
    <div className="preview-modal-overlay" onClick={onClose}>
      <div className="preview-modal" onClick={(event) => event.stopPropagation()}>
        <div className="preview-modal__header">
          <div>
            <div className="preview-chip">Preview authoring</div>
            <h2 className="preview-modal__title">Post a sample issue</h2>
          </div>
          <button type="button" className="preview-ghost-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="preview-form" onSubmit={handleSubmit}>
          <label className="preview-form__field">
            <span>Title</span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} required />
          </label>
          <label className="preview-form__field">
            <span>Summary</span>
            <input value={summary} onChange={(event) => setSummary(event.target.value)} />
          </label>
          <label className="preview-form__field">
            <span>Description</span>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} required />
          </label>
          <div className="preview-form__row">
            <label className="preview-form__field">
              <span>Country</span>
              <input value={country} onChange={(event) => setCountry(event.target.value)} />
            </label>
            <label className="preview-form__field">
              <span>City</span>
              <input value={city} onChange={(event) => setCity(event.target.value)} />
            </label>
          </div>
          <div className="preview-form__row">
            <label className="preview-form__field">
              <span>Urgency</span>
              <select value={urgency} onChange={(event) => setUrgency(event.target.value)}>
                <option value="1">Low</option>
                <option value="2">Medium</option>
                <option value="3">High</option>
                <option value="4">Critical</option>
              </select>
            </label>
            <label className="preview-form__field">
              <span>Expected outcomes</span>
              <input value={expectedOutcomes} onChange={(event) => setExpectedOutcomes(event.target.value)} />
            </label>
          </div>
          <div className="preview-form__actions">
            <button type="button" className="preview-ghost-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="preview-primary-btn">
              Add to preview
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PreviewDashboardPage() {
  const { workspace } = usePreviewWorkspaceState();
  const accepted = getPreviewAcceptedSolutions(workspace).length;
  const upvoted = getPreviewUpvotedSolutions(workspace).length;
  const interested = getPreviewInterestedSolutions(workspace).length;

  const focusRail = [
    {
      title: "Government command",
      text: "Open issues, tune urgency, and keep acceptance visible instead of buried in email chains.",
      to: "/issues"
    },
    {
      title: "Organization wins",
      text: "Review accepted proposals and the contributor energy building around them.",
      to: "/issues/wins"
    },
    {
      title: "Individual momentum",
      text: "Track which proposals earned support and where you have already offered help.",
      to: "/issues/upvotes"
    },
    {
      title: "Platform map",
      text: "Scroll through the full Civic OS layout, review page coverage, and leave page-by-page feedback.",
      to: "/platform"
    }
  ];

  return (
    <ProtectedAppShell
      eyebrow="Preview workspace"
      title="Mission control"
      subtitle="A frontend-only walkthrough of the Ecowise workspace with realistic sample data."
    >
      <div className="dashboard-home">
        <PreviewSummaryBand workspace={workspace} />

        <section className="dashboard-home__hero dashboard-home__hero--preview">
          <div className="dashboard-home__hero-copy">
            <div className="dashboard-home__badge">Cloud preview active</div>
            <h2 className="dashboard-home__headline">
              Explore the workspace before the backend is connected.
            </h2>
            <p className="dashboard-home__lede">
              This preview lets you browse issues, open proposals, and test acceptance and momentum states without
              needing a live API yet.
            </p>
          </div>

          <div className="dashboard-home__hero-grid">
            <div className="dashboard-home__stat-card">
              <span className="dashboard-home__stat-label">Issues visible</span>
              <strong className="dashboard-home__stat-value">{workspace.issues.length}</strong>
              <p className="dashboard-home__stat-copy">Preview records covering government, operations, and clean-energy scenarios.</p>
            </div>
            <div className="dashboard-home__stat-card">
              <span className="dashboard-home__stat-label">Accepted now</span>
              <strong className="dashboard-home__stat-value">{accepted}</strong>
              <p className="dashboard-home__stat-copy">Accepted proposals are reflected everywhere they matter, including wins and detail views.</p>
            </div>
            <div className="dashboard-home__stat-card">
              <span className="dashboard-home__stat-label">Active momentum</span>
              <strong className="dashboard-home__stat-value">{`${upvoted} upvotes / ${interested} interests`}</strong>
              <p className="dashboard-home__stat-copy">Upvotes and contributor interest stay consistent across the demo workspace.</p>
            </div>
          </div>
        </section>

        <section className="dashboard-home__section">
          <div className="dashboard-home__section-header">
            <div>
              <div className="dashboard-home__section-eyebrow">Guided entry points</div>
              <h3 className="dashboard-home__section-title">What you can click through right now</h3>
            </div>
          </div>
          <div className="dashboard-home__workflow-grid">
            {focusRail.map((item) => (
              <article key={item.to} className="dashboard-home__workflow-card">
                <h4 className="dashboard-home__workflow-title">{item.title}</h4>
                <p className="dashboard-home__workflow-copy">{item.text}</p>
                <Link to={item.to} className="dashboard-home__workflow-link">
                  Open view
                </Link>
              </article>
            ))}
          </div>
        </section>
      </div>
    </ProtectedAppShell>
  );
}

export function PreviewIssuesPage() {
  const navigate = useNavigate();
  const { workspace, commit } = usePreviewWorkspaceState();
  const [search, setSearch] = useState("");
  const [showComposer, setShowComposer] = useState(false);

  const filteredIssues = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return workspace.issues;
    return workspace.issues.filter((issue) =>
      [issue.title, issue.summary, issue.description, issue.city, issue.country]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [search, workspace.issues]);

  return (
    <ProtectedAppShell
      eyebrow="Preview marketplace"
      title="Issue marketplace"
      subtitle="Search, browse, create, and open realistic issue records directly in the frontend preview."
      actions={
        <button type="button" className="preview-primary-btn" onClick={() => setShowComposer(true)}>
          Post a sample issue
        </button>
      }
    >
      <div className="issues-root">
        <PreviewSummaryBand workspace={workspace} />

        <div className="preview-toolbar">
          <label className="preview-search">
            <span className="sr-only">Search issues</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search issues, cities, and summaries"
            />
          </label>
          <div className="preview-toolbar__meta">{formatCount(filteredIssues.length, "issue")}</div>
        </div>

        <div className="preview-card-grid">
          {filteredIssues.map((issue) => (
            <article
              key={Number(issue.id)}
              className="preview-issue-card"
              onClick={() => navigate(`/issues/${issue.id}`)}
            >
              <div className="preview-issue-card__top">
                <div className="preview-chip">Priority {issue.urgency_level ?? 2}</div>
                {Number(issue.government_user_id) === PREVIEW_USER_ID && (
                  <span className="preview-inline-badge">Owned in preview</span>
                )}
              </div>
              <h3>{issue.title}</h3>
              <p>{issue.summary || issue.description}</p>
              <div className="preview-issue-card__meta">
                <span>{buildIssueSummary(issue)}</span>
                <span>{formatCount(getPreviewSolutions(workspace, Number(issue.id)).length, "proposal")}</span>
              </div>
            </article>
          ))}
        </div>

        {showComposer && (
          <PreviewIssueComposer
            onClose={() => setShowComposer(false)}
            onCreate={(payload) => {
              commit(createPreviewIssue(workspace, payload));
              setShowComposer(false);
            }}
          />
        )}
      </div>
    </ProtectedAppShell>
  );
}

export function PreviewIssueDetailPage() {
  const navigate = useNavigate();
  const params = useParams<{ issueId: string }>();
  const issueId = Number(params.issueId ?? "0");
  const { workspace, commit } = usePreviewWorkspaceState();
  const issue = getPreviewIssue(workspace, issueId);
  const solutions = getPreviewSolutions(workspace, issueId);
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(issue?.title ?? "");
  const [draftSummary, setDraftSummary] = useState(issue?.summary ?? "");
  const [draftDescription, setDraftDescription] = useState(issue?.description ?? "");

  if (!issue) {
    return (
      <ProtectedAppShell eyebrow="Preview detail" title="Issue not found" subtitle="This preview record is no longer available.">
        <div className="issues-empty">
          <div className="issues-empty-icon">0</div>
          <p>The issue you opened does not exist in the current preview workspace.</p>
          <Link to="/issues" className="preview-primary-btn">
            Back to issues
          </Link>
        </div>
      </ProtectedAppShell>
    );
  }

  function commitIssueEdit() {
    commit(
      updatePreviewIssue(workspace, issueId, (current) => ({
        ...current,
        title: draftTitle.trim() || current.title,
        summary: draftSummary.trim() || undefined,
        description: draftDescription.trim() || current.description
      }))
    );
    setEditing(false);
  }

  return (
    <ProtectedAppShell
      eyebrow="Preview detail"
      title="Issue review"
      subtitle="Inspect a sample issue, toggle acceptance, and test contributor momentum without a backend."
    >
      <div className="issue-detail-root">
        <div className="issue-detail-nav">
          <button type="button" className="issues-back" onClick={() => navigate("/issues")}>
            Back to issues
          </button>
        </div>

        <section className="workspace-summary-band workspace-summary-band--detail">
          <article className="workspace-summary-card">
            <span className="workspace-summary-card__label">Location</span>
            <strong className="workspace-summary-card__value">{buildIssueSummary(issue)}</strong>
            <p className="workspace-summary-card__text">The preview issue geography remains visible in both list and detail views.</p>
          </article>
          <article className="workspace-summary-card">
            <span className="workspace-summary-card__label">Proposals</span>
            <strong className="workspace-summary-card__value">{solutions.length}</strong>
            <p className="workspace-summary-card__text">Accepted and in-review proposals are all managed locally in this frontend preview.</p>
          </article>
          <article className="workspace-summary-card">
            <span className="workspace-summary-card__label">Accepted now</span>
            <strong className="workspace-summary-card__value">{solutions.filter((solution) => solution.is_accepted).length}</strong>
            <p className="workspace-summary-card__text">Toggle acceptance to see how wins and detail states stay in sync.</p>
          </article>
        </section>

        <div className="preview-detail-shell">
          <section className="preview-detail-panel">
            <div className="preview-detail-panel__top">
              <div>
                <div className="preview-chip">Government issue</div>
                <h1>{issue.title}</h1>
              </div>
              <div className="preview-detail-panel__actions">
                <button type="button" className="preview-ghost-btn" onClick={() => setEditing((value) => !value)}>
                  {editing ? "Cancel edit" : "Edit copy"}
                </button>
                <button
                  type="button"
                  className="preview-ghost-btn preview-ghost-btn--danger"
                  onClick={() => {
                    commit(deletePreviewIssue(workspace, issueId));
                    navigate("/issues", { replace: true });
                  }}
                >
                  Delete issue
                </button>
              </div>
            </div>

            {editing ? (
              <div className="preview-form">
                <label className="preview-form__field">
                  <span>Title</span>
                  <input value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} />
                </label>
                <label className="preview-form__field">
                  <span>Summary</span>
                  <input value={draftSummary} onChange={(event) => setDraftSummary(event.target.value)} />
                </label>
                <label className="preview-form__field">
                  <span>Description</span>
                  <textarea value={draftDescription} onChange={(event) => setDraftDescription(event.target.value)} rows={5} />
                </label>
                <div className="preview-form__actions">
                  <button type="button" className="preview-primary-btn" onClick={commitIssueEdit}>
                    Save preview changes
                  </button>
                </div>
              </div>
            ) : (
              <>
                {issue.summary && <p className="preview-detail-panel__summary">{issue.summary}</p>}
                <p className="preview-detail-panel__description">{issue.description}</p>
                {issue.expected_outcomes && (
                  <div className="preview-callout">
                    <strong>Expected outcomes</strong>
                    <p>{issue.expected_outcomes}</p>
                  </div>
                )}
              </>
            )}
          </section>

          <section className="preview-solutions-panel">
            <div className="preview-solutions-panel__header">
              <div>
                <div className="preview-chip">Solutions</div>
                <h2>{formatCount(solutions.length, "proposal")}</h2>
              </div>
            </div>

            <div className="preview-solution-list">
              {solutions.map((solution) => {
                const upvotes = Number(solution.upvote_count ?? 0);
                const interests = Number(solution.total_interests ?? 0);
                return (
                  <article key={Number(solution.id)} className="preview-solution-card">
                    <div className="preview-solution-card__top">
                      <div>
                        <h3>{String(solution.title ?? "Untitled proposal")}</h3>
                        {solution.summary ? <p>{String(solution.summary)}</p> : null}
                      </div>
                      {solution.is_accepted ? (
                        <span className="preview-inline-badge preview-inline-badge--accent">Accepted</span>
                      ) : null}
                    </div>
                    <p className="preview-solution-card__body">{String(solution.proposal_description ?? "")}</p>
                    <div className="preview-solution-card__meta">
                      <span>{formatCount(upvotes, "upvote")}</span>
                      <span>{formatCount(interests, "interest")}</span>
                      {solution.proposed_timeline ? <span>{String(solution.proposed_timeline)}</span> : null}
                    </div>
                    <div className="preview-solution-card__actions">
                      <button
                        type="button"
                        className="preview-ghost-btn"
                        onClick={() => commit(togglePreviewUpvote(workspace, issueId, Number(solution.id)))}
                      >
                        {solution.viewer_has_upvoted ? "Remove upvote" : "Upvote"}
                      </button>
                      <button
                        type="button"
                        className="preview-ghost-btn"
                        onClick={() =>
                          commit(
                            solution.viewer_has_interested
                              ? withdrawPreviewInterest(workspace, issueId, Number(solution.id))
                              : updatePreviewInterest(
                                  workspace,
                                  issueId,
                                  Number(solution.id),
                                  "Interested through the cloud preview workspace.",
                                  1
                                )
                          )
                        }
                      >
                        {solution.viewer_has_interested ? "Withdraw interest" : "Mark interested"}
                      </button>
                      <button
                        type="button"
                        className="preview-primary-btn"
                        onClick={() =>
                          commit(
                            setPreviewAcceptedSolution(
                              workspace,
                              issueId,
                              solution.is_accepted ? null : Number(solution.id)
                            )
                          )
                        }
                      >
                        {solution.is_accepted ? "Withdraw acceptance" : "Accept solution"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </ProtectedAppShell>
  );
}

function PreviewSolutionsCollection({
  title,
  subtitle,
  solutions
}: {
  title: string;
  subtitle: string;
  solutions: IssueSolution[];
}) {
  return (
    <ProtectedAppShell eyebrow="Preview collection" title={title} subtitle={subtitle}>
      <div className="issues-root">
        <div className="preview-card-grid">
          {solutions.map((solution) => (
            <article key={Number(solution.id)} className="preview-issue-card">
              <div className="preview-issue-card__top">
                <div className="preview-chip">Issue #{solution.issue_id}</div>
                {solution.is_accepted ? <span className="preview-inline-badge preview-inline-badge--accent">Accepted</span> : null}
              </div>
              <h3>{String(solution.title ?? "Untitled proposal")}</h3>
              <p>{String(solution.summary ?? solution.proposal_description ?? "")}</p>
              <div className="preview-issue-card__meta">
                <span>{formatCount(Number(solution.upvote_count ?? 0), "upvote")}</span>
                <span>{formatCount(Number(solution.total_interests ?? 0), "interest")}</span>
              </div>
              <Link to={`/issues/${solution.issue_id}`} className="preview-inline-link">
                Open issue
              </Link>
            </article>
          ))}
        </div>
      </div>
    </ProtectedAppShell>
  );
}

export function PreviewOrgWinsPage() {
  const { workspace } = usePreviewWorkspaceState();
  return (
    <PreviewSolutionsCollection
      title="Accepted proposals"
      subtitle="Organization wins stay visible in the preview workspace as you accept and withdraw solutions."
      solutions={getPreviewAcceptedSolutions(workspace)}
    />
  );
}

export function PreviewUpvotesPage() {
  const { workspace } = usePreviewWorkspaceState();
  return (
    <PreviewSolutionsCollection
      title="My upvotes"
      subtitle="Preview the proposals that have already earned support from the current demo user."
      solutions={getPreviewUpvotedSolutions(workspace)}
    />
  );
}

export function PreviewContributingPage() {
  const { workspace } = usePreviewWorkspaceState();
  return (
    <PreviewSolutionsCollection
      title="Contributor interests"
      subtitle="See where the demo user has already offered help and where momentum is strongest."
      solutions={getPreviewInterestedSolutions(workspace)}
    />
  );
}
