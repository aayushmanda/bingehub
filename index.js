#!/usr/bin/env node

import inquirer from "inquirer";
import { parseArgs } from "util";
import { exit } from "process";
import { getEpisode, getMovie, getSeason, getSeries } from "./src/api.js";
import { openUrl } from "./src/utils.js";

const EMBED = "https://vsembed.ru/embed";

const HELP = `usage: bingehub [--browser <name>]

  -b, --browser <name>  open streams in this browser instead of the default
                        (macOS: an app name, e.g. "Firefox"; Linux/Windows: a
                        command, e.g. firefox). Also read from BINGEHUB_BROWSER.
  -h, --help            show this help`;

function options() {
  const { values } = parseArgs({
    options: {
      browser: { type: "string", short: "b" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log(HELP);
    exit(0);
  }
  return { browser: values.browser || process.env.BINGEHUB_BROWSER || undefined };
}

async function ask(message) {
  const { answer } = await inquirer.prompt([
    {
      type: "input",
      name: "answer",
      message,
      validate: (s) => s.trim() !== "" || "please type a name",
    },
  ]);
  return answer.trim();
}

// Returns the stream URL, or null if the search found nothing.
async function chooseMovie() {
  const id = await getMovie(await ask("enter movie name:"));
  return id && `${EMBED}/movie/${id}`;
}

async function chooseEpisode() {
  const id = await getSeries(await ask("enter series name:"));
  if (!id) return null;
  const season = await getSeason(id);
  if (!season) return null;
  const episode = await getEpisode(id, season);
  return episode && `${EMBED}/tv/${id}/${season}/${episode}`;
}

async function main() {
  const { browser } = options();

  for (;;) {
    const { choice } = await inquirer.prompt([
      {
        type: "list",
        name: "choice",
        message: "what do you want to watch?",
        choices: ["movie", "series", "exit"],
      },
    ]);
    if (choice === "exit") return;

    const url = choice === "movie" ? await chooseMovie() : await chooseEpisode();
    if (!url) continue; // nothing found: back to the menu

    await openUrl(url, browser);
    console.log(`opened ${url}${browser ? ` in ${browser}` : ""}`);
    return;
  }
}

try {
  await main();
} catch (error) {
  // Ctrl+C inside a prompt: leave quietly.
  if (error.name === "ExitPromptError") exit(130);
  console.error("error:", error.message);
  exit(1);
}
