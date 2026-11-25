export interface Task {
  id: number;
  title: string;
  description: string;
  created_at: Date | string;
  deadline: Date | string;
  status: "not started" | "in progress" | "completed";
}
