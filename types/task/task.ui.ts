export interface UITask {
  id: string;
  title: string;
  description: string;
  taskType: string;
  relatedToId: string;
  relatedToName: string;
  relatedToType: string;
  priority: string;
  dueDate: string;
  remindMe: string;
  assignedToId: string;
  assignedToName: string;
  status: string;
  isCompleted: boolean;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}
