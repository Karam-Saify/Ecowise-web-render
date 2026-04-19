import { useEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../../lib/utils";

export function CircularProgress({
  value,
  size = 120,
  strokeWidth = 8,
  className,
  label
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  label?: ReactNode;
}) {
  const safeValue = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safeValue / 100) * circumference;

  return (
    <div className={cn("ui-donut", className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ui-donut__svg">
        <circle
          className="ui-donut__track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          className="ui-donut__value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="ui-donut__center">
        <span className="ui-donut__number">{safeValue}%</span>
        {label ? <span className="ui-donut__label">{label}</span> : null}
      </div>
    </div>
  );
}

export function MetricCounter({
  value,
  label,
  suffix,
  change,
  className
}: {
  value: number;
  label: string;
  suffix?: string;
  change?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        const duration = 900;
        const start = performance.now();

        const tick = (timestamp: number) => {
          const progress = Math.min((timestamp - start) / duration, 1);
          setDisplayValue(Math.round(value * progress));
          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        };

        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={ref} className={cn("ui-counter", className)}>
      <div className="ui-counter__label">{label}</div>
      <div className="ui-counter__value">
        {displayValue.toLocaleString("en-US")}
        {suffix ? <span className="ui-counter__suffix">{suffix}</span> : null}
      </div>
      {change ? <div className="ui-counter__change">{change}</div> : null}
    </div>
  );
}

export function BarChart({
  className,
  data,
  height = 200
}: HTMLAttributes<HTMLDivElement> & {
  data: Array<{ label: string; value: number }>;
  height?: number;
}) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className={cn("ui-bar-chart", className)} style={{ height }}>
      {data.map((item) => {
        const barHeight = `${(item.value / max) * 100}%`;
        return (
          <div key={item.label} className="ui-bar-chart__item">
            <div className="ui-bar-chart__value">{item.value}</div>
            <div className="ui-bar-chart__bar-wrap">
              <div className="ui-bar-chart__bar" style={{ height: barHeight }} />
            </div>
            <div className="ui-bar-chart__label">{item.label}</div>
          </div>
        );
      })}
    </div>
  );
}

export function ActivityTimeline({
  className,
  items
}: HTMLAttributes<HTMLDivElement> & {
  items: Array<{ title: string; description: string; date: string; current?: boolean }>;
}) {
  return (
    <div className={cn("ui-timeline", className)}>
      {items.map((item) => (
        <div key={`${item.title}-${item.date}`} className="ui-timeline__item">
          <div className={cn("ui-timeline__dot", item.current && "is-current")} />
          <div className="ui-timeline__content">
            <div className="ui-timeline__title">{item.title}</div>
            <div className="ui-timeline__description">{item.description}</div>
          </div>
          <div className="ui-timeline__date">{item.date}</div>
        </div>
      ))}
    </div>
  );
}

export function ReadinessGauge({
  value,
  className,
  label = "Readiness score"
}: {
  value: number;
  className?: string;
  label?: string;
}) {
  const safeValue = Math.max(0, Math.min(100, value));
  const rotation = -90 + (safeValue / 100) * 180;

  return (
    <div className={cn("ui-gauge", className)}>
      <div className="ui-gauge__arc">
        <div className="ui-gauge__needle" style={{ transform: `rotate(${rotation}deg)` }} />
      </div>
      <div className="ui-gauge__value">{safeValue}</div>
      <div className="ui-gauge__label">{label}</div>
    </div>
  );
}

export function ActivityHeatmap({
  className,
  values
}: HTMLAttributes<HTMLDivElement> & {
  values: number[];
}) {
  const max = Math.max(...values, 1);

  return (
    <div className={cn("ui-heatmap", className)}>
      {values.map((value, index) => {
        const strength = value / max;
        return (
          <div
            key={index}
            className="ui-heatmap__cell"
            style={{ opacity: 0.18 + strength * 0.82 }}
            title={`Day ${index + 1}: ${value} activities`}
          />
        );
      })}
    </div>
  );
}

export function EcosystemGraph({
  className,
  nodes,
  edges
}: HTMLAttributes<HTMLDivElement> & {
  nodes: Array<{ id: string; label: string; role: "government" | "organization" | "individual"; x: number; y: number; size?: number }>;
  edges: Array<{ from: string; to: string; strength?: number }>;
}) {
  const nodeMap = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);

  return (
    <div className={cn("ui-graph", className)}>
      <svg viewBox="0 0 100 100" className="ui-graph__svg" preserveAspectRatio="none">
        {edges.map((edge, index) => {
          const from = nodeMap.get(edge.from);
          const to = nodeMap.get(edge.to);
          if (!from || !to) return null;

          return (
            <path
              key={index}
              className="ui-graph__edge"
              d={`M ${from.x} ${from.y} C ${(from.x + to.x) / 2} ${from.y}, ${(from.x + to.x) / 2} ${to.y}, ${to.x} ${to.y}`}
              style={{ opacity: 0.18 + (edge.strength ?? 0.5) * 0.52 }}
            />
          );
        })}
      </svg>
      {nodes.map((node) => (
        <div
          key={node.id}
          className={cn("ui-graph__node", `ui-graph__node--${node.role}`)}
          style={{
            left: `${node.x}%`,
            top: `${node.y}%`,
            width: `${node.size ?? 18}px`,
            height: `${node.size ?? 18}px`
          }}
          title={node.label}
        >
          <span className="ui-graph__label">{node.label}</span>
        </div>
      ))}
    </div>
  );
}
