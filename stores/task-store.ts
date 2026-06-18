import { create } from "zustand";
import type { UITask } from "@/types/task";

type CreateLocalTaskPayload = Partial<Omit<UITask, "id" | "createdAt" | "updatedAt">> &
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

const SEED_TASKS: UITask[] = [
  {
    id: "task-1",
    title: "hghyyg",
    description: "I have resolved the sorting issue for you",
    taskType: "To Do",
    relatedToId: "lead-1",
    relatedToName: "Trisha Doligosa",
    relatedToType: "lead",
    priority: "High",
    dueDate: "2026-04-09T12:00:00.000Z",
    remindMe: "No reminder",
    assignedToId: "member-1",
    assignedToName: "Shubham prajapati",
    status: "Completed",
    isCompleted: true,
    createdById: "member-1",
    createdByName: "Shubham prajapati",
    createdAt: "2026-04-01T09:00:00.000Z",
    updatedAt: "2026-04-09T12:00:00.000Z",
  },
  {
    id: "task-2",
    title: "call to pratik",
    description: "",
    taskType: "Call",
    relatedToId: "lead-2",
    relatedToName: "Pratik chauhan",
    relatedToType: "lead",
    priority: "Normal",
    dueDate: "2026-04-14T12:00:00.000Z",
    remindMe: "No reminder",
    assignedToId: "member-2",
    assignedToName: "Jigar Doriwala",
    status: "Not Started",
    isCompleted: false,
    createdById: "member-1",
    createdByName: "Shubham prajapati",
    createdAt: "2026-04-02T10:00:00.000Z",
    updatedAt: "2026-04-02T10:00:00.000Z",
  },
  {
    id: "task-3",
    title: "caad",
    description: "",
    taskType: "To Do",
    relatedToId: "lead-3",
    relatedToName: "Chandra Kala",
    relatedToType: "lead",
    priority: "Normal",
    dueDate: "2026-04-15T12:00:00.000Z",
    remindMe: "No reminder",
    assignedToId: "member-2",
    assignedToName: "Jigar Doriwala",
    status: "Not Started",
    isCompleted: false,
    createdById: "member-1",
    createdByName: "Shubham prajapati",
    createdAt: "2026-04-03T11:00:00.000Z",
    updatedAt: "2026-04-03T11:00:00.000Z",
  },
  {
    id: "task-4",
    title: "afewr",
    description: "",
    taskType: "To Do",
    relatedToId: "lead-3",
    relatedToName: "Chandra Kala",
    relatedToType: "lead",
    priority: "Normal",
    dueDate: "2026-04-17T12:00:00.000Z",
    remindMe: "No reminder",
    assignedToId: "member-2",
    assignedToName: "Jigar Doriwala",
    status: "Not Started",
    isCompleted: false,
    createdById: "member-1",
    createdByName: "Shubham prajapati",
    createdAt: "2026-04-04T12:00:00.000Z",
    updatedAt: "2026-04-04T12:00:00.000Z",
  },
  {
    id: "task-5",
    title: "Provide Demo",
    description: "",
    taskType: "Meeting",
    relatedToId: "lead-4",
    relatedToName: "Inderjeet singh",
    relatedToType: "lead",
    priority: "Normal",
    dueDate: "2026-05-09T12:00:00.000Z",
    remindMe: "No reminder",
    assignedToId: "member-2",
    assignedToName: "Jigar Doriwala",
    status: "Completed",
    isCompleted: true,
    createdById: "member-1",
    createdByName: "Shubham prajapati",
    createdAt: "2026-04-05T13:00:00.000Z",
    updatedAt: "2026-05-09T12:00:00.000Z",
  },
  {
    id: "task-6",
    title: "client onboarding",
    description: "",
    taskType: "To Do",
    relatedToId: "lead-5",
    relatedToName: "Ammar Dar",
    relatedToType: "lead",
    priority: "Normal",
    dueDate: "2026-05-11T12:00:00.000Z",
    remindMe: "No reminder",
    assignedToId: "member-3",
    assignedToName: "Kevin Parekh",
    status: "Not Started",
    isCompleted: false,
    createdById: "member-1",
    createdByName: "Shubham prajapati",
    createdAt: "2026-04-06T14:00:00.000Z",
    updatedAt: "2026-04-06T14:00:00.000Z",
  },
];

export const useTaskStore = create<TaskState>((set) => ({
  tasks: SEED_TASKS,
  sections: ["Not Started", "In Progress", "Completed"],

  createTask: (payload) =>
    set((state) => {
      const newTask: UITask = {
        id: `task-${Date.now()}`,
        title: payload.title,
        description: payload.description ?? "",
        taskType: payload.taskType ?? "To Do",
        relatedToId: payload.relatedToId ?? "",
        relatedToName: payload.relatedToName ?? "",
        relatedToType: payload.relatedToType ?? "lead",
        priority: payload.priority ?? "Normal",
        dueDate: payload.dueDate ?? "",
        remindMe: payload.remindMe ?? "No reminder",
        assignedToId: payload.assignedToId ?? "",
        assignedToName: payload.assignedToName ?? "Unassigned",
        status: payload.status ?? "Not Started",
        isCompleted: payload.isCompleted ?? false,
        createdById: payload.createdById || "myself",
        createdByName: payload.createdByName || "Myself",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return { tasks: [newTask, ...state.tasks] };
    }),

  updateTask: (id, payload) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id
          ? { ...task, ...payload, updatedAt: new Date().toISOString() }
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
