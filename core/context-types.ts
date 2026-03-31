/**
 * Modular context repository system for AI processing
 * Global context modules that apply to all cases
 * AI uses all enabled context modules when analyzing any case
 */

export type ContextModuleType = "text" | "file-reference" | "custom";

export interface RenderedPage {
  pageNumber: number;
  imageBase64: string;
  width: number;
  height: number;
  extractedText: string;
}

export interface DiagramMetadata {
  filename: string;
  totalPages: number;
  renderedPages: RenderedPage[];
  extractedText: string; // All text combined for search
}

export interface ContextModule {
  id: string;
  title: string;
  type: ContextModuleType;
  content?: string; // Text content for "text" type
  fileUrl?: string; // URL/path for "file-reference" type
  description?: string; // Human-readable description
  enabled: boolean; // Whether to include in AI prompts
  createdAt: string;
  updatedAt: string;
  diagrams?: DiagramMetadata[]; // Rendered PDF pages with OCR-extracted text
}

/**
 * Context module type descriptions for UI
 */
export const contextModuleTypeDescriptions: Record<ContextModuleType, string> = {
  text: "Plain text context block (guidance, rules, common knowledge)",
  "file-reference": "Upload files/folders, reference external docs, or link to knowledge bases - content included in AI prompts",
  custom: "Custom structured context (JSON, CSV, domain-specific formats)",
};

/**
 * Build context prompt from enabled modules
 * Returns formatted context string for inclusion in prompts
 */
export function buildContextPromptFromModules(modules: ContextModule[]): string {
  const enabledModules = modules.filter((m) => m.enabled);
  if (enabledModules.length === 0) {
    return "";
  }

  const contextBlocks = enabledModules.map((m) => {
    let block = `### ${m.title}`;
    if (m.description) {
      block += `\n${m.description}`;
    }
    if (m.content) {
      block += `\n${m.content}`;
    }
    if (m.fileUrl && m.type === "file-reference") {
      block += `\nReference: ${m.fileUrl}`;
    }
    return block;
  });

  return `\n\n## Global Context Repository\n${contextBlocks.join("\n\n")}`;
}
