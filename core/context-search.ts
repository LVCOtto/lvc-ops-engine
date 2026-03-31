import { ContextModule } from "./context-types";

/**
 * Smart context search system
 * Searches local repository first, falls back to online if needed
 */

export interface SearchResult {
  modules: ContextModule[];
  relevanceScores: Map<string, number>;
  totalTokensEstimate: number;
  fallbackNeeded: boolean;
  reason?: string;
}

export interface SearchConfig {
  maxTokensPerContext: number;
  minRelevanceScore: number;
  enableOnlineFallback: boolean;
  summarizeFiles: boolean;
  maxFilesPerSearch: number;
}

export const defaultSearchConfig: SearchConfig = {
  maxTokensPerContext: 8000, // Increased - full accuracy > token savings
  minRelevanceScore: 0.4, // Stricter filtering - only relevant files
  enableOnlineFallback: true,
  summarizeFiles: false, // DISABLED - AI needs full content for part extraction
  maxFilesPerSearch: 10, // Increased - include all relevant docs
};

/**
 * Estimate tokens in text
 * Rough estimate: 1 token ≈ 4 characters
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Calculate relevance score between search query and text
 * Uses keyword matching and phrase proximity
 */
export function calculateRelevanceScore(
  query: string,
  text: string,
  keywords: string[]
): number {
  let score = 0;

  // Normalize for comparison
  const queryLower = query.toLowerCase();
  const textLower = text.toLowerCase();

  // Full query match (highest weight)
  if (textLower.includes(queryLower)) {
    score += 0.5;
  }

  // Individual keyword matches
  const matchedKeywords = keywords.filter((kw) => textLower.includes(kw.toLowerCase()));
  score += (matchedKeywords.length / Math.max(keywords.length, 1)) * 0.4;

  // Normalize to 0-1
  return Math.min(score, 1);
}

/**
 * Extract keywords from case details
 */
export function extractKeywords(
  makeModel: string,
  equipmentNumber: string,
  equipmentNotes: string
): string[] {
  const allText = `${makeModel} ${equipmentNumber} ${equipmentNotes}`.toLowerCase();

  // Split into words, filter short ones
  const words = allText.split(/\s+/).filter((w) => w.length > 3);

  // Remove duplicates
  return Array.from(new Set(words));
}

/**
 * Create file summary (first 200 chars + line count hint)
 */
export function createFileSummary(content: string): string {
  const lines = content.split("\n").filter((l) => l.trim());
  const preview = content.substring(0, 200).replace(/\n/g, " ");

  return `${preview}... (${lines.length} lines)`;
}

/**
 * Smart search through local context modules
 * Returns most relevant modules within token budget
 */
export function searchLocalContext(
  query: string,
  modules: ContextModule[],
  config: SearchConfig
): SearchResult {
  const enabledModules = modules.filter((m) => m.enabled);

  if (enabledModules.length === 0) {
    return {
      modules: [],
      relevanceScores: new Map(),
      totalTokensEstimate: 0,
      fallbackNeeded: true,
      reason: "No context modules enabled",
    };
  }

  // Extract keywords from query
  const keywords = extractKeywords(query, "", "");

  // Score all modules
  const scored = enabledModules.map((module) => {
    const searchText = `${module.title} ${module.description || ""} ${module.content || ""}`;
    const score = calculateRelevanceScore(query, searchText, keywords);

    return { module, score };
  });

  // Filter by minimum relevance
  const relevant = scored.filter((s) => s.score >= config.minRelevanceScore);

  if (relevant.length === 0) {
    return {
      modules: [],
      relevanceScores: new Map(),
      totalTokensEstimate: 0,
      fallbackNeeded: true,
      reason: `No modules matched (min relevance: ${config.minRelevanceScore})`,
    };
  }

  // Sort by relevance
  relevant.sort((a, b) => b.score - a.score);

  // Select top modules within token budget
  const selectedModules: ContextModule[] = [];
  let totalTokens = 0;
  const relevanceScores = new Map<string, number>();

  for (const { module, score } of relevant) {
    const moduleTokens = estimateTokens(module.content || "");

    if (totalTokens + moduleTokens <= config.maxTokensPerContext && selectedModules.length < config.maxFilesPerSearch) {
      selectedModules.push(module);
      relevanceScores.set(module.id, score);
      totalTokens += moduleTokens;
    } else if (selectedModules.length >= config.maxFilesPerSearch) {
      break;
    }
  }

  return {
    modules: selectedModules,
    relevanceScores,
    totalTokensEstimate: totalTokens,
    fallbackNeeded: false,
  };
}

/**
 * Build context string with full content for accurate part extraction
 * Shows relevance scores to help AI prioritize
 */
export function buildEfficientContextString(
  modules: ContextModule[],
  relevanceScores: Map<string, number>,
  useSummaries: boolean
): string {
  if (modules.length === 0) {
    return "";
  }

  const contextBlocks = modules.map((m) => {
    const relevance = relevanceScores.get(m.id) || 0;
    const relevancePercent = Math.round(relevance * 100);

    let content = m.content || "";

    // Only summarize if explicitly enabled (usually disabled for part extraction)
    if (useSummaries && m.type === "text" && content.length > 500) {
      content = createFileSummary(content);
    }

    let block = `### ${m.title}`;
    block += ` [Match: ${relevancePercent}%]`;

    if (m.description) {
      block += `\n${m.description}`;
    }

    block += `\n${content}`;

    return block;
  });

  return `\n\n## Context & Reference Materials (${modules.length} module${modules.length !== 1 ? "s" : ""}, Full Content)\n${contextBlocks.join("\n\n---\n\n")}`;
}

/**
 * Simulate online search (placeholder for future implementation)
 * Would integrate with Bing/Google Search API or GPT web search
 */
export async function searchOnline(
  query: string,
  equipment: { make: string; model: string }
): Promise<string> {
  // Placeholder - would call external search API
  // For now, returns instructions to user
  console.log(
    `[ONLINE SEARCH] Would search for: ${equipment.make} ${equipment.model} - ${query}`
  );

  return `\n\n## Online Search Result\nNo local context found. To search online:\n- Consult manufacturer documentation for ${equipment.make} ${equipment.model}\n- Check official parts catalogs\n- Review equipment specification sheets`;
}
