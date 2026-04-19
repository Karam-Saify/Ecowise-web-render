import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getCategoryById,
  getPagesForCategory,
  getPlatformPage,
  platformCategories,
  platformPages,
  type PlatformCategory,
  type PlatformPage
} from "../content/platformBlueprint";

type SurfaceState = "Live" | "Preview";

const LIVE_PAGE_TITLES = new Set([
  "Home",
  "Login",
  "Signup Hub",
  "Government Signup",
  "Organization Signup",
  "Individual Signup",
  "Dashboard",
  "Issues Marketplace",
  "Issue Detail and Proposal Review",
  "Organization Wins",
  "My Upvotes",
  "My Contributions"
]);

function getSurfaceState(page: PlatformPage): SurfaceState {
  return LIVE_PAGE_TITLES.has(page.title) ? "Live" : "Preview";
}

function PlatformShell({
  eyebrow,
  title,
  subtitle,
  children
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="marketing-home platform-blueprint">
      <div className="marketing-home__wash" aria-hidden="true" />
      <div className="marketing-home__inner">
        <div className="platform-blueprint__header">
          <div className="marketing-section__eyebrow">{eyebrow}</div>
          <h1 className="marketing-section__title">{title}</h1>
          <p className="marketing-section__subtitle">{subtitle}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

function buildCategorySections(): Array<PlatformCategory & { pages: PlatformPage[] }> {
  return platformCategories.map((category) => ({
    ...category,
    pages: getPagesForCategory(category.id)
  }));
}

function SectionStatusSummary({ pages }: { pages: PlatformPage[] }) {
  const live = pages.filter((page) => getSurfaceState(page) === "Live").length;
  const preview = pages.length - live;

  return (
    <div className="platform-map__summary">
      <span className="platform-status platform-status--live">{live} live</span>
      <span className="platform-status platform-status--preview">{preview} preview</span>
    </div>
  );
}

export function PlatformBlueprintHubPage() {
  const sections = useMemo(() => buildCategorySections(), []);
  const [activeSectionId, setActiveSectionId] = useState(sections[0]?.id ?? "");
  const activeSection = sections.find((section) => section.id === activeSectionId) ?? sections[0];

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-platform-section]"));
    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target instanceof HTMLElement) {
          setActiveSectionId(visible.target.dataset.platformSection ?? sections[0]?.id ?? "");
        }
      },
      {
        rootMargin: "-20% 0px -45% 0px",
        threshold: [0.2, 0.35, 0.55, 0.75]
      }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [sections]);

  function scrollToCategory(categoryId: string) {
    document.getElementById(`platform-section-${categoryId}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  return (
    <PlatformShell
      eyebrow="Interactive platform map"
      title="Scroll the complete Ecowise Civic OS"
      subtitle="Use this map as a review surface: follow the product from public trust-building through workspace operations and into project intelligence."
    >
      <section className="platform-map">
        <aside className="platform-map__rail">
          <div className="platform-map__rail-sticky">
            <div className="platform-map__signal">
              <span>Issue</span>
              <span className="platform-map__signal-dot" />
              <span>Proposal</span>
              <span className="platform-map__signal-dot" />
              <span>Project</span>
            </div>

            <div className="platform-map__focus-card">
              <div className="platform-map__focus-label">Now in focus</div>
              <h2 className="platform-map__focus-title">{activeSection?.title}</h2>
              <p className="platform-map__focus-copy">{activeSection?.vision}</p>
              {activeSection && <SectionStatusSummary pages={activeSection.pages} />}
            </div>

            <div className="platform-map__nav">
              {sections.map((section, index) => (
                <button
                  key={section.id}
                  type="button"
                  className={`platform-map__nav-item${section.id === activeSectionId ? " active" : ""}`}
                  onClick={() => scrollToCategory(section.id)}
                >
                  <span className="platform-map__nav-index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="platform-map__nav-copy">
                    <strong>{section.title}</strong>
                    <small>{section.pages.length} pages</small>
                  </span>
                </button>
              ))}
            </div>

            <div className="platform-map__rail-actions">
              <Link to="/preview" className="preview-primary-btn">
                Open preview workspace
              </Link>
              <Link to="/login" className="preview-ghost-btn">
                Enter live auth
              </Link>
            </div>
          </div>
        </aside>

        <div className="platform-map__sections">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={`platform-section-${section.id}`}
              data-platform-section={section.id}
              className="platform-map__section"
            >
              <div className="platform-map__section-header">
                <div className="platform-map__section-index">{String(index + 1).padStart(2, "0")}</div>
                <div className="platform-map__section-copy">
                  <div className="marketing-section__eyebrow">{section.eyebrow}</div>
                  <h2 className="platform-map__section-title">{section.title}</h2>
                  <p className="platform-map__section-summary">{section.summary}</p>
                </div>
              </div>

              <div className="platform-map__vision-card">
                <p>{section.vision}</p>
                <SectionStatusSummary pages={section.pages} />
              </div>

              <div className="platform-map__page-grid">
                {section.pages.map((page) => {
                  const state = getSurfaceState(page);
                  return (
                    <Link key={page.id} to={`/platform/page/${page.id}`} className="platform-map__page-card">
                      <div className="platform-map__page-top">
                        <span className={`platform-status platform-status--${state.toLowerCase()}`}>{state}</span>
                        <span className="platform-map__page-audience">{page.audience}</span>
                      </div>
                      <h3 className="platform-map__page-title">{page.title}</h3>
                      <p className="platform-map__page-summary">{page.summary}</p>
                      <div className="platform-map__page-modules">
                        {page.modules.slice(0, 3).map((module) => (
                          <span key={module} className="platform-map__module-pill">
                            {module}
                          </span>
                        ))}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </section>
    </PlatformShell>
  );
}

export function PlatformBlueprintCategoryPage() {
  const params = useParams<{ categoryId: string }>();
  const category = params.categoryId ? getCategoryById(params.categoryId) : undefined;

  if (!category) {
    return (
      <PlatformShell eyebrow="Platform blueprint" title="Category not found" subtitle="This blueprint category does not exist.">
        <Link to="/platform" className="preview-primary-btn">
          Back to platform map
        </Link>
      </PlatformShell>
    );
  }

  const pages = getPagesForCategory(category.id);

  return (
    <PlatformShell eyebrow={category.eyebrow} title={category.title} subtitle={category.summary}>
      <section className="platform-category-view">
        <article className="platform-category-view__hero">
          <h2>Design intent</h2>
          <p>{category.vision}</p>
          <SectionStatusSummary pages={pages} />
        </article>

        <div className="platform-map__page-grid">
          {pages.map((page) => {
            const state = getSurfaceState(page);
            return (
              <Link key={page.id} to={`/platform/page/${page.id}`} className="platform-map__page-card">
                <div className="platform-map__page-top">
                  <span className={`platform-status platform-status--${state.toLowerCase()}`}>{state}</span>
                  <span className="platform-map__page-audience">{page.audience}</span>
                </div>
                <h3 className="platform-map__page-title">{page.title}</h3>
                <p className="platform-map__page-summary">{page.summary}</p>
                <div className="platform-map__page-modules">
                  {page.modules.slice(0, 3).map((module) => (
                    <span key={module} className="platform-map__module-pill">
                      {module}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </PlatformShell>
  );
}

export function PlatformBlueprintDetailPage() {
  const params = useParams<{ pageId: string }>();
  const page = params.pageId ? getPlatformPage(params.pageId) : undefined;

  if (!page) {
    return (
      <PlatformShell eyebrow="Platform blueprint" title="Page not found" subtitle="This blueprint page does not exist.">
        <Link to="/platform" className="preview-primary-btn">
          Back to platform map
        </Link>
      </PlatformShell>
    );
  }

  const category = getCategoryById(page.categoryId);
  const state = getSurfaceState(page);

  return (
    <PlatformShell eyebrow={category?.title ?? "Platform page"} title={page.title} subtitle={page.summary}>
      <section className="platform-detail-view">
        <div className="platform-detail-view__hero">
          <div>
            <span className={`platform-status platform-status--${state.toLowerCase()}`}>{state}</span>
            <h2 className="platform-detail-view__title">{page.audience}</h2>
            <p className="platform-detail-view__copy">
              This page should feel like a clear operating surface with one job, one audience, and one honest place in the wider Civic OS.
            </p>
          </div>
          <div className="platform-detail-view__modules">
            {page.modules.map((module) => (
              <span key={module} className="platform-map__module-pill">
                {module}
              </span>
            ))}
          </div>
        </div>

        <div className="platform-detail-view__grid">
          <article className="platform-detail-view__card">
            <div className="marketing-section__eyebrow">Core goals</div>
            <div className="platform-detail-view__list">
              {page.goals.map((goal) => (
                <div key={goal} className="platform-detail-view__list-item">
                  <span className="platform-detail-view__dot" />
                  <span>{goal}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="platform-detail-view__card platform-detail-view__card--accent">
            <div className="marketing-section__eyebrow">Preview frame</div>
            <h3>How this page should feel</h3>
            <p>
              Calm density, role-aware context, obvious next actions, and honest state. The modules below should translate into a real screen without changing the product language.
            </p>
          </article>
        </div>

        <div className="platform-detail-view__content-grid">
          {page.content.map((section) => (
            <article key={section.title} className="platform-detail-view__card">
              <h3>{section.title}</h3>
              <p>{section.body}</p>
            </article>
          ))}
        </div>

        <div className="platform-detail-view__footer">
          {category && (
            <Link to={`/platform/category/${category.id}`} className="preview-ghost-btn">
              Back to {category.title}
            </Link>
          )}
          <Link to="/platform" className="preview-primary-btn">
            Back to interactive map
          </Link>
        </div>
      </section>
    </PlatformShell>
  );
}
