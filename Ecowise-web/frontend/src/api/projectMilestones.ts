import { API_URL, apiFetch } from "./client";

type ApiError = { message?: string; error?: string };

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Request failed with status ${res.status}`;
    try {
      const body = (await res.json()) as ApiError;
      if (body.error) msg = body.error;
      else if (body.message) msg = body.message;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export type ProjectMilestoneTask = {
  id: number;
  project_milestone_id: number;
  title: string;
  description: string;
  assignee_user_id?: number | null;
  due_on?: string | null;
  workflow_status: string;
  sort_order: number;
  status_id: number;
  created_on: string;
  updated_on: string;
};

export type ProjectMilestone = {
  id: number;
  project_id: number;
  title: string;
  description: string;
  due_on?: string | null;
  workflow_status: string;
  sort_order: number;
  status_id: number;
  created_on: string;
  updated_on: string;
  tasks: ProjectMilestoneTask[];
  progress_percent: number;
};

export async function getProjectMilestones(projectId: number, signal?: AbortSignal): Promise<ProjectMilestone[]> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/milestones/by_project`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: projectId }),
    signal
  });
  const data = await handleResponse<{ milestones: ProjectMilestone[] }>(res);
  return data.milestones ?? [];
}

export async function createProjectMilestone(input: {
  project_id: number;
  title: string;
  description?: string;
  due_on?: string;
  workflow_status?: string;
  sort_order?: number;
}): Promise<number> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/milestones`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input)
  });
  const data = await handleResponse<{ id: number }>(res);
  return data.id;
}

export async function updateProjectMilestone(input: {
  project_milestone_id: number;
  title: string;
  description?: string;
  due_on?: string;
  workflow_status: string;
  sort_order?: number;
}): Promise<void> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/milestones/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input)
  });
  await handleResponse<{ updated: boolean }>(res);
}

export async function deleteProjectMilestone(projectMilestoneId: number): Promise<void> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/milestones/delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_milestone_id: projectMilestoneId })
  });
  await handleResponse<{ deleted: boolean }>(res);
}

export async function createProjectMilestoneTask(input: {
  project_milestone_id: number;
  title: string;
  description?: string;
  assignee_user_id?: number;
  due_on?: string;
  workflow_status?: string;
  sort_order?: number;
}): Promise<number> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/milestone_tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input)
  });
  const data = await handleResponse<{ id: number }>(res);
  return data.id;
}

export async function updateProjectMilestoneTask(input: {
  project_milestone_task_id: number;
  title: string;
  description?: string;
  assignee_user_id?: number;
  due_on?: string;
  workflow_status: string;
  sort_order?: number;
}): Promise<void> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/milestone_tasks/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input)
  });
  await handleResponse<{ updated: boolean }>(res);
}

export async function deleteProjectMilestoneTask(projectMilestoneTaskId: number): Promise<void> {
  const res = await apiFetch(`${API_URL}/api/v1/projects/milestone_tasks/delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_milestone_task_id: projectMilestoneTaskId })
  });
  await handleResponse<{ deleted: boolean }>(res);
}
