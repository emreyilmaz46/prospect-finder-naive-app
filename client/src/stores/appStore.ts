import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import type { UserInput, Run, Prospect, ColdEmail, Toast } from "../types";

interface AppState {
  currentInput: Partial<UserInput> | null;
  runs: Run[];
  currentRun: Run | null;
  prospects: Prospect[];
  selectedProspects: string[];
  emails: ColdEmail[];
  toasts: Toast[];
  isLoading: boolean;
  searchProgress: number;
  currentJobId: string | null;

  setCurrentInput: (input: Partial<UserInput>) => void;
  addRun: (run: Run) => void;
  updateRun: (run: Run) => void;
  setCurrentRun: (run: Run | null) => void;
  setProspects: (prospects: Prospect[]) => void;
  addProspect: (prospect: Prospect) => void;
  updateProspect: (prospect: Prospect) => void;
  setSelectedProspects: (ids: string[]) => void;
  toggleProspectSelection: (id: string) => void;
  clearProspectSelection: () => void;
  setEmails: (emails: ColdEmail[]) => void;
  addEmail: (email: ColdEmail) => void;
  setIsLoading: (loading: boolean) => void;
  setSearchProgress: (progress: number) => void;
  setCurrentJobId: (jobId: string | null) => void;
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        currentInput: null,
        runs: [],
        currentRun: null,
        prospects: [],
        selectedProspects: [],
        emails: [],
        toasts: [],
        isLoading: false,
        searchProgress: 0,
        currentJobId: null,

        setCurrentInput: (input) => set({ currentInput: input }),
        addRun: (run) => set((state) => ({ runs: [run, ...state.runs] })),
        updateRun: (run) =>
          set((state) => ({
            runs: state.runs.map((r) => (r.id === run.id ? run : r)),
          })),
        setCurrentRun: (run) => set({ currentRun: run }),
        setProspects: (prospects) => set({ prospects }),
        addProspect: (prospect) =>
          set((state) => ({ prospects: [prospect, ...state.prospects] })),
        updateProspect: (prospect) =>
          set((state) => ({
            prospects: state.prospects.map((p) =>
              p.id === prospect.id ? prospect : p
            ),
          })),
        setSelectedProspects: (ids) => set({ selectedProspects: ids }),
        toggleProspectSelection: (id) =>
          set((state) => ({
            selectedProspects: state.selectedProspects.includes(id)
              ? state.selectedProspects.filter((i) => i !== id)
              : [...state.selectedProspects, id],
          })),
        clearProspectSelection: () => set({ selectedProspects: [] }),
        setEmails: (emails) => set({ emails }),
        addEmail: (email) =>
          set((state) => ({ emails: [email, ...state.emails] })),
        setIsLoading: (loading) => set({ isLoading: loading }),
        setSearchProgress: (progress) => set({ searchProgress: progress }),
        setCurrentJobId: (jobId) => set({ currentJobId: jobId }),
        addToast: (toast) =>
          set((state) => ({
            toasts: [
              ...state.toasts,
              { ...toast, id: Math.random().toString(36).slice(2, 11) },
            ],
          })),
        removeToast: (id) =>
          set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
          })),
        reset: () =>
          set({
            currentInput: null,
            currentRun: null,
            prospects: [],
            selectedProspects: [],
            emails: [],
            isLoading: false,
            searchProgress: 0,
            currentJobId: null,
          }),
      }),
      { name: "prospect-finder-storage" }
    )
  )
);