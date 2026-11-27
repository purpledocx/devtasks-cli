import { argv, exit } from "node:process";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import * as fs from "node:fs/promises";

import type { Task, ISOStrDate, TaskFuncs } from "./types.ts";
import { ask, show } from "./cli_ui.ts";

const rl = readline.createInterface({ input, output });

async function menu(): Promise<void> {
  show(
    [
      "1. Add Task",
      "2. List Tasks",
      "3. Update Task",
      "4. Delete Task",
      "5. Exit",
    ].join("\n"),
  );
}

async function addTask(): Promise<void> {
  let newTask: Task;
  let status: Task["status"];

  const title = await ask(rl, "Title: ");
  const description = await ask(rl, "Description: ");

  // Today
  const today = new Date().toISOString().split("T")[0] as ISOStrDate;
  let end_date: ISOStrDate;

  while (true) {
    const endate = await ask(rl, "Choose end date (YYYY-MM-DD): ");
    if (isValidDate(endate)) {
      end_date = endate;
      break;
    } else {
      show("Invalid format, use YYYY-MM-DD");
    }
  }

  // Status
  while (true) {
    const choice = await ask(
      rl,
      "Status: (1 - 'not started', 2 - 'in progress', 3 - 'completed'): ",
    );
    switch (choice) {
      case "1":
        status = "not started";
        break;
      case "2":
        status = "in progress";
        break;
      case "3":
        status = "completed";
        break;
      default:
        continue;
    }
    break;
  }

  let db: Task[] = [];
  try {
    const data = await fs.readFile("./src/db.json", "utf-8");
    if (data.trim()) {
      db = JSON.parse(data);
    }
  } catch (err) {
    show(`Error: ${err}`);
  }

  const id = db.length + 1;
  newTask = {
    id,
    title,
    description,
    created_at: today,
    deadline: end_date,
    status,
  };

  // FILE FILE FILE FILE
  db.push(newTask);
  await fs.writeFile("./src/db.json", JSON.stringify(db, null, 2), "utf-8");
  return;
}

async function loadTasks(): Promise<Task[]> {
  try {
    const data = await fs.readFile("./src/db.json", "utf-8");

    if (data.trim()) {
      return JSON.parse(data) as Task[];
    }

    return [];
  } catch (err) {
    show(`Error: ${err}`);
    return [];
  }
}

async function printTasks(): Promise<void> {
  let tasks = await loadTasks();
  if (tasks?.length === 0) {
    show("No tasks found.");
  }
  tasks?.forEach((task) => {
    show(formatTask(task));
    show("--------------------------------------------------\n");
  });
}

async function selectTask(id: number): Promise<void> {
  const all_tasks = await loadTasks();
  const selected_task = all_tasks?.find((task) => task.id === id);
  if (selected_task) {
    process.stdout.write("\x1Bc");
    show(
      `========================> ${selected_task.title} <========================\n`,
    );
    show(
      `Title: ${selected_task.title} ID: ${selected_task.id}\nDescription: ${selected_task.description}\nCreated-at: ${selected_task.created_at}, Deadline: ${selected_task.deadline}\nStatus: ${selected_task.status} \n`,
    );
  } else {
    show("No selected task found.");
  }
}

async function saveTask(tasks: Task[]): Promise<void> {
  await fs.writeFile("./src/db.json", JSON.stringify(tasks, null, 2), "utf-8");
}

async function updateMenu(id: number): Promise<void> {
  const all_tasks = await loadTasks();
  const ur_task = all_tasks?.find((task) => task.id === id);

  if (!all_tasks || !ur_task) return;

  while (true) {
    await selectTask(id);
    show(
      [
        "1. Title",
        "2. Description",
        "3. Deadline",
        "4. Status",
        "5. Exit",
      ].join("\n"),
    );

    const answer = await ask(
      rl,
      "Choose what you want to update in this task: ",
    );

    switch (answer) {
      case "1":
        show(`Current title: ${ur_task?.title}`);
        const newTitle = await ask(rl, "Enter new title: ");

        ur_task.title = newTitle;
        await saveTask(all_tasks);
        show(`Title of task ID: ${ur_task.id} successfully updated`);
        await selectTask(id);
        await ask(rl, "Press Enter to return..");
        break;

      case "2":
        show(`Current Description: ${ur_task?.description}`);
        const newDesc = await ask(rl, "Enter new Description: ");

        ur_task.description = newDesc;
        await saveTask(all_tasks);
        show(`Description of task ID: ${ur_task.id} successfully updated`);
        await selectTask(id);
        await ask(rl, "Press Enter to return..");
        break;

      case "3":
        show(`Current Deadline: ${ur_task?.deadline}`);

        while (true) {
          const input = await ask(rl, "Enter new Deadline (YYYY-MM-DD): ");
          if (isValidDate(input)) {
            ur_task.deadline = input;
            await saveTask(all_tasks);
            await selectTask(id);
            show(`Deadline of task ID: ${ur_task.id} successfully updated`);
            await ask(rl, "Press Enter to return..");

            break;
          } else {
            show("Invalid format, use YYYY-MM-DD");
          }
        }
        break;
      case "4":
        show(`Current Status: ${ur_task.status}`);

        const answer = await ask(
          rl,
          "\nChoose the new status:\n\n1 - 'not started'\n2 - 'in progress'\n3 - 'completed'\n\nYour choice: ",
        );
        switch (answer) {
          case "1":
            ur_task.status = "completed";
            break;
          case "2":
            ur_task.status = "in progress";
            break;
          case "3":
            ur_task.status = "not started";
            break;
        }
        await saveTask(all_tasks);
        show(`Status of task ID: ${ur_task.id} successfully updated`);
        await selectTask(id);
        await ask(rl, "Press Enter to return..");
        break;
      case "5":
        return;
    }
  }
}

async function deleteTask(id: number): Promise<void> {
  const all_tasks = await loadTasks();
  if (!all_tasks) return;

  const updated_tasks = all_tasks.filter((task) => task.id !== id);
  await saveTask(updated_tasks);
}

function isValidDate(dateString: string): dateString is ISOStrDate {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return false;

  const date = new Date(dateString);
  try {
    return new Date(dateString).toISOString().startsWith(dateString);
  } catch (error) {
    return false;
  }
}

function formatTask(task: Task): string {
  return [
    `Title: ${task.title}`,
    `ID: ${task.id}`,
    `Description: ${task.description}`,
    `Created-at: ${task.created_at}`,
    `Deadline: ${task.deadline}`,
    `Status: ${task.status}`,
  ].join("\n");
}

const taskFuncs: TaskFuncs = {
  addTask,
  printTasks,
  updateMenu,
  selectTask,
  deleteTask,
};

/// MAIN MAIN MAIN MAIN MAIN
async function main() {
  while (true) {
    process.stdout.write("\x1Bc");
    show("========================> DevTasks CLI <========================");
    await menu();

    const answer = await ask(rl, "Choose: ");

    switch (answer) {
      case "1":
        await taskFuncs.addTask();
        break;
      case "2":
        process.stdout.write("\x1Bc");
        show("========================> All Tasks <========================\n");
        await taskFuncs.printTasks();
        await ask(rl, "Press Enter to return...");
        break;
      case "3":
        process.stdout.write("\x1Bc");
        show(
          "========================> Update Task <========================\n",
        );
        await taskFuncs.printTasks();
        const taskId = Number(
          await ask(rl, "Enter the ID of the task to update: "),
        );
        await taskFuncs.selectTask(taskId);
        await taskFuncs.updateMenu(taskId);
        break;
      case "4":
        process.stdout.write("\x1Bc");
        show(
          "========================> Delete Task <========================\n",
        );
        await taskFuncs.printTasks();
        const delId = Number(
          await ask(rl, "Enter the ID of the task to delete: "),
        );
        await taskFuncs.deleteTask(delId);
        show(`Task with ID ${delId} has been deleted.`);
        await ask(rl, "Press Enter to return...");
        break;
      case "5":
        show("Exiting...");
        exit();
    }

    try {
    } catch (err) {
      show(err instanceof Error ? err.message : String(err));
    }
  }
}

await main();
