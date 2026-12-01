import type { Job } from "./types";
export const PROJECTS: string[] = [];
export const MODELS = ["Automatic", "Fast", "Balanced", "Deep reasoning"];
export const STEPS = ["Analyzing project", "Reading source files", "Planning changes", "Editing code", "Running tests"];
export const LOG = ["analyzing project...", "reading src/...", "planning changes...", "modifying component...", "running tests..."];
export const INITIAL_JOBS: Job[] = [];
export const DIFF: { t: "f" | "a" | "d"; s: string }[] = [];
export { AGENTS } from "./agents";
