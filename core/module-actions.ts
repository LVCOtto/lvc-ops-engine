export type ModuleActionDefinition = {
  id: string;
  moduleId: string;
  name: string;
  description: string;
  mode: "Manual" | "Assisted" | "Automatic";
  status: "Enabled" | "Disabled";
  outputType: "Recommendation" | "Draft" | "Internal Update" | "External Message";
};

/**
 * Context passed to actions during execution
 */
export interface ModuleActionContext {
  runId: string;
  moduleId: string;
  caseId: string;
  status: "Completed" | "Failed";
  error?: string;
}

/**
 * Result of an action execution
 */
export interface ActionResult {
  success: boolean;
  actionId: string;
  message?: string;
  error?: string;
  duration?: number;
}

/**
 * Generic module action executor
 * Actions are post-run handlers that can perform operations
 */
export interface ModuleAction<TResult = any> {
  id: string;
  name: string;
  description: string;

  /**
   * Determine if this action should execute
   * Should not throw - return false if action doesn't apply
   */
  shouldExecute: (context: ModuleActionContext, result: TResult) => boolean;

  /**
   * Execute the action
   * Should be resilient - errors should not block subsequent actions
   */
  execute: (context: ModuleActionContext, result: TResult) => Promise<ActionResult>;
}

/**
 * Action registry for managing post-run handlers
 */
class ActionRegistry {
  private actions: Map<string, ModuleAction> = new Map();

  register(action: ModuleAction): void {
    this.actions.set(action.id, action);
    console.log(`[ACTION-REGISTRY] Registered action: ${action.id} - ${action.name}`);
  }

  unregister(actionId: string): void {
    this.actions.delete(actionId);
    console.log(`[ACTION-REGISTRY] Unregistered action: ${actionId}`);
  }

  getAction(actionId: string): ModuleAction | undefined {
    return this.actions.get(actionId);
  }

  getAllActions(): ModuleAction[] {
    return Array.from(this.actions.values());
  }

  getActionsForModule(moduleId: string): ModuleAction[] {
    return Array.from(this.actions.values()).filter(
      (action) =>
        action.id.startsWith(`${moduleId}:`) ||
        action.id.startsWith("global:")
    );
  }
}

// Singleton instance
let registryInstance: ActionRegistry | null = null;

export function getActionRegistry(): ActionRegistry {
  if (!registryInstance) {
    registryInstance = new ActionRegistry();
  }
  return registryInstance;
}

/**
 * Execute all applicable actions for a module run
 * Errors in one action don't prevent others from running
 */
export async function executeModuleActions(
  context: ModuleActionContext,
  result: any,
  moduleId: string
): Promise<ActionResult[]> {
  const registry = getActionRegistry();
  const results: ActionResult[] = [];

  const applicableActions = registry
    .getActionsForModule(moduleId)
    .filter((action) => {
      try {
        return action.shouldExecute(context, result);
      } catch (error) {
        console.error(
          `[ACTION-EXECUTOR] Error checking shouldExecute for ${action.id}:`,
          error
        );
        return false;
      }
    });

  for (const action of applicableActions) {
    try {
      console.log(`[ACTION-EXECUTOR] Executing action: ${action.id}`);
      const startTime = Date.now();
      const actionResult = await action.execute(context, result);
      const duration = Date.now() - startTime;

      results.push({
        ...actionResult,
        duration,
      });

      console.log(
        `[ACTION-EXECUTOR] Action completed: ${action.id} (${duration}ms) - ${actionResult.success ? "SUCCESS" : "FAILED"}`
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`[ACTION-EXECUTOR] Error executing action ${action.id}:`, error);

      results.push({
        success: false,
        actionId: action.id,
        error: errorMessage,
      });
    }
  }

  return results;
}

/**
 * Build a consistent action ID
 */
export function buildActionId(moduleId: string, actionType: string): string {
  return `${moduleId}:${actionType}`;
}