import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/utils";

type CardVariant = "feature" | "metric" | "issue" | "proposal" | "project";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: CardVariant;
};

export function Card({ className, variant = "feature", ...props }: CardProps) {
  return <div className={cn("ui-card", `ui-card--${variant}`, className)} {...props} />;
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("ui-card__header", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("ui-card__title", className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("ui-card__description", className)} {...props} />;
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("ui-card__body", className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("ui-card__footer", className)} {...props} />;
}

export function MetricCard({
  label,
  value,
  meta,
  trend
}: {
  label: string;
  value: ReactNode;
  meta?: ReactNode;
  trend?: ReactNode;
}) {
  return (
    <Card variant="metric">
      <div className="ui-metric__label">{label}</div>
      <div className="ui-metric__value">{value}</div>
      {meta ? <div className="ui-metric__meta">{meta}</div> : null}
      {trend ? <div className="ui-metric__trend">{trend}</div> : null}
    </Card>
  );
}
