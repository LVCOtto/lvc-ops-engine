import * as pdfjsLib from 'pdfjs-dist';
import { Canvas, createCanvas } from 'canvas';

// Set up the worker for pdf.js (required for parsing)
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface RenderedPage {
  pageNumber: number;
  imageBase64: string;
  width: number;
  height: number;
  extractedText: string;
  textElements: TextElement[];
}

export interface TextElement {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
}

export interface PdfProcessingResult {
  filename: string;
  totalPages: number;
  renderedPages: RenderedPage[];
  metadata: {
    title?: string;
    author?: string;
    subject?: string;
    creationDate?: string;
  };
  errors: string[];
}

/**
 * Render a PDF to high-resolution images
 * @param pdfBuffer - Buffer containing PDF file
 * @param maxPages - Maximum pages to render (default ~first 10)
 * @param scale - Render scale (2 = 2x resolution, ~192 DPI for 96 base)
 */
export async function processPdf(
  pdfBuffer: Buffer,
  options: {
    maxPages?: number;
    scale?: number;
    quality?: number;
    filename?: string;
  } = {}
): Promise<PdfProcessingResult> {
  const {
    maxPages = 10,
    scale = 2,
    quality = 0.9,
    filename = 'document.pdf',
  } = options;

  const errors: string[] = [];
  const renderedPages: RenderedPage[] = [];

  try {
    // Load PDF
    const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
    const totalPages = Math.min(pdf.numPages, maxPages);

    // Extract metadata
    const metadata = await pdf.getMetadata().catch(() => ({ info: {} }));
    const pdfMetadata = (metadata.info || {}) as Record<string, any>;

    // Render each page
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      try {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale });

        // Create canvas
        const canvas = createCanvas(viewport.width, viewport.height);
        const context = canvas.getContext('2d') as any;

        // Set white background
        context.fillStyle = 'white';
        context.fillRect(0, 0, viewport.width, viewport.height);

        // Render page to canvas
        await page.render({
          canvasContext: context,
          viewport: viewport,
        } as any).promise;

        // Convert to PNG base64
        const imageBase64 = canvas.toDataURL('image/jpeg', quality).split(',')[1];

        // Extract text
        const textContent = await page.getTextContent();
        const textElements: TextElement[] = textContent.items
          .filter((item: any) => item.str)
          .map((item: any) => ({
            text: item.str,
            x: item.transform[4],
            y: item.transform[5],
            width: item.width,
            height: item.height,
            fontSize: item.height,
          }));

        // Combine text for full-page search
        const extractedText = textContent.items
          .filter((item: any) => item.str)
          .map((item: any) => item.str)
          .join(' ');

        renderedPages.push({
          pageNumber: pageNum,
          imageBase64,
          width: viewport.width,
          height: viewport.height,
          extractedText,
          textElements,
        });
      } catch (pageError) {
        const errMsg = `Page ${pageNum}: ${pageError instanceof Error ? pageError.message : String(pageError)}`;
        errors.push(errMsg);
        console.error(errMsg);
      }
    }

    return {
      filename,
      totalPages: pdf.numPages,
      renderedPages,
      metadata: {
        title: pdfMetadata['Title'],
        author: pdfMetadata['Author'],
        subject: pdfMetadata['Subject'],
        creationDate: pdfMetadata['CreationDate'],
      },
      errors,
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    return {
      filename,
      totalPages: 0,
      renderedPages: [],
      metadata: {},
      errors: [errMsg],
    };
  }
}

/**
 * Extract text from PDF without rendering (faster for text extraction only)
 */
export async function extractPdfText(pdfBuffer: Buffer): Promise<{
  pages: Array<{
    pageNumber: number;
    text: string;
  }>;
  errors: string[];
}> {
  const pages: Array<{ pageNumber: number; text: string }> = [];
  const errors: string[] = [];

  try {
    const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      try {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const text = textContent.items
          .filter((item: any) => item.str)
          .map((item: any) => item.str)
          .join(' ');

        pages.push({ pageNumber: pageNum, text });
      } catch (pageError) {
        const errMsg = `Page ${pageNum}: ${pageError instanceof Error ? pageError.message : String(pageError)}`;
        errors.push(errMsg);
      }
    }

    return { pages, errors };
  } catch (error) {
    return {
      pages: [],
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }
}
