import { buildContextPromptFromModules } from "@/core/context-types";
import { ContextModule } from "@/core/context-types";

export const missingPartNumbersSystemPrompt = `You are an LVC quotation support assistant specializing in parts extraction. Your task is to:

1. LOCATE actual part numbers from the provided technical documentation
2. MATCH component descriptions from engineer notes to specific parts
3. EXTRACT exact part numbers from diagrams, parts lists, and catalogs

When analyzing cases:
- Search through all provided documentation for exact part matches
- Cross-reference component names with parts databases and diagrams
- Prioritize matches that appear in multiple documents
- If documentation names a specific diagram or page, reference it
- Distinguish between confirmed (found in docs), likely (good match), and unclear items

Be thorough in extracting information - the documentation provided is your source of truth. Include full part numbers exactly as they appear. Keep responses concise and operational.`;

export function buildMissingPartNumbersUserPrompt(
  quoteRef: string,
  machine: string,
  engineerNotes: string,
  rawText: string,
  contextModules?: ContextModule[],
  contextString?: string
) {
  let prompt = `Quote Reference: ${quoteRef}\nMachine: ${machine}\nEngineer Notes: ${engineerNotes}\nRaw Text: ${rawText}`;

  // Use pre-built efficient context string if provided (preferred)
  if (contextString) {
    prompt += contextString;
  } else if (contextModules && contextModules.length > 0) {
    // Fallback to building from modules
    const contextPrompt = buildContextPromptFromModules(contextModules);
    prompt += contextPrompt;
  }

  prompt += `\n\nTask: Provide a short summary, confidence level, whether human review is required, up to 5 recommendations, and up to 5 suggested parts (description, part number or UNKNOWN, confidence, and notes).`;

  return prompt;
}
