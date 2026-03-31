/**
 * Module initialization
 * Registers action handlers and initializes systems on app startup
 */

import { getActionRegistry } from "@/core/module-actions";
import { createMissingPartNumbersEmailAction } from "@/modules/missing-part-numbers/email-action";

let initialized = false;

/**
 * Initialize all module systems
 * Called once on app startup
 */
export function initializeModules(): void {
  if (initialized) {
    console.log("[MODULE-INIT] Already initialized, skipping");
    return;
  }

  console.log("[MODULE-INIT] Initializing modules...");

  try {
    // Register action handlers
    const registry = getActionRegistry();

    // Register email action for missing-part-numbers module
    const emailAction = createMissingPartNumbersEmailAction();
    registry.register(emailAction);

    console.log("[MODULE-INIT] All modules initialized successfully");
    initialized = true;
  } catch (error) {
    console.error("[MODULE-INIT] Failed to initialize modules:", error);
    // Don't rethrow - allow app to continue even if initialization fails
  }
}

/**
 * Check if modules are initialized
 */
export function isInitialized(): boolean {
  return initialized;
}
