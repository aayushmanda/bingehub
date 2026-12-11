import axios from "axios";
import inquirer from "inquirer";
import { createSpinner } from "nanospinner";
import config from "../config.js";

const tmdb = axios.create({
  baseURL: "https://api.tmdb.org/3",
  timeout: 15000,
  ...config,
});

// Year from a TMDB date string; TMDB leaves the date empty for some titles.
export const year = (date) => (date ? date.slice(0, 4) : "????");

// Turn an axios error into a message that says what actually went wrong.
export function describe(error) {
  if (error.response) {
    const { status } = error.response;
    if (status === 401) return "TMDB rejected the API token (401)";
    if (status === 404) return "TMDB has no such title (404)";
    if (status === 429) return "TMDB rate limit hit, try again shortly (429)";
    return `TMDB returned HTTP ${status}`;
  }
  if (error.code === "ECONNABORTED") return "TMDB request timed out";
  if (error.request) return "could not reach TMDB, check your connection";
  return error.message;
}

// Fetch from TMDB, turn the results into menu choices and let the user pick one.
// Returns the chosen value, or null when there was nothing to choose from.
async function pick({ path, params, what, noun, toItems, toChoice }) {
  const spinner = createSpinner(`fetching ${what}...`).start();
  let items;
  try {
    const res = await tmdb.get(path, { params });
    items = toItems(res.data) ?? [];
  } catch (error) {
    spinner.error({ text: `failed to fetch ${what}` });
    throw new Error(describe(error));
  }

  if (items.length === 0) {
    spinner.warn({ text: `no ${what} found` });
    return null;
  }
  spinner.success({ text: `${what} fetched` });

  const { value } = await inquirer.prompt([
    {
      type: "list",
      name: "value",
      message: `choose ${noun}:`,
      choices: items.map(toChoice),
      pageSize: 15,
    },
  ]);
  return value;
}

const search = { include_adult: false, language: "en-US", page: 1 };

// axios encodes `params`, so titles with &, # or ? search correctly.
export const getMovie = (query) =>
  pick({
    path: "/search/movie",
    params: { ...search, query },
    what: "movies",
    noun: "a movie",
    toItems: (data) => data.results,
    toChoice: (m) => ({
      name: `${m.title || m.original_title} | ${year(m.release_date)}`,
      value: m.id,
    }),
  });

export const getSeries = (query) =>
  pick({
    path: "/search/tv",
    params: { ...search, query },
    what: "series",
    noun: "a series",
    toItems: (data) => data.results,
    toChoice: (s) => ({
      name: `${s.name || s.original_name} | ${year(s.first_air_date)}`,
      value: s.id,
    }),
  });

export const getSeason = (id) =>
  pick({
    path: `/tv/${id}`,
    what: "seasons",
    noun: "a season",
    // Season 0 is "Specials" on TMDB; skip it.
    toItems: (data) => data.seasons?.filter((s) => s.season_number !== 0),
    toChoice: (s) => ({
      name: `Season - ${s.season_number} | ${s.name}`,
      value: s.season_number,
    }),
  });

export const getEpisode = (id, season) =>
  pick({
    path: `/tv/${id}/season/${season}`,
    what: "episodes",
    noun: "an episode",
    toItems: (data) => data.episodes,
    toChoice: (e) => ({
      name: `Episode - ${e.episode_number} | ${e.name}`,
      value: e.episode_number,
    }),
  });
