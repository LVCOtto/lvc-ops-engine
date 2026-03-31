import { ContextModule } from "@/core/context-types";
import crypto from "crypto";
import * as fs from "fs";
import * as path from "path";

let contextModules: ContextModule[] = [];

// File-based persistence
const DATA_DIR = path.join(process.cwd(), ".data");
const CONTEXT_MODULES_FILE = path.join(DATA_DIR, "context-modules.json");

/**
 * Ensure data directory exists
 */
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Load context modules from disk
 */
function loadContextModules() {
  ensureDataDir();
  try {
    if (fs.existsSync(CONTEXT_MODULES_FILE)) {
      const data = fs.readFileSync(CONTEXT_MODULES_FILE, "utf-8");
      contextModules = JSON.parse(data);
      console.log(`[ContextStore] Loaded ${contextModules.length} modules from disk`);
    }
  } catch (error) {
    console.error("[ContextStore] Failed to load modules:", error);
    contextModules = [];
  }
}

/**
 * Save context modules to disk
 */
function saveContextModules() {
  ensureDataDir();
  try {
    fs.writeFileSync(CONTEXT_MODULES_FILE, JSON.stringify(contextModules, null, 2));
  } catch (error) {
    console.error("[ContextStore] Failed to save modules:", error);
  }
}

// Load on module import
loadContextModules();

/**
 * Generate unique ID for context module
 */
function generateModuleId(): string {
  return crypto.randomBytes(8).toString("hex");
}

/**
 * Get all context modules
 */
export function getContextModules(): ContextModule[] {
  return contextModules;
}

/**
 * Get enabled context modules (for AI processing)
 */
export function getEnabledContextModules(): ContextModule[] {
  return contextModules.filter((m) => m.enabled);
}

/**
 * Get context module by ID
 */
export function getContextModule(id: string): ContextModule | undefined {
  return contextModules.find((m) => m.id === id);
}

/**
 * Add new context module
 */
export function addContextModule(
  title: string,
  type: "text" | "file-reference" | "custom",
  content?: string,
  fileUrl?: string,
  description?: string,
  diagrams?: any[]
): ContextModule {
  const module: ContextModule = {
    id: generateModuleId(),
    title,
    type,
    content,
    fileUrl,
    description,
    enabled: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    diagrams,
  };

  contextModules.unshift(module);
  saveContextModules();
  return module;
}

/**
 * Update context module
 */
export function updateContextModule(
  id: string,
  updates: Partial<ContextModule>
): ContextModule | undefined {
  const module = contextModules.find((m) => m.id === id);
  if (!module) {
    return undefined;
  }

  const updated: ContextModule = {
    ...module,
    ...updates,
    id: module.id, // Preserve ID
    createdAt: module.createdAt, // Preserve creation date
    updatedAt: new Date().toISOString(),
  };

  const index = contextModules.indexOf(module);
  contextModules[index] = updated;
  saveContextModules();
  return updated;
}

/**
 * Delete context module
 */
export function deleteContextModule(id: string): boolean {
  const index = contextModules.findIndex((m) => m.id === id);
  if (index !== -1) {
    contextModules.splice(index, 1);
    saveContextModules();
    return true;
  }
  return false;
}

/**
 * Toggle module enabled status
 */
export function toggleContextModule(id: string): ContextModule | undefined {
  const module = getContextModule(id);
  if (!module) {
    return undefined;
  }

  return updateContextModule(id, {
    enabled: !module.enabled,
  });
}

/**
 * Clear all context modules (for testing/reset)
 */
export function clearContextModules(): void {
  contextModules = [];
}
