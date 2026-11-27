import type { Interface } from "readline/promises";

const INPUT_SHIFT = 11; // How many spaces to shift the input prompt to right

export function center(text: string): string {
  const width = process.stdout.columns || 80;
  const padding = Math.max(0, Math.floor((width - text.length) / 2));
  return " ".repeat(padding) + text;
}

export function centerBlock(text: string): string {
  const lines = text.split("\n");
  const longest = Math.max(...lines.map((l) => l.length));
  const width = process.stdout.columns || 80;
  const padding = " ".repeat(Math.max(0, Math.floor((width - longest) / 2)));
  return lines.map((l) => padding + l).join("\n");
}

export function show(text: string = ""): void {
  console.log(centerBlock(text));
}

export function ask(rl: Interface, prompt: string): Promise<string> {
  const shifted = centerBlock(prompt)
    .split("\n")
    .map((line) => line.slice(INPUT_SHIFT))
    .join("\n");

  return rl.question(shifted);
}
