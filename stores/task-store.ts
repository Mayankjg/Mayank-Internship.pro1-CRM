import { create } from "zustand";
import type { UITask } from "@/types/task";

type CreateLocalTaskPayload = Partial<Omit<UITask, "id" | "created_at" | "updated_at">> &
  Pick<UITask, "title">;

interface TaskState {
  tasks: UITask[];
  sections: string[];
  createTask: (payload: CreateLocalTaskPayload) => void;
  updateTask: (id: string, payload: Partial<UITask>) => void;
  deleteTask: (id: string) => void;
  reorderTasks: (tasks: UITask[]) => void;
  addSection: (name: string, index?: number) => void;
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [],
  sections: ["pending", "completed"],

  createTask: (payload) =>
    set((state) => {
      const now = new Date().toISOString();
      const newTask: UITask = {
        id: `task-${Date.now()}`,
        title: payload.title,
        organization_id: payload.organization_id ?? "",
        lead_id: payload.lead_id ?? "",
        lead_title: payload.lead_title ?? "",
        contact_id: payload.contact_id ?? null,
        contact_name: payload.contact_name ?? null,
        description: payload.description ?? null,
        due_at: payload.due_at ?? null,
        priority: payload.priority ?? "medium",
        status: payload.status ?? "pending",
        assigned_to: payload.assigned_to ?? null,
        assigned_to_name: payload.assigned_to_name ?? null,
        created_by: payload.created_by ?? "",
        created_by_name: payload.created_by_name ?? "",
        completed_at: payload.completed_at ?? null,
        created_at: now,
        updated_at: now,
      };
      return { tasks: [newTask, ...state.tasks] };
    }),

  updateTask: (id, payload) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id
          ? { ...task, ...payload, updated_at: new Date().toISOString() }
          : task
      ),
    })),

  deleteTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
    })),

  reorderTasks: (tasks) => set({ tasks }),

  addSection: (name, index) =>
    set((state) => {
      if (state.sections.includes(name)) return state;
      if (index === undefined) {
        return { sections: [...state.sections, name] };
      }
      const newSections = [...state.sections];
      newSections.splice(index, 0, name);
      return { sections: newSections };
    }),
}));
