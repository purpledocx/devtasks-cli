export interface Task {
  id: number;
  title: string;
  description: string;
  created_at: ISODate;
  deadline: ISODate;
  status: "not started" | "in progress" | "completed";
}

type Year = `${number}${number}${number}${number}`;
type Month = `${number}${number}`;
type Day = `${number}${number}`;

export type ISODate = `${Year}-${Month}-${Day}`;
