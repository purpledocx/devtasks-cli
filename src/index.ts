import { argv, exit } from "node:process";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import * as fs from "node:fs/promises";

import type { Task } from "./types.ts";

const rl = readline.createInterface({ input, output });

async function menu() {
  console.log("1. Add Task");
  console.log("2. List Tasks");
  console.log("3. Update Task");
  console.log("4. Delete Task");
  console.log("5. Exit");
}

async function loadTasks() {
  try {
    const data = await fs.readFile("./src/db.json", "utf-8");
    if (data.trim()) {
      let db: Task[] = JSON.parse(data);
      db = JSON.parse(data);
      return db;
    }
  } catch (err) {
    console.log(`Error: ${err}`);
  }
}

async function main() {
  console.log("============> DevTasks CLI <============");

  while (true) {
    process.stdout.write("\x1Bc");
    console.log("============> DevTasks CLI <============");
    menu();

    const answer = await rl.question("Choose: ");

    switch (answer) {
      case "1":
        let newTask: Task;
        let status: Task["status"];

        const title = await rl.question("Title: ");
        const description = await rl.question("Description: ");

        // Today
        const today = new Date().toISOString().split("T")[0] ?? "";
        const endate = await rl.question("Choose end date (YYYY-MM-DD): ");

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
          deadline: endate,
          status,
        };

        // FILE FILE FILE FILE
        db.push(newTask);
        await fs.writeFile(
          "./src/db.json",
          JSON.stringify(db, null, 2),
          "utf-8",
        );
        break;

      case "2":
        process.stdout.write("\x1Bc");
        console.log("============> All Tasks <============\n");
        const all_tasks = await loadTasks();
        if (all_tasks) {
          all_tasks.map((task) => {
            console.log(
              `Title: ${task.title} ID: ${task.id}\nDescription: ${task.description}\nCreated-at: ${task.created_at}, Deadline: ${task.deadline}\nStatus: ${task.status} \n`,
            );
          });
        } else {
          console.log("No tasks found.");
        }
        await rl.question("Press Enter to return...");
        break;
      case "3":
        process.stdout.write("\x1Bc");
        console.log("============> Update Task <============\n");
        const tasks = await loadTasks();
        await rl.question("Enter the ID of the task to update: ");
        await rl.question("Press Enter to return...");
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
  menu();
}

main();
