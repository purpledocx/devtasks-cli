export interface Task {
  id: number;
  title: string;
  description: string;
  created_at: ISOStrDate;
  deadline: ISOStrDate;
  status: "not started" | "in progress" | "completed";
}

type Year = `${number}${number}${number}${number}`;
type Month = `${number}${number}`;
type Day = `${number}${number}`;

export type ISOStrDate = `${Year}-${Month}-${Day}`;

export interface TaskFuncs {
  addTask: () => Promise<void>;
  printTasks: () => Promise<void>;
  updateMenu: (id: number) => Promise<void>;
  selectTask: (id: number) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
}
