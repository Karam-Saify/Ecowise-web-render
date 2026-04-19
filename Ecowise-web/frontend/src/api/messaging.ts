import { API_URL, apiFetch } from "./client";

type ApiError = { message?: string; error?: string };

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Request failed with status ${res.status}`;
    try {
      const body = (await res.json()) as ApiError;
      if (body.error) msg = body.error;
      else if (body.message) msg = body.message;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export type Conversation = {
  id: number;
  project_id: number;
  conversation_type: string;
  title: string;
  status_id: number;
  created_by: number;
  created_on: string;
  updated_on: string;
};

export type Message = {
  id: number;
  conversation_id: number;
  sender_user_id: number;
  body: string;
  message_type: string;
  attachment_url: string;
  status_id: number;
  created_on: string;
  updated_on: string;
};

export async function getConversationsByProject(projectId: number, signal?: AbortSignal): Promise<Conversation[]> {
  const res = await apiFetch(`${API_URL}/api/v1/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: projectId }),
    signal,
  });
  const data = await handleResponse<{ conversations: Conversation[] }>(res);
  return data.conversations;
}

export async function getMessages(conversationId: number, signal?: AbortSignal): Promise<Message[]> {
  const res = await apiFetch(`${API_URL}/api/v1/conversations/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversation_id: conversationId }),
    signal,
  });
  const data = await handleResponse<{ messages: Message[] }>(res);
  return data.messages;
}

export async function sendMessage(conversationId: number, body: string, messageType = "text"): Promise<number> {
  const res = await apiFetch(`${API_URL}/api/v1/conversations/messages/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversation_id: conversationId, body, message_type: messageType }),
  });
  const data = await handleResponse<{ message_id: number }>(res);
  return data.message_id;
}

export async function createConversation(projectId: number, title: string, conversationType = "general"): Promise<number> {
  const res = await apiFetch(`${API_URL}/api/v1/conversations/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: projectId, title, conversation_type: conversationType }),
  });
  const data = await handleResponse<{ conversation_id: number }>(res);
  return data.conversation_id;
}
