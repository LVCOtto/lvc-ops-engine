import { NextRequest, NextResponse } from 'next/server';
import { processPdf, PdfProcessingResult } from '@/lib/pdf-processor';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    if (!file.type.includes('pdf')) {
      return NextResponse.json(
        { error: 'File must be a PDF' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Get processing options from query params or body
    const maxPages = parseInt(request.nextUrl.searchParams.get('maxPages') || '10');
    const scale = parseInt(request.nextUrl.searchParams.get('scale') || '2');
    const quality = parseFloat(request.nextUrl.searchParams.get('quality') || '0.9');

    // Process PDF
    const result = await processPdf(buffer, {
      maxPages,
      scale,
      quality,
      filename: file.name,
    });

    // Return rendering results
    return NextResponse.json(result);
  } catch (error) {
    console.error('PDF processing error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'PDF processing failed',
      },
      { status: 500 }
    );
  }
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '50mb',
    },
  },
};
