// Types for file-based ingestion tracking

export type IngestionFileFormat = "csv" | "excel";

export type IngestionRecord = {
  id: string; // Unique ingestion tracking ID
  jobNumber: string; // Job number from file
  equipmentNumber: string; // Equipment number (for per-equipment deduplication)
  fileName: string; // Source file name
  rowIndex: number; // Row number in file (for tracking)
  fileHash: string; // Hash of file to detect changes
  data: {
    jobNumber: string;
    makeModel: string;
    equipmentNumber: string;
    equipmentNotes: string;
    generalNotes?: string;
    [key: string]: string | undefined;
  };
  ingestedAt: string; // ISO timestamp
  status: "pending" | "processed" | "failed";
  caseId?: string; // Link to created case
  error?: string;
};

export type FileSource = {
  id: string;
  name: string;
  path: string;
  format: IngestionFileFormat;
  dirMonitored: boolean;
  lastScanTime?: string;
  nextScanTime?: string;
  statusText?: string;
};

export type IngestionConfig = {
  fileSources: FileSource[];
  scanIntervalHours: number; // How often to scan (e.g., 12 for 2x per day)
  autoProcess: boolean; // Auto-process ingested rows
};

export type IngestionStats = {
  totalFiles: number;
  totalRows: number;
  rowsProcessed: number;
  rowsPending: number;
  rowsFailed: number;
  lastScanTime?: string;
  nextScanTime?: string;
};
