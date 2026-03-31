export function extractJsonFromMarkdownFence(input: string): string {
  const jsonFence = /```json\s*([\s\S]*?)\s*```/i;
  const genericFence = /```\s*([\s\S]*?)\s*```/;

  const jsonMatch = input.match(jsonFence);
  if (jsonMatch?.[1]) {
    return jsonMatch[1].trim();
  }

  const genericMatch = input.match(genericFence);
  if (genericMatch?.[1]) {
    return genericMatch[1].trim();
  }

  return input.trim();
}

export function safeJsonParse<T>(input: string): { ok: true; data: T } | { ok: false; error: string } {
  try {
    const data = JSON.parse(input) as T;
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
