import { argv, exit } from "node:process";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import * as fs from "node:fs/promises";

import type { Task, ISOStrDate } from "./types.ts";

const rl = readline.createInterface({ input, output });

async function menu() {
  console.log("1. Add Task");
  console.log("2. List Tasks");
  console.log("3. Update Task");
  console.log("4. Delete Task");
  console.log("5. Exit");
}

async function addTask() {
  let newTask: Task;
  let status: Task["status"];

  const title = await rl.question("Title: ");
  const description = await rl.question("Description: ");

  // Today
  const today = new Date().toISOString().split("T")[0] as ISOStrDate;
  let end_date: ISOStrDate;

  while (true) {
    const endate = await rl.question("Choose end date (YYYY-MM-DD): ");
    if (isValidDate(endate)) {
      end_date = endate;
      break;
    } else {
      console.log("Invalid format, use YYYY-MM-DD");
    }
  }

  // Status
  while (true) {
    const choice = await rl.question(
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
    console.log(`Error: ${err}`);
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

async function loadTasks() {
  try {
    const data = await fs.readFile("./src/db.json", "utf-8");
    if (data.trim()) {
      let db: Task[] = JSON.parse(data);
      db = JSON.parse(data) as Task[];
      return db;
    }
  } catch (err) {
    console.log(`Error: ${err}`);
  }
}

async function printTasks() {
  let tasks = await loadTasks();
  if (tasks?.length === 0) {
    console.log("No tasks found.");
  }
  tasks?.forEach((task) => {
    console.log(
      `Title: ${task.title} ID: ${task.id}\nDescription: ${task.description}\nCreated-at: ${task.created_at}, Deadline: ${task.deadline}\nStatus: ${task.status} \n`,
    );
  });
}

async function selectTask(id: number) {
  const all_tasks = await loadTasks();
  const selected_task = all_tasks?.find((task) => task.id === id);
  if (selected_task) {
    process.stdout.write("\x1Bc");
    console.log(`============> ${selected_task.title} <============\n`);
    console.log(
      `Title: ${selected_task.title} ID: ${selected_task.id}\nDescription: ${selected_task.description}\nCreated-at: ${selected_task.created_at}, Deadline: ${selected_task.deadline}\nStatus: ${selected_task.status} \n`,
    );
  } else {
    console.log("No selected task found.");
  }
}

async function saveTask(tasks: Task[]) {
  await fs.writeFile("./src/db.json", JSON.stringify(tasks, null, 2), "utf-8");
}

async function updateMenu(id: number) {
  const all_tasks = await loadTasks();
  const ur_task = all_tasks?.find((task) => task.id === id);

  if (!all_tasks || !ur_task) return;

  while (true) {
    await selectTask(id);
    console.log("1. Title");
    console.log("2. Description");
    console.log("3. Deadline");
    console.log("4. Status");
    console.log("5. Exit.");

    const answer = await rl.question(
      "Choose what you want to update in this task: ",
    );

    switch (answer) {
      case "1":
        console.log(`Current title: ${ur_task?.title}`);
        const newTitle = await rl.question("Enter new title: ");
        if (ur_task) {
          ur_task.title = newTitle;
          saveTask(all_tasks);
          console.log(`Title of task ID: ${ur_task.id} successfully updated`);
          await selectTask(id);
          await rl.question("Press Enter to return..");
          break;
        }
      case "2":
        console.log(`Current Description: ${ur_task?.description}`);
        const newDesc = await rl.question("Enter new Description: ");
        if (ur_task) {
          ur_task.description = newDesc;
          saveTask(all_tasks);
          console.log(
            `Description of task ID: ${ur_task.id} successfully updated`,
          );
          await selectTask(id);
          await rl.question("Press Enter to return..");
          break;
        }
      case "3":
        console.log(`Current Deadline: ${ur_task?.deadline}`);
        if (ur_task) {
          let deadline: ISOStrDate;

          while (true) {
            const input = await rl.question(
              "Enter new Deadline (YYYY-MM-DD): ",
            );
            if (isValidDate(input)) {
              ur_task.deadline = input;
              await saveTask(all_tasks);
              await selectTask(id);
              console.log(
                `Deadline of task ID: ${ur_task.id} successfully updated`,
              );
              await rl.question("Press Enter to return..");

              break;
            } else {
              console.log("Invalid format, use YYYY-MM-DD");
            }
          }
        }
        break;
      case "4":
        console.log(`Current Status: ${ur_task?.status}`);
        if (ur_task) {
          const answer = await rl.question(
            "Choose the new status:\n 1 - 'completed'\n2 - 'in progress'\n 3 - 'not started'\n",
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
          console.log(`Status of task ID: ${ur_task.id} successfully updated`);
          await selectTask(id);
          await rl.question("Press Enter to return..");
          break;
        }
        break;
      case "5":
        return;
    }
  }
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

/// MAIN MAIN MAIN MAIN MAIN
async function main() {
  console.log("============> DevTasks CLI <============");

  while (true) {
    process.stdout.write("\x1Bc");
    console.log("============> DevTasks CLI <============");
    menu();

    const answer = await rl.question("Choose: ");

    switch (answer) {
      case "1":
        await addTask();

      case "2":
        process.stdout.write("\x1Bc");
        console.log("============> All Tasks <============\n");
        await printTasks();
        await rl.question("Press Enter to return...");
        break;
      case "3":
        process.stdout.write("\x1Bc");
        console.log("============> Update Task <============\n");
        await printTasks();
        const taskId = Number(
          await rl.question("Enter the ID of the task to update: "),
        );
        await selectTask(taskId);
        await updateMenu(taskId);
        break;
      case "4":
        process.stdout.write("\x1Bc");
        console.log("============> Delete Task <============\n");
        await rl.question("Press Enter to return...");
        break;
      case "5":
        console.log("Exiting...");
        exit();
    }

    try {
    } catch (err) {
      console.log(err);
    }
  }
}

main();
