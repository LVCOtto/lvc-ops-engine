import PdfPreview from '@/components/pdf-preview';

export default function PdfTestPage() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">PDF Rendering Test</h1>
        <p className="text-gray-600">
          Upload a PDF to preview rendered pages and extracted text. This tests the visual-first parts diagram reading layer.
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <PdfPreview
          onProcessed={(result) => {
            console.log('PDF processed:', result);
          }}
        />
      </div>

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="font-semibold text-blue-900 mb-3">How it works:</h2>
        <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
          <li>Upload a parts diagram PDF</li>
          <li>System renders each page to a high-resolution image (2x scale)</li>
          <li>Extracted text from PDF structure is shown for reference</li>
          <li>Visual diagram reading happens here: callout numbers, arrows, positions</li>
          <li>These rendered images will be sent to Vision API for diagram analysis</li>
        </ol>
      </div>

      <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-6">
        <h2 className="font-semibold text-amber-900 mb-3">Next steps:</h2>
        <ul className="text-sm text-amber-800 space-y-2 list-disc list-inside">
          <li>Once rendered, you can manually read the diagram visually</li>
          <li>Share callout information and part numbers</li>
          <li>System will match visual callouts to parts list rows</li>
          <li>Later: OpenAI Vision API will automate visual reading</li>
        </ul>
      </div>
    </div>
  );
}
