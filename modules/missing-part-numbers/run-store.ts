import { ModuleRunState } from "@/core/module-runner";
import { MissingPartNumbersResult } from "@/core/module-output";
import * as fs from "fs";
import * as path from "path";

export type MissingPartNumbersRunItem = {
  run: ModuleRunState;
  result?: MissingPartNumbersResult;
};

const missingPartNumbersRuns: MissingPartNumbersRunItem[] = [];

// File-based persistence
const DATA_DIR = path.join(process.cwd(), ".data");
const RUNS_FILE = path.join(DATA_DIR, "missing-part-runs.json");

/**
 * Ensure data directory exists
 */
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Load runs from disk
 */
function loadRuns() {
  ensureDataDir();
  try {
    if (fs.existsSync(RUNS_FILE)) {
      const data = fs.readFileSync(RUNS_FILE, "utf-8");
      const loaded = JSON.parse(data);
      missingPartNumbersRuns.length = 0;
      missingPartNumbersRuns.push(...loaded);
      console.log(`[RunStore] Loaded ${missingPartNumbersRuns.length} runs from disk`);
    }
  } catch (error) {
    console.error("[RunStore] Failed to load runs:", error);
  }
}

/**
 * Save runs to disk
 */
function saveRuns() {
  ensureDataDir();
  try {
    fs.writeFileSync(RUNS_FILE, JSON.stringify(missingPartNumbersRuns, null, 2));
  } catch (error) {
    console.error("[RunStore] Failed to save runs:", error);
  }
}

// Load on module import
loadRuns();

export function getMissingPartNumbersRuns(): MissingPartNumbersRunItem[] {
  return missingPartNumbersRuns;
}

export function addMissingPartNumbersRun(run: ModuleRunState): void {
  missingPartNumbersRuns.unshift({ run });
  saveRuns();
}

export function completeMissingPartNumbersRun(runId: string, result: MissingPartNumbersResult): void {
  const item = missingPartNumbersRuns.find((entry) => entry.run.runId === runId);
  if (!item) return;

  item.run.status = "Completed";
  item.run.completedAt = new Date().toISOString();
  item.result = result;
  saveRuns();
}

export function failMissingPartNumbersRun(runId: string, error: string): void {
  const item = missingPartNumbersRuns.find((entry) => entry.run.runId === runId);
  if (!item) return;

  item.run.status = "Failed";
  item.run.completedAt = new Date().toISOString();
  item.run.error = error;
  saveRuns();
}

export function getMissingPartNumbersMetrics() {
  const totalRuns = missingPartNumbersRuns.length;
  const completedRuns = missingPartNumbersRuns.filter((entry) => entry.run.status === "Completed");
  const failedRuns = missingPartNumbersRuns.filter((entry) => entry.run.status === "Failed");
  const pendingRuns = missingPartNumbersRuns.filter((entry) => entry.run.status !== "Completed" && entry.run.status !== "Failed");

  const processedCount = completedRuns.length + failedRuns.length;
  const durationValues = [...completedRuns, ...failedRuns]
    .map((entry) => {
      if (!entry.run.completedAt) return 0;
      const start = Date.parse(entry.run.startedAt);
      const end = Date.parse(entry.run.completedAt);
      return Number.isNaN(start) || Number.isNaN(end) ? 0 : Math.max(0, end - start);
    })
    .filter((duration) => duration > 0);

  const avgProcessingTime =
    durationValues.length > 0
      ? durationValues.reduce((sum, value) => sum + value, 0) / durationValues.length
      : 0;

  return {
    casesProcessed: processedCount,
    successCount: completedRuns.length,
    failureCount: failedRuns.length,
    avgProcessingTime: Math.round(avgProcessingTime),
    pendingCount: pendingRuns.length,
    totalRuns,
  };
}

