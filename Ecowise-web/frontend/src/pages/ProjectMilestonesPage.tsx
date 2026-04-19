import { CalendarRange, CheckCircle2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProjectByID, type Project } from "../api/project";
import {
  createProjectMilestone,
  createProjectMilestoneTask,
  deleteProjectMilestone,
  deleteProjectMilestoneTask,
  getProjectMilestones,
  updateProjectMilestoneTask,
  type ProjectMilestone,
  type ProjectMilestoneTask
} from "../api/projectMilestones";
import { ProtectedAppShell } from "../components/ProtectedAppShell";

function formatDate(value?: string | null): string {
  if (!value) return "No due date";
  return new Date(value).toLocaleDateString();
}

function prettyStatus(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function dueDateInput(value?: string | null): string {
  if (!value) return "";
  return value.slice(0, 10);
}

export function ProjectMilestonesPage() {
  const { projectId = "1" } = useParams();
  const id = Number(projectId);

  const [project, setProject] = useState<Project | null>(null);
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [newMilestone, setNewMilestone] = useState({
    title: "",
    description: "",
    due_on: "",
    workflow_status: "IN_PROGRESS"
  });
  const [taskDrafts, setTaskDrafts] = useState<Record<number, { title: string; description: string; due_on: string }>>({});

  useEffect(() => {
    if (!id) {
      setError("Invalid project ID");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    Promise.all([
      getProjectByID(id, controller.signal),
      getProjectMilestones(id, controller.signal)
    ])
      .then(([projectData, milestoneData]) => {
        setProject(projectData);
        setMilestones(milestoneData);
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [id]);

  const reloadMilestones = async () => {
    if (!id) return;
    const next = await getProjectMilestones(id);
    setMilestones(next);
  };

  const handleCreateMilestone = async () => {
    if (!newMilestone.title.trim() || !id) return;
    setBusy(true);
    setError(null);
    try {
      await createProjectMilestone({
        project_id: id,
        title: newMilestone.title.trim(),
        description: newMilestone.description.trim(),
        due_on: newMilestone.due_on || undefined,
        workflow_status: newMilestone.workflow_status
      });
      setNewMilestone({ title: "", description: "", due_on: "", workflow_status: "IN_PROGRESS" });
      await reloadMilestones();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create milestone.");
    } finally {
      setBusy(false);
    }
  };

  const handleCreateTask = async (milestoneId: number) => {
    const draft = taskDrafts[milestoneId];
    if (!draft?.title.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await createProjectMilestoneTask({
        project_milestone_id: milestoneId,
        title: draft.title.trim(),
        description: draft.description.trim(),
        due_on: draft.due_on || undefined,
        workflow_status: "TODO"
      });
      setTaskDrafts((prev) => ({ ...prev, [milestoneId]: { title: "", description: "", due_on: "" } }));
      await reloadMilestones();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create task.");
    } finally {
      setBusy(false);
    }
  };

  const toggleTaskDone = async (task: ProjectMilestoneTask) => {
    setBusy(true);
    setError(null);
    try {
      await updateProjectMilestoneTask({
        project_milestone_task_id: task.id,
        title: task.title,
        description: task.description,
        assignee_user_id: task.assignee_user_id ?? undefined,
        due_on: dueDateInput(task.due_on),
        workflow_status: task.workflow_status === "DONE" ? "IN_PROGRESS" : "DONE",
        sort_order: task.sort_order
      });
      await reloadMilestones();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update task.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMilestone = async (milestoneId: number) => {
    if (!window.confirm("Delete this milestone and its tasks?")) return;
    setBusy(true);
    setError(null);
    try {
      await deleteProjectMilestone(milestoneId);
      await reloadMilestones();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete milestone.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!window.confirm("Delete this task?")) return;
    setBusy(true);
    setError(null);
    try {
      await deleteProjectMilestoneTask(taskId);
      await reloadMilestones();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete task.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProtectedAppShell
      eyebrow="Projects & intelligence"
      title="Milestones & tasks"
      subtitle={project ? `Project: ${project.title}` : "Track delivery milestones, task progress, and near-term execution."}
      actions={<Link to={`/projects/${projectId}`} className="btn btn--secondary btn--sm">Back to project</Link>}
    >
      <div className="projects-page">
        <div className="notif-filter-row">
          {["Timeline", "List"].map((item, index) => (
            <button key={item} className={`btn ${index === 0 ? "btn--primary" : "btn--ghost"} btn--sm`}>{item}</button>
          ))}
          <button className="btn btn--ghost btn--sm"><CalendarRange size={14} /> Due date</button>
        </div>

        {loading && <section className="settings-panel"><div className="settings-panel__section">Loading milestones...</div></section>}
        {error && <div className="auth-form__error">{error}</div>}

        {!loading && (
          <section className="settings-panel">
            <div className="settings-panel__section">
              <div className="dashboard__section-title">Add milestone</div>
              <div className="auth-form__fields" style={{ marginTop: 16 }}>
                <div className="field">
                  <label className="field__label">Title</label>
                  <input
                    className="input"
                    value={newMilestone.title}
                    onChange={(event) => setNewMilestone((prev) => ({ ...prev, title: event.target.value }))}
                    placeholder="Discovery and assessment"
                  />
                </div>
                <div className="field">
                  <label className="field__label">Description</label>
                  <textarea
                    className="input"
                    rows={3}
                    value={newMilestone.description}
                    onChange={(event) => setNewMilestone((prev) => ({ ...prev, description: event.target.value }))}
                    placeholder="What should be completed in this milestone?"
                  />
                </div>
                <div className="auth-form__row">
                  <div className="field">
                    <label className="field__label">Due date</label>
                    <input
                      type="date"
                      className="input"
                      value={newMilestone.due_on}
                      onChange={(event) => setNewMilestone((prev) => ({ ...prev, due_on: event.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label className="field__label">Status</label>
                    <select
                      className="input"
                      value={newMilestone.workflow_status}
                      onChange={(event) => setNewMilestone((prev) => ({ ...prev, workflow_status: event.target.value }))}
                    >
                      <option value="NOT_STARTED">Not Started</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="BLOCKED">Blocked</option>
                      <option value="COMPLETE">Complete</option>
                    </select>
                  </div>
                </div>
                <div>
                  <button className="btn btn--primary btn--sm" disabled={busy} onClick={handleCreateMilestone}>+ Add milestone</button>
                </div>
              </div>
            </div>
          </section>
        )}

        {!loading && milestones.length === 0 && (
          <section className="settings-panel">
            <div className="settings-panel__section">No milestones yet. Add the first milestone to start tracking delivery.</div>
          </section>
        )}

        <div className="milestone-page-list">
          {milestones.map((milestone) => (
            <section key={milestone.id} className="settings-panel">
              <div className="settings-panel__section">
                <div className="milestone-page-header">
                  <div>
                    <div className="dashboard__section-title">{milestone.title}</div>
                    <div className="gov-report-row__meta">{prettyStatus(milestone.workflow_status)} • Due {formatDate(milestone.due_on)}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span className={`ui-badge ${milestone.workflow_status === "COMPLETE" ? "ui-badge--accepted" : "ui-badge--review"}`}>
                      {prettyStatus(milestone.workflow_status)}
                    </span>
                    <button className="btn btn--ghost btn--sm" onClick={() => handleDeleteMilestone(milestone.id)} disabled={busy}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {milestone.description && (
                  <p className="settings-panel__section-desc" style={{ marginTop: 8 }}>{milestone.description}</p>
                )}

                <div className="ui-progress" style={{ marginTop: 16, marginBottom: 18 }}>
                  <span className="ui-progress__fill" style={{ width: `${milestone.progress_percent}%` }} />
                </div>

                <div className="milestone-list">
                  {milestone.tasks.map((task) => {
                    const done = task.workflow_status === "DONE";
                    return (
                      <div key={task.id} className="milestone-item">
                        <button
                          type="button"
                          className={`milestone-item__check${done ? " milestone-item__check--done" : ""}`}
                          onClick={() => toggleTaskDone(task)}
                          disabled={busy}
                        >
                          {done ? <CheckCircle2 size={12} /> : null}
                        </button>
                        <div className="milestone-item__title">{task.title}</div>
                        <div className="milestone-item__date">
                          {prettyStatus(task.workflow_status)} • {formatDate(task.due_on)}
                        </div>
                        <button className="btn btn--ghost btn--sm" onClick={() => handleDeleteTask(task.id)} disabled={busy}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="auth-form__fields" style={{ marginTop: 18 }}>
                  <div className="field">
                    <label className="field__label">New task</label>
                    <input
                      className="input"
                      value={taskDrafts[milestone.id]?.title ?? ""}
                      onChange={(event) => setTaskDrafts((prev) => ({
                        ...prev,
                        [milestone.id]: {
                          title: event.target.value,
                          description: prev[milestone.id]?.description ?? "",
                          due_on: prev[milestone.id]?.due_on ?? ""
                        }
                      }))}
                      placeholder="Draft design specifications"
                    />
                  </div>
                  <div className="field">
                    <label className="field__label">Task description</label>
                    <textarea
                      className="input"
                      rows={2}
                      value={taskDrafts[milestone.id]?.description ?? ""}
                      onChange={(event) => setTaskDrafts((prev) => ({
                        ...prev,
                        [milestone.id]: {
                          title: prev[milestone.id]?.title ?? "",
                          description: event.target.value,
                          due_on: prev[milestone.id]?.due_on ?? ""
                        }
                      }))}
                      placeholder="Capture the task outcome or next step."
                    />
                  </div>
                  <div className="auth-form__row">
                    <div className="field">
                      <label className="field__label">Due date</label>
                      <input
                        type="date"
                        className="input"
                        value={taskDrafts[milestone.id]?.due_on ?? ""}
                        onChange={(event) => setTaskDrafts((prev) => ({
                          ...prev,
                          [milestone.id]: {
                            title: prev[milestone.id]?.title ?? "",
                            description: prev[milestone.id]?.description ?? "",
                            due_on: event.target.value
                          }
                        }))}
                      />
                    </div>
                    <div className="field" style={{ display: "flex", alignItems: "end" }}>
                      <button className="btn btn--secondary btn--sm" onClick={() => handleCreateTask(milestone.id)} disabled={busy}>
                        + Add task
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </ProtectedAppShell>
  );
}
