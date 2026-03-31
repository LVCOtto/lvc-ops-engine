import { MissingPartNumbersIntake } from "@/core/intake-schema";
import { buildMissingPartNumbersIntakeFromForm } from "@/modules/missing-part-numbers/normalise-intake";
import { MissingPartNumbersFormInput } from "@/core/intake-form";
import * as fs from "fs";
import * as path from "path";

const manualMissingPartNumbersCases: MissingPartNumbersIntake[] = [];

// File-based persistence
const DATA_DIR = path.join(process.cwd(), ".data");
const CASES_FILE = path.join(DATA_DIR, "missing-part-cases.json");

/**
 * Ensure data directory exists
 */
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Load cases from disk
 */
function loadCases() {
  ensureDataDir();
  try {
    if (fs.existsSync(CASES_FILE)) {
      const data = fs.readFileSync(CASES_FILE, "utf-8");
      const loaded = JSON.parse(data);
      manualMissingPartNumbersCases.length = 0;
      manualMissingPartNumbersCases.push(...loaded);
      console.log(`[CaseStore] Loaded ${manualMissingPartNumbersCases.length} cases from disk`);
    }
  } catch (error) {
    console.error("[CaseStore] Failed to load cases:", error);
  }
}

/**
 * Save cases to disk
 */
function saveCases() {
  ensureDataDir();
  try {
    fs.writeFileSync(CASES_FILE, JSON.stringify(manualMissingPartNumbersCases, null, 2));
  } catch (error) {
    console.error("[CaseStore] Failed to save cases:", error);
  }
}

// Load on module import
loadCases();

export function getManualMissingPartNumbersCases(): MissingPartNumbersIntake[] {
  return manualMissingPartNumbersCases;
}

export function createManualMissingPartNumbersCase(
  form: MissingPartNumbersFormInput
): MissingPartNumbersIntake {
  const caseId = `CASE-MPN-${Date.now()}`;
  const intake = buildMissingPartNumbersIntakeFromForm(form, caseId);
  manualMissingPartNumbersCases.unshift(intake);
  saveCases();
  return intake;
}
