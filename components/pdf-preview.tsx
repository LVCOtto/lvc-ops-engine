'use client';

import { useState } from 'react';
import type { RenderedPage, PdfProcessingResult } from '@/lib/pdf-processor';

interface PdfPreviewProps {
  onProcessed?: (result: PdfProcessingResult) => void;
  onAddToContext?: (result: PdfProcessingResult) => Promise<void>;
}

export default function PdfPreview({
  onProcessed,
  onAddToContext,
}: PdfPreviewProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PdfProcessingResult | null>(null);
  const [error, setError] = useState<string>('');
  const [selectedPage, setSelectedPage] = useState(0);
  const [adding, setAdding] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.type.includes('pdf')) {
      setError('Please select a PDF file');
      return;
    }

    setFile(selectedFile);
    setError('');
    setResult(null);

    // Auto-process on select
    await processPdf(selectedFile);
  };

  const processPdf = async (pdfFile: File) => {
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', pdfFile);

      const response = await fetch('/api/pdf/process', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to process PDF');
      }

      const data = await response.json() as PdfProcessingResult;
      setResult(data);
      setSelectedPage(0);
      onProcessed?.(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Processing failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToContext = async () => {
    if (!result || !onAddToContext) return;

    setAdding(true);
    try {
      await onAddToContext(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add to context';
      setError(message);
    } finally {
      setAdding(false);
    }
  };

  const currentPage = result?.renderedPages[selectedPage];

  return (
    <div className="space-y-4">
      {/* File Input */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition">
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileSelect}
          disabled={loading}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />
        <p className="mt-2 text-sm text-gray-600">
          Select a PDF to render and preview pages
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="bg-blue-50 border border-blue-200 rounded p-4 text-blue-700">
          Processing PDF... rendering pages to images
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Metadata */}
          <div className="bg-gray-50 rounded p-4 space-y-2">
            <h3 className="font-semibold text-gray-900">
              {result.filename}
            </h3>
            <p className="text-sm text-gray-600">
              Total pages: {result.totalPages} | Rendered: {result.renderedPages.length}
            </p>
            {result.metadata.title && (
              <p className="text-sm text-gray-600">Title: {result.metadata.title}</p>
            )}
            {result.errors.length > 0 && (
              <div className="text-sm text-orange-600">
                <p className="font-semibold">Errors:</p>
                {result.errors.map((err, i) => (
                  <p key={i} className="text-xs">{err}</p>
                ))}
              </div>
            )}
          </div>

          {/* Page Preview */}
          {currentPage && (
            <div className="space-y-3">
              <div className="bg-white rounded border overflow-hidden">
                <img
                  src={`data:image/jpeg;base64,${currentPage.imageBase64}`}
                  alt={`Page ${currentPage.pageNumber}`}
                  className="w-full"
                />
              </div>

              {/* Extracted Text Preview */}
              <div className="bg-gray-50 rounded p-3 max-h-32 overflow-y-auto">
                <p className="text-xs font-semibold text-gray-700 mb-1">
                  Extracted Text (first 300 characters):
                </p>
                <p className="text-xs text-gray-600">
                  {currentPage.extractedText.substring(0, 300)}
                  {currentPage.extractedText.length > 300 ? '...' : ''}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Total extracted: {currentPage.extractedText.length} characters
                </p>
              </div>
            </div>
          )}

          {/* Page Navigation */}
          {result.renderedPages.length > 1 && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setSelectedPage(Math.max(0, selectedPage - 1))
                  }
                  disabled={selectedPage === 0}
                  className="px-3 py-2 bg-gray-200 rounded disabled:opacity-50"
                >
                  Previous
                </button>
                <div className="flex-1 flex items-center justify-center text-sm text-gray-600">
                  Page {selectedPage + 1} of {result.renderedPages.length}
                </div>
                <button
                  onClick={() =>
                    setSelectedPage(
                      Math.min(
                        result.renderedPages.length - 1,
                        selectedPage + 1
                      )
                    )
                  }
                  disabled={selectedPage === result.renderedPages.length - 1}
                  className="px-3 py-2 bg-gray-200 rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>

              {/* Thumbnail strip */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {result.renderedPages.map((page, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedPage(i)}
                    className={`flex-shrink-0 rounded border-2 overflow-hidden ${
                      selectedPage === i
                        ? 'border-blue-500'
                        : 'border-gray-300'
                    }`}
                  >
                    <img
                      src={`data:image/jpeg;base64,${page.imageBase64}`}
                      alt={`Thumb ${page.pageNumber}`}
                      className="h-12 w-9 object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Add to Context Button */}
          {onAddToContext && (
            <button
              onClick={handleAddToContext}
              disabled={adding}
              className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              {adding ? 'Adding to context...' : 'Add to Context Repository'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
