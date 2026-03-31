import * as fs from "fs";
import * as path from "path";
import crypto from "crypto";

export interface ParsedRow {
  rowIndex: number;
  data: Record<string, string>;
  jobNumber?: string;
}

export interface ParsedFile {
  fileName: string;
  filePath: string;
  format: "csv" | "excel";
  fileHash: string;
  header: string[];
  rows: ParsedRow[];
}

/**
 * Calculate file hash for change detection
 */
export function calculateFileHash(filePath: string): string {
  try {
    const content = fs.readFileSync(filePath);
    return crypto.createHash("sha256").update(content).digest("hex");
  } catch (err) {
    throw new Error(`Failed to read file: ${filePath}`);
  }
}

/**
 * Parse CSV file
 */
function parseCSV(filePath: string): { header: string[]; rows: ParsedRow[] } {
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const lines = content.split("\n").filter((line) => line.trim());

    if (lines.length === 0) {
      return { header: [], rows: [] };
    }

    // Parse header
    const header = lines[0]
      .split(",")
      .map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ""));

    // Parse rows
    const rows: ParsedRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      // Simple CSV parsing (handles quoted fields)
      const values: string[] = [];
      let current = "";
      let insideQuotes = false;

      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        const prevChar = j > 0 ? line[j - 1] : "";

        if (char === '"' && prevChar !== "\\") {
          insideQuotes = !insideQuotes;
        } else if (char === "," && !insideQuotes) {
          values.push(current.trim().replace(/^"|"$/g, ""));
          current = "";
        } else {
          current += char;
        }
      }
      values.push(current.trim().replace(/^"|"$/g, ""));

      // Map values to header
      const rowData: Record<string, string> = {};
      header.forEach((h, idx) => {
        rowData[h] = values[idx] || "";
      });

      // Extract job number (try common column names)
      const jobNumber =
        rowData["job number"] ||
        rowData["job_number"] ||
        rowData["jobno"] ||
        rowData["job #"] ||
        rowData["id"] ||
        "";

      rows.push({
        rowIndex: i,
        data: rowData,
        jobNumber: jobNumber || undefined,
      });
    }

    return { header, rows };
  } catch (err) {
    throw new Error(`Failed to parse CSV: ${err instanceof Error ? err.message : "Unknown error"}`);
  }
}

/**
 * Parse Excel file (requires xlsx library, fallback to error if not available)
 */
function parseExcel(filePath: string): { header: string[]; rows: ParsedRow[] } {
  try {
    // Dynamically require xlsx if available
    let XLSX: any;
    try {
      XLSX = require("xlsx");
    } catch {
      throw new Error("xlsx library not installed. Install it with: npm install xlsx");
    }

    const workbook = XLSX.readFile(filePath);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];

    if (!worksheet) {
      return { header: [], rows: [] };
    }

    // Get data as array
    const data = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

    if (data.length === 0) {
      return { header: [], rows: [] };
    }

    // Extract header
    const header = Object.keys(data[0]).map((h) => h.toLowerCase().trim());

    // Parse rows
    const rows: ParsedRow[] = data.map((row: Record<string, any>, idx: number) => {
      const rowData: Record<string, string> = {};
      header.forEach((h) => {
        rowData[h] = String(row[Object.keys(row).find((k) => k.toLowerCase().trim() === h) || h] || "").trim();
      });

      const jobNumber =
        rowData["job number"] ||
        rowData["job_number"] ||
        rowData["jobno"] ||
        rowData["job #"] ||
        rowData["id"] ||
        "";

      return {
        rowIndex: idx + 2, // +2 because Excel has header row
        data: rowData,
        jobNumber: jobNumber || undefined,
      };
    });

    return { header, rows };
  } catch (err) {
    throw new Error(`Failed to parse Excel: ${err instanceof Error ? err.message : "Unknown error"}`);
  }
}

/**
 * Main parse function - detects format and parses accordingly
 */
export function parseFile(filePath: string): ParsedFile {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const ext = path.extname(filePath).toLowerCase();
  const fileName = path.basename(filePath);
  const fileHash = calculateFileHash(filePath);

  let format: "csv" | "excel";
  let header: string[];
  let rows: ParsedRow[];

  if (ext === ".csv") {
    format = "csv";
    const parsed = parseCSV(filePath);
    header = parsed.header;
    rows = parsed.rows;
  } else if ([".xlsx", ".xls"].includes(ext)) {
    format = "excel";
    const parsed = parseExcel(filePath);
    header = parsed.header;
    rows = parsed.rows;
  } else {
    throw new Error(`Unsupported file format: ${ext}. Supported: .csv, .xlsx, .xls`);
  }

  return {
    fileName,
    filePath,
    format,
    fileHash,
    header,
    rows,
  };
}

/**
 * List files in directory matching pattern
 */
export function listFilesInDirectory(dirPath: string, pattern?: RegExp): string[] {
  try {
    if (!fs.existsSync(dirPath)) {
      return [];
    }

    const files = fs.readdirSync(dirPath);
    return files.filter((file) => {
      const ext = path.extname(file).toLowerCase();
      const matches = [".csv", ".xlsx", ".xls"].includes(ext);
      if (pattern && matches) {
        return pattern.test(file);
      }
      return matches;
    });
  } catch (err) {
    console.error(`Error listing directory: ${err}`);
    return [];
  }
}
