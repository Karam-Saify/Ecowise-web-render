import { create } from "zustand";

/* ─── Command Bar ────────────────────────────────────────────────────────── */
interface CmdBarState {
  open: boolean;
  query: string;
  openCmdBar: () => void;
  closeCmdBar: () => void;
  setQuery: (q: string) => void;
}

export const useCmdBarStore = create<CmdBarState>((set) => ({
  open: false,
  query: "",
  openCmdBar: () => set({ open: true, query: "" }),
  closeCmdBar: () => set({ open: false, query: "" }),
  setQuery: (q) => set({ query: q })
}));

/* ─── Context Panel ─────────────────────────────────────────────────────── */
interface ContextPanelState {
  open: boolean;
  title: string;
  content: React.ReactNode | null;
  openPanel: (title: string, content: React.ReactNode) => void;
  closePanel: () => void;
}

import type React from "react";

export const useContextPanelStore = create<ContextPanelState>((set) => ({
  open: false,
  title: "",
  content: null,
  openPanel: (title, content) => set({ open: true, title, content }),
  closePanel: () => set({ open: false })
}));

/* ─── Issue Filters ─────────────────────────────────────────────────────── */
interface IssueFilterState {
  search: string;
  urgency: string;
  status: string;
  setSearch: (s: string) => void;
  setUrgency: (u: string) => void;
  setStatus: (s: string) => void;
  reset: () => void;
}

export const useIssueFilterStore = create<IssueFilterState>((set) => ({
  search: "",
  urgency: "",
  status: "",
  setSearch: (search) => set({ search }),
  setUrgency: (urgency) => set({ urgency }),
  setStatus: (status) => set({ status }),
  reset: () => set({ search: "", urgency: "", status: "" })
}));
