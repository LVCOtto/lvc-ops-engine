import { getOpenAI, hasOpenAIKey } from "@/lib/openai";
import { missingPartNumbersSystemPrompt, buildMissingPartNumbersUserPrompt } from "@/modules/missing-part-numbers/prompt";
import { extractJsonFromMarkdownFence, safeJsonParse } from "@/core/json-utils";
import { MissingPartNumbersAiResponse, convertAiResponseToModuleResult } from "@/modules/missing-part-numbers/ai-schema";
import { MissingPartNumbersIntake } from "@/core/intake-schema";
import { MissingPartNumbersResult } from "@/core/module-output";
import { getContextModules } from "@/core/context-store";
import { searchLocalContext, buildEfficientContextString, searchOnline, defaultSearchConfig, type SearchConfig, estimateTokens } from "@/core/context-search";
import { getSearchConfig } from "@/core/search-config-store";

export interface RunAiOptions {
  searchConfig?: Partial<SearchConfig>;
  logTokens?: boolean;
}

export async function runMissingPartNumbersAi(
  intake: MissingPartNumbersIntake,
  options?: RunAiOptions
): Promise<MissingPartNumbersResult> {
  // Support both new template format and legacy format
  const quoteRef = intake.jobNumber || intake.quoteRef || "";
  const machine = intake.makeModel || intake.machine || "";
  const engineerNotes = intake.equipmentNotes || intake.engineerNotes || "";
  const rawText = intake.generalNotes || intake.rawText || "";

  // Build search query from case details
  const searchQuery = `${machine} ${engineerNotes}`.trim();

  // Get saved search config and merge with options
  const savedConfig = getSearchConfig();
  const searchConfig = { ...savedConfig, ...options?.searchConfig };

  // Smart search through context modules
  let contextString = "";
  let tokensUsed = 0;

  const modules = getContextModules();
  const searchResult = searchLocalContext(searchQuery, modules, searchConfig);

  if (searchResult.modules.length > 0) {
    contextString = buildEfficientContextString(
      searchResult.modules,
      searchResult.relevanceScores,
      searchConfig.summarizeFiles
    );
    tokensUsed = searchResult.totalTokensEstimate;

    if (options?.logTokens) {
      console.log(`[CONTEXT-SEARCH] Found ${searchResult.modules.length} relevant modules. Tokens: ${tokensUsed}`);
    }
  } else if (searchConfig.enableOnlineFallback) {
    // Fallback to online search
    contextString = await searchOnline(searchQuery, {
      make: machine.split(" ").slice(0, 1).join(),
      model: machine.split(" ").slice(1).join(),
    });

    if (options?.logTokens) {
      console.log(`[CONTEXT-SEARCH] No local modules matched. Using online fallback.`);
    }
  } else {
    if (options?.logTokens) {
      console.log(`[CONTEXT-SEARCH] No relevant modules found and online fallback disabled.`);
    }
  }

  // Check if OpenAI key is available
  if (!hasOpenAIKey()) {
    if (options?.logTokens) {
      console.log(`[OPENAI] API key not configured. Returning mock response for testing.`);
    }

    // Return mock response for testing without API key
    return convertAiResponseToModuleResult(intake.caseId, {
      summary: "Mock result (OpenAI API key not configured). System testing mode.",
      confidence: "Low",
      requiresReview: true,
      recommendations: ["Configure OPENAI_API_KEY in .env.local to enable real AI analysis"],
      suggestedParts: [],
    });
  }

  const prompt = buildMissingPartNumbersUserPrompt(
    quoteRef,
    machine,
    engineerNotes,
    rawText,
    undefined,
    contextString
  );

  const promptTokens = estimateTokens(prompt);

  if (options?.logTokens) {
    console.log(`[TOKEN-ESTIMATE] Prompt: ~${promptTokens} tokens`);
  }

  const response = await getOpenAI().chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: missingPartNumbersSystemPrompt },
      { role: "user", content: prompt },
    ],
    max_tokens: 500,
  });

  const outputText = String(response.choices?.[0]?.message?.content ?? "").trim();
  const extracted = extractJsonFromMarkdownFence(outputText);
  const parsed = safeJsonParse<MissingPartNumbersAiResponse>(extracted);

  if (!parsed.ok) {
    throw new Error(`AI response parse failed: ${parsed.error}`);
  }

  return convertAiResponseToModuleResult(intake.caseId, parsed.data);
}
