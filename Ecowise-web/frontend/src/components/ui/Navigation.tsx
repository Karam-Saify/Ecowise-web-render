import type { HTMLAttributes, ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

type PublicNavItem = {
  label: string;
  href?: string;
  active?: boolean;
};

type SidebarItem = {
  label: string;
  icon?: ReactNode;
  active?: boolean;
  children?: SidebarItem[];
};

export function PublicNav({
  className,
  logo,
  items,
  actions
}: HTMLAttributes<HTMLElement> & {
  logo: ReactNode;
  items: PublicNavItem[];
  actions?: ReactNode;
}) {
  return (
    <nav className={cn("ui-public-nav", className)}>
      <div className="ui-public-nav__logo">{logo}</div>
      <div className="ui-public-nav__links">
        {items.map((item) => (
          <a
            key={item.label}
            className={cn("ui-public-nav__link", item.active && "is-active")}
            href={item.href ?? "#"}
          >
            {item.label}
          </a>
        ))}
      </div>
      <div className="ui-public-nav__actions">{actions}</div>
    </nav>
  );
}

export function DashboardSidebar({
  className,
  workspace,
  year,
  items,
  footer
}: HTMLAttributes<HTMLElement> & {
  workspace: string;
  year?: string;
  items: SidebarItem[];
  footer?: ReactNode;
}) {
  return (
    <aside className={cn("ui-sidebar", className)}>
      <div className="ui-sidebar__workspace-label">Workspace</div>
      <div className="ui-sidebar__workspace">{workspace}</div>
      {year ? <div className="ui-sidebar__period">{year}</div> : null}
      <div className="ui-sidebar__divider" />
      <div className="ui-sidebar__items">
        {items.map((item) => (
          <div key={item.label} className="ui-sidebar__group">
            <div className={cn("ui-sidebar__item", item.active && "is-active")}>
              {item.icon ? <span className="ui-sidebar__icon">{item.icon}</span> : null}
              <span>{item.label}</span>
            </div>
            {item.children?.length ? (
              <div className="ui-sidebar__children">
                {item.children.map((child) => (
                  <div key={child.label} className={cn("ui-sidebar__item ui-sidebar__item--child", child.active && "is-active")}>
                    {child.icon ? <span className="ui-sidebar__icon">{child.icon}</span> : null}
                    <span>{child.label}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      {footer ? (
        <>
          <div className="ui-sidebar__divider" />
          <div className="ui-sidebar__footer">{footer}</div>
        </>
      ) : null}
    </aside>
  );
}

export function Breadcrumbs({
  className,
  items
}: HTMLAttributes<HTMLElement> & {
  items: Array<{ label: string; href?: string; active?: boolean }>;
}) {
  return (
    <nav className={cn("ui-breadcrumbs", className)} aria-label="Breadcrumb">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="ui-breadcrumbs__item">
          {index > 0 ? <ChevronRight size={14} className="ui-breadcrumbs__separator" aria-hidden="true" /> : null}
          {item.active ? (
            <span className="ui-breadcrumbs__link is-active">{item.label}</span>
          ) : (
            <a className="ui-breadcrumbs__link" href={item.href ?? "#"}>
              {item.label}
            </a>
          )}
        </span>
      ))}
    </nav>
  );
}
