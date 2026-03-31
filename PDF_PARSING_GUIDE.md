# PDF Parsing Implementation Guide

## Architecture: Layered PDF Processing for Parts Diagrams

Your parts diagrams need sophisticated PDF handling because:
- **Text extraction alone fails** on diagrams with callout numbers and visual elements
- **Rendered images are ground truth** for layout, positioning, and relationships
- **Cross-validation prevents errors** from trusting either source blindly
- **OCR is fallback only** for scanned documents

## Visual-First Principle

For parts diagrams, the rendered page IS the primary truth source, not the extracted text:

**Normal PDF workflow:** Extract text, use as primary source
**Parts diagram workflow:** Render to image, read visually, use text as support

The reading process:
1. **Visual reading first** → see callout numbers, item positions, assembly layout
2. **Text extraction second** → get model names, parts list rows, descriptions
3. **Match visual to text** → connect diagram callout number to parts list row
4. **Verify and check variants** → ensure part number applies to requested component
5. **OCR as fallback only** → when PDF is scanned or text layer is broken

**Never identify a part number from text extraction alone if the answer depends on diagram positioning.**

## Implementation Layers

### Layer 1: Visual Rendering (Image Conversion) — PRIMARY FOR DIAGRAMS
**Library:** `pdf.js` with Canvas rendering (server-side)
**Produces:**
- High-resolution images of each page
- Visual truth: precisely what the diagram shows
- Captures layout, positioning, callout numbers, arrows, relationships
- Ground truth for parts diagram reading

**Use for:** Reading exploded views, identifying callout numbers, understanding component relationships, verifying part positions

### Layer 2: Native Text Extraction — SUPPORT LAYER
**Library:** `pdf.js` or `pdfparse`
**Extracts:**
- Machine-readable text from PDF structure
- Tables and parts list rows (with structure/formatting)
- Metadata (title, author, model notes, page count)
- Form fields, annotations, serial break notes, supersessions
- Reading order (page sequence)

**Use for:** Supporting information—model names, page titles, parts list descriptions, applicability notes. NOT for identifying diagram positions or matching callouts alone.

### Layer 3: Vision Analysis (Diagram Understanding) — PRIMARY FOR CALLOUTS
**Tool:** OpenAI Vision API (or similar visual analysis)
**Analyzes rendered images to extract:**
- Callout/item numbers and their positions on diagram
- Component boundaries, assembly relationships, orientation
- Arrows, lines, connections indicating relationships
- Handedness, orientation, front/rear positioning
- Material, color, or visual variants visible in diagram
- Text labels and annotations visible on diagram itself

**Use for:** Reading what the diagram visually shows—identifying which item number corresponds to which physical position, understanding assembly structure, detecting callout ambiguity (nearby parts), verifying visual matchto text description

### Layer 4: OCR (Fallback Only)
**Library:** `Tesseract.js` (browser) or server-side Tesseract
**Used when:**
- PDF is scanned (image-only, no text layer)
- Native extraction produced unusable output
- Page is a photograph of a diagram

**Avoid for:** Normal digital PDFs (slower, less accurate)

### Layer 5: Cross-Validation & Parts Extraction
**Visual-First Matching Process:**
1. Render PDF page as image (Layer 1)
2. Identify callout/item number on diagram visually (Layer 3)
3. Extract native PDF text for supporting data (Layer 2)
4. Match visual callout to parts list row using item number
5. Verify description matches requested component
6. Check for variants: serial breaks, handedness, orientation, materials, kits, supersessions
7. Resolve ambiguity by comparing exact diagram position, assembly context, and visual variant indicators
8. Only use OCR (Layer 4) if PDF is scanned or text layer is broken

**Critical Rule:**
> Do NOT trust text extraction alone for identifying parts from diagrams. The diagram position is the source of truth. Always match visual callout number → parts list row → part number.

## Setup Steps

### Step 1: Install PDF Libraries
```bash
npm install pdfjs-dist pdf-parse canvas
npm install tesseract.js  # Optional, for OCR fallback
```

### Step 2: Create Server-Side PDF Parser
Create `lib/pdf-processor.ts` that:
- Accepts PDF file buffer
- Runs steps 1-5 above
- Returns structured data
- Handles errors gracefully

### Step 3: Create API Endpoint
Create `app/api/pdf/parse/route.ts` that:
- Accepts PDF uploads
- Calls PDF processor
- Returns extracted content
- Stores in context module

### Step 4: Update Context Upload Flow
Modify `components/context-repository-manager.tsx`:
- When PDF selected in "Create Index" mode
- Send to `/api/pdf/parse`
- Include extracted content in context module
- Show extraction summary to user

## Implementation Complexity

| Component | Complexity | Time | Cost |
|-----------|-----------|------|------|
| Native text extraction | Low | 1 day | Free |
| Image rendering | Medium | 2-3 days | Free (server resource) |
| OCR fallback | Low | 1 day | Free (Tesseract.js) |
| Vision analysis | High | 2-3 days | Variable ($0.01-0.10/image via OpenAI) |
| Parts extraction logic | High | 2-3 days | Free |

## Integration with Your Context System

**Current flow (PDF index-only):**
```
Upload folder → Find PDFs → Store filename → Create index module → AI sees filenames
```

**With layered parsing:**
```
Upload folder → Find PDFs → Parse with layers → Extract parts info → Enrich context module → AI sees structured parts data
```

**Context module would include:**
```typescript
{
  title: "LINDHAUS Parts Documentation",
  type: "text",
  content: `
## Available Diagrams & Parts Lists
(Read visually from diagram renders, verified by text extraction)

### LW20 Motor Assembly (Page 1)
Diagram Type: Exploded View

Visual Reading (from rendered diagram image):
- Item labeled "1" (top-center): Motor component - cylindrical shape
- Item labeled "2" (right of motor): Coupling/connection piece
- Item labeled "3" (motor base): Mounting bracket assembly

Parts List (from PDF text layer):
| Item# | Part# | Description | Qty |
| 1 | MOT-LW20-120 | Drive Motor 120W | 1 |
| 2 | COUP-A34 | Coupling (rubber) | 1 |
| 3 | BRKT-MOT-02 | Motor Mounting Bracket | 1 |

Matched Callouts:
- Visual item 1 = Part #MOT-LW20-120
- Visual item 2 = Part #COUP-A34
- Visual item 3 = Part #BRKT-MOT-02
  
### LW20 Parts List (Page 2)
Source: Text extraction + visual verification
(Full parts list table: 45 rows, 200+ part numbers)
...
`,
  diagramsExtracted: [
    {
      pageNumber: 1,
      title: "Motor Assembly",
      visualReadingNotes: "Exploded view, 3 main visible components, callouts clearly visible",
      callouts: [
        { 
          visualNumber: "1", 
          description: "Motor component (cylindrical)",
          matchedPartNumber: "MOT-LW20-120"
        },
        { 
          visualNumber: "2", 
          description: "Coupling piece (right of motor)",
          matchedPartNumber: "COUP-A34"
        },
        { 
          visualNumber: "3", 
          description: "Mounting bracket base",
          matchedPartNumber: "BRKT-MOT-02"
        }
      ]
    }
  ],
  partsListsExtracted: [
    {
      pageNumber: 2,
      visualVerified: true,
      rows: [
        { itemNumber: "1", partNumber: "MOT-LW20-120", description: "Drive Motor 120W", qty: 1, matchedToVisual: true },
        { itemNumber: "2", partNumber: "COUP-A34", description: "Coupling (rubber)", qty: 1, matchedToVisual: true }
      ]
    }
  ]
}
```

Then AI can:
- See structured parts data
- Cross-reference callout numbers with part descriptions
- Extract exact part numbers with confidence
- Link components to diagrams

## Example AI Prompt Enhancement

**Without parsing:**
```
"User mentions 'bearing failure' in LW20. 
I see index says 'LW20-motor-asm.pdf' exists.
I don't know what's in it."
```

**With visual-first layered parsing:**
```
"User mentions 'bearing failure' in LW20.
From visual diagram analysis:
  - Callout 5 (top-center): Main bearing assembly (clearly labeled)
  - Callout 6 (shaft-rear): Drive shaft bearing (right-side positioning visible)
Supporting text confirms:
  - Callout 5 = Part #BRNG-LW20-05 (45mm sealed, qty 1)
  - Callout 6 = Part #BRNG-SHAFT-02 (25mm sealed, qty 2)
Answer with confidence: Main motor bearing is BRNG-LW20-05 (identified by diagram callout position + parts list confirmation)"
```

## Recommended Implementation Order

1. **Phase 1** (Essential): Image rendering + visual diagram reading
   - Render PDF pages to high-resolution images
   - Build vision API integration for callout identification
   - Implement visual-first matching logic
   - Time: ~3-4 days
   - Value: This is where the accuracy comes from for parts diagrams

2. **Phase 2** (Essential): Native PDF text extraction as support layer
   - Extract tables and parts lists from PDF text layer
   - Capture model names, serial break notes, supersessions
   - Build parts extraction logic (visual callout → text parts list matching)
   - Time: ~2 days

3. **Phase 3** (Nice to Have): OCR fallback
   - Handle scanned PDFs or broken text layers
   - Time: ~1 day

4. **Phase 4** (Optional): Advanced disambiguation
   - Auto-detect handedness, orientation variants
   - Material/color variant detection
   - Kit vs individual part identification
   - Time: ~2 days

## Immediate Action

For now:
1. ✅ Catalog PDF filenames (working)
2. ✅ Include supporting text files (working)
3. 📝 Create API endpoint for PDF parsing (next)
4. 📝 Implement native text extraction (next)
5. 📝 Build parts extraction logic (next)

## Your Advantage

Unlike ChatGPT (which analyzes on-demand), you can:
- **Parse once at upload time** → fast AI processing
- **Store extracted parts** → reusable across cases
- **Version parts databases** → track changes
- **Build parts index** → search across all diagrams

This makes your system more efficient for repetitive part lookups than ChatGPT's per-query analysis.
