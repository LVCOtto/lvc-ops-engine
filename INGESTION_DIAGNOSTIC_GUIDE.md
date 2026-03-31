# Ingestion Diagnostic Guide

## Step 1: Check File Source Configuration

Visit this diagnostic endpoint in your browser:

```
http://localhost:3000/api/modules/missing-part-numbers/ingestion-diagnostic
```

This will show you:
- **File Sources Configured**: Lists all configured file sources
- **File Exists**: Whether each file was found
- **Can Parse**: Whether the parser can read the file
- **Header**: Column names detected from the CSV
- **Row Count**: How many data rows are in the file
- **Sample**: First row of data (shows extracted values)
- **Statistics**: Total records ingested, pending, etc.

### What to Look For:
✓ `"exists": true` - File is found at that path
✓ `"canParse": true` - File can be parsed
✓ `"rowCount": 3` - Rows are detected
✓ `"header"` shows: ["job number", "make/model", "equipment number", ...]
✓ `"sample"` shows actual data values

❌ `"exists": false` - File path is wrong or file not found
❌ `"canParse": false` - File format issue, see parseError
❌ `"rowCount": 0` - File has no data rows
❌ `"header"` missing expected columns

---

## Step 2: Test File Parsing

If the diagnostic shows the file doesn't parse, try uploading to parse manually. The CSV must have these exact column headers (case-insensitive):
- `Job Number`
- `Make/Model`
- `Equipment Number`
- `Equipment Notes`
- `General Notes`

Example valid CSV:
```
Job Number,Make/Model,Equipment Number,Equipment Notes,General Notes
JOB-001,Lindhaus LW44,EQ-001,Top assembly worn,Cleaned and tested
JOB-001,Kärcher Drying,EQ-002,Suction weak,Scheduled for repair
```

---

## Step 3: Trigger Scan and Watch Console Logs

1. Go to **Modules → Missing Part Numbers → Input → File Config**
2. Make sure your file source is listed under "Configured File Sources"
3. Click **"Scan Now"** button
4. Open browser Developer Tools (F12) → Console tab
5. Watch the server console for logs starting with `[SCAN]` and `[INGEST]`

### Expected Log Output:

```
[SCAN] ========================================
[SCAN] Starting scan. File sources configured: 1
[SCAN] Auto-process enabled: true
[SCAN]   Source 1: "My Jobs" -> C:\Users\...\jobs-template.csv (dirMonitored: false)
[SCAN] ========================================
[SCAN] Processing source: My Jobs (C:\Users\...\jobs-template.csv)
[SCAN] Single file exists: C:\Users\...\jobs-template.csv
[INGEST] Parsing file: C:\Users\...\jobs-template.csv
[INGEST] File parsed successfully. Rows: 3, Headers: job number, make/model, ...
[INGEST] Row 2: Job=JOB-001, Equipment=EQ-001
[INGEST] Row 2 added to ingestion queue (ID: a1b2c3d4e5f6)
[INGEST] Row 3: Job=JOB-001, Equipment=EQ-002
[INGEST] Row 3 added to ingestion queue (ID: f6e5d4c3b2a1)
...
[SCAN] SCAN COMPLETE SUMMARY:
[SCAN]   Files scanned: 1
[SCAN]   Total rows found: 3
[SCAN]   Rows ingested: 3
[SCAN]   Rows skipped (duplicates): 0
[SCAN]   Errors: 0
[SCAN] ========================================
```

### If You See Different Output:

**"File not found"**
- The path doesn't exist on the server
- Try using absolute path: `C:\Users\otto\lvc-ops-engine\modules\missing-part-numbers\Ingestion Folder\jobs-template.csv`
- Or relative path from project root: `modules/missing-part-numbers/Ingestion Folder/jobs-template.csv`

**"Can't parse CSV"**
- File exists but parser fails
- Check file format with diagnostic endpoint for error details

**"No rows found"**
- File parsed but had 0 data rows
- Check if CSV has header + data rows

**"All rows skipped"**
- Rows were already ingested from this file
- This is correct behavior (deduplication working)
- Try adding new data rows to the CSV

---

## Step 4: Check Ingestion Records

After scanning, check the **File Status** tab to see records:
- Should show records with status "pending" or "processed"
- If auto-process is ON, may show "processed" with case IDs

Or visit the diagnostic endpoint again to see updated statistics:
```
{
  "statistics": {
    "total": 3,
    "pending": 3,
    "processed": 0,
    "failed": 0
  }
}
```

---

## Common Issues and Solutions

### Issue: File Source Not Appearing After Add

**Check:**
1. File ID is unique (no duplicates)
2. Name and path are not empty
3. Browser console shows "Add source response:" with config data
4. Refresh page and check "Configured File Sources" list

### Issue: File Scan Not Running

**Check:**
1. Is there an Auto-process checkbox enabled?
2. Is file source actually configured?
3. Visit diagnostic endpoint - is file listed?
4. Click "Scan Now" and check server console for [SCAN] logs

### Issue: Rows Not Ingesting

**Check:**
1. File parses correctly (diagnostic endpoint shows rowCount > 0)
2. Correct columns exist in CSV (see header in diagnostic endpoint)
3. No errors in console logs
4. If all rows show as "skipped", the file was already ingested

### Issue: Wrong Column Mapping

**If CSV has different column names:**
- The parser tries common variants (with underscores, lowercase, etc.)
- But it expects these exact base column names:
  - `Job Number` (not Job#, JobID, JobNo, etc.)
  - `Equipment Number` (not Eq No, Equip No, Serial #, etc.)
  - `Make/Model` (not Machine, Make+Model, etc.)

**Update your CSV headers to match exactly**, then scanscan again.

---

## Helpful API Endpoints

**Diagnostic Report:**
`GET /api/modules/missing-part-numbers/ingestion-diagnostic`

**Trigger Scan:**
`POST /api/modules/missing-part-numbers/ingestion-scan`

**Get Ingestion Status:**
`GET /api/modules/missing-part-numbers/ingestion-status`

**Get/Update Config:**
`GET/POST /api/modules/missing-part-numbers/ingestion-config`

**Download Template:**
`GET /api/modules/missing-part-numbers/download-template`

---

## Next Steps

1. Visit the diagnostic endpoint and share what you see
2. Trigger a scan and share console log output
3. We can identify exactly where the issue is and fix it
