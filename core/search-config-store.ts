import type { SearchConfig } from "./context-search";
import { defaultSearchConfig } from "./context-search";
import * as fs from "fs";
import * as path from "path";

let searchConfig: SearchConfig = { ...defaultSearchConfig };

// File-based persistence
const DATA_DIR = path.join(process.cwd(), ".data");
const CONFIG_FILE = path.join(DATA_DIR, "search-config.json");

/**
 * Ensure data directory exists
 */
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Load search config from disk
 */
function loadSearchConfig() {
  ensureDataDir();
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, "utf-8");
      searchConfig = JSON.parse(data);
      console.log("[SearchConfig] Loaded config from disk");
    }
  } catch (error) {
    console.error("[SearchConfig] Failed to load config:", error);
    searchConfig = { ...defaultSearchConfig };
  }
}

/**
 * Save search config to disk
 */
function saveSearchConfig() {
  ensureDataDir();
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(searchConfig, null, 2));
  } catch (error) {
    console.error("[SearchConfig] Failed to save config:", error);
  }
}

// Load on module import
loadSearchConfig();

/**
 * Get current search configuration
 */
export function getSearchConfig(): SearchConfig {
  return { ...searchConfig };
}

/**
 * Update search configuration
 */
export function setSearchConfig(config: Partial<SearchConfig>): void {
  searchConfig = {
    ...searchConfig,
    ...config,
  };
  saveSearchConfig();
}

/**
 * Reset to default configuration
 */
export function resetSearchConfig(): void {
  searchConfig = { ...defaultSearchConfig };
  saveSearchConfig();
}
