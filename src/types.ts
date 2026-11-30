export const STATUSES = ["not_started", "in_progress", "completed"] as const;
export type TaskStatus = (typeof STATUSES)[number];
export const StatusString: Record<TaskStatus, string> = {
  not_started: "not started",
  in_progress: "in progress",
  completed: "completed",
};

export interface Task {
  id: number;
  title: string;
  description: string;
  created_at: ISOStrDate;
  deadline: ISOStrDate;
  status: TaskStatus;
}

export interface TaskFuncs {
  addTask: () => Promise<void>;
  printTasks: () => Promise<void>;
  updateMenu: (id: number) => Promise<void>;
  selectTask: (id: number) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
}

type Year = `${number}${number}${number}${number}`;
type Month = `${number}${number}`;
type Day = `${number}${number}`;
export type ISOStrDate = `${Year}-${Month}-${Day}`;
