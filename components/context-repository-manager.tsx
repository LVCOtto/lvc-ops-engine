"use client";

import { useState, useEffect } from "react";
import { ContextModule, contextModuleTypeDescriptions } from "@/core/context-types";

type ContextModuleType = "text" | "file-reference" | "custom";

interface ContextRepositoryManagerProps {}

export default function ContextRepositoryManager({}: ContextRepositoryManagerProps) {
  const [modules, setModules] = useState<ContextModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state for new module
  const [formData, setFormData] = useState({
    title: "",
    type: "text" as ContextModuleType,
    description: "",
    content: "",
    fileUrl: "",
  });

  // Folder state
  const [folderFiles, setFolderFiles] = useState<Array<{ name: string; content: string; size: number; isPdf?: boolean; pdfFile?: File }>>([]);
  const [folderMode, setFolderMode] = useState<"combined" | "individual" | "index">("index");
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [pdfIndexMode, setPdfIndexMode] = useState<"names-only" | "with-hints">("names-only");
  const [processingPdfs, setProcessingPdfs] = useState(false);
  const [pdfProgress, setPdfProgress] = useState({ current: 0, total: 0 });

  // Handle local file selection
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      setFormData((prev) => ({
        ...prev,
        title: prev.title || file.name,
        description: prev.description || `Local file: ${file.name}`,
        content: content,
        fileUrl: file.name,
        type: "text",
      }));
      setError(null);
    } catch (err) {
      setError("Failed to read file. Ensure it's a text-based file (txt, md, csv, json, etc.)");
    }
  };

  // Handle folder selection
  const handleFolderSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const textExtensions = [".txt", ".md", ".csv", ".json", ".log", ".xml", ".yaml", ".yml"];
    const pdfExtension = ".pdf";
    const fileArray: Array<{ name: string; content: string; size: number; isPdf?: boolean; pdfFile?: File }> = [];
    const pdfFiles: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const hasTextExtension = textExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
        const isPdf = file.name.toLowerCase().endsWith(pdfExtension);
        
        if (hasTextExtension) {
          const content = await file.text();
          fileArray.push({
            name: file.name,
            content: content,
            size: file.size,
            isPdf: false,
          });
        } else if (isPdf) {
          pdfFiles.push(file.name);
          fileArray.push({
            name: file.name,
            content: "", // PDF content can't be easily extracted in browser
            size: file.size,
            isPdf: true,
            pdfFile: file, // Store the File object for later processing
          });
        }
      }

      if (fileArray.length === 0) {
        setError("No files found in folder. Supported: .txt, .md, .csv, .json, .log, .xml, .yaml, .pdf");
        return;
      }

      setFolderFiles(fileArray);
      setSelectedFiles(new Set(fileArray.map(f => f.name)));
      if (pdfFiles.length > 0) {
        setFolderMode("index");
      } else {
        setFolderMode("combined");
      }
      setError(null);
    } catch (err) {
      setError("Failed to read folder. Check file permissions or try a different folder.");
    }
  };

  // Load modules
  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/modules/missing-part-numbers/context-repository");
      const data = await response.json();
      if (data.ok && data.modules) {
        setModules(data.modules);
      }
    } catch (err) {
      setError("Failed to load context modules");
    } finally {
      setLoading(false);
    }
  };

  const processPdfFiles = async (pdfFilesToProcess: Array<{ name: string; pdfFile: File }>) => {
    const results: Array<{ filename: string; rendered: any }> = [];
    setPdfProgress({ current: 0, total: pdfFilesToProcess.length });

    for (let i = 0; i < pdfFilesToProcess.length; i++) {
      const { name, pdfFile } = pdfFilesToProcess[i];
      try {
        const formData = new FormData();
        formData.append("file", pdfFile);

        const response = await fetch("/api/pdf/process", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          console.warn(`Failed to process PDF: ${name}`);
          continue;
        }

        const data = await response.json();
        results.push({ filename: name, rendered: data });
        setPdfProgress({ current: i + 1, total: pdfFilesToProcess.length });
      } catch (err) {
        console.error(`Error processing PDF ${name}:`, err);
      }
    }

    return results;
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Handle folder upload
    if (folderFiles.length > 0 && selectedFiles.size > 0) {
      const selectedFilesList = Array.from(selectedFiles);
      const filesToAdd = folderFiles.filter(f => selectedFilesList.includes(f.name));
      const textFiles = filesToAdd.filter(f => !f.isPdf);
      const pdfFiles = filesToAdd.filter(f => f.isPdf);

      try {
        if (folderMode === "index") {
          // Process PDFs first
          let renderedDiagrams: any[] = [];
          if (pdfFiles.length > 0) {
            setProcessingPdfs(true);
            const pdfFilesWithData = pdfFiles
              .filter(f => f.pdfFile)
              .map(f => ({ name: f.name, pdfFile: f.pdfFile! }));
            
            const processingResults = await processPdfFiles(pdfFilesWithData);
            renderedDiagrams = processingResults.map(r => r.rendered);
            setProcessingPdfs(false);
          }

          // Create index module with PDF references and hints
          let indexContent = "";
          
          if (pdfFiles.length > 0) {
            indexContent += `## Part Diagrams & Documentation (${pdfFiles.length} files)\n\n`;
            indexContent += "Available diagrams and parts lists:\n";
            pdfFiles.forEach((file, idx) => {
              const nameWithoutExt = file.name.replace(/\.pdf$/i, "");
              const renderedInfo = renderedDiagrams[idx];
              const pageCount = renderedInfo?.renderedPages?.length || 0;
              indexContent += `- **${nameWithoutExt}**: ${file.name} (${(file.size / 1024).toFixed(1)} KB, ${pageCount} pages)\n`;
            });
            indexContent += "\nRefer to these diagrams by name when identifying part numbers.\n";
          }

          if (textFiles.length > 0) {
            if (pdfFiles.length > 0) indexContent += "\n---\n\n";
            indexContent += `## Supporting Documentation (${textFiles.length} files)\n\n`;
            textFiles.forEach(file => {
              if (pdfIndexMode === "with-hints") {
                indexContent += `\n### ${file.name}\n${file.content.substring(0, 300)}...\n`;
              } else {
                indexContent += `- ${file.name}\n`;
              }
            });
          }

          const modulePayload = {
            action: "add",
            module: {
              title: formData.title || `Parts & Documentation Index`,
              type: "text",
              description: formData.description || `Index of ${pdfFiles.length} diagrams + ${textFiles.length} docs. Refer to diagrams by name when needed.`,
              content: indexContent,
              fileUrl: "",
              diagrams: renderedDiagrams, // Store rendered diagram data
            },
          };

          const response = await fetch("/api/modules/missing-part-numbers/context-repository", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(modulePayload),
          });

          const data = await response.json();
          if (!response.ok || !data.ok) {
            setError(data.message || "Failed to add module");
            return;
          }
        } else if (folderMode === "combined") {
          // Create single combined module (text files only)
          const combinedContent = textFiles
            .map(f => `## ${f.name}\n\n${f.content}`)
            .join("\n\n---\n\n");

          const response = await fetch("/api/modules/missing-part-numbers/context-repository", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "add",
              module: {
                title: formData.title || `Folder: ${textFiles.length} files`,
                type: "text",
                description: formData.description || `Combined content from ${textFiles.length} text files`,
                content: combinedContent,
                fileUrl: "",
              },
            }),
          });

          const data = await response.json();
          if (!response.ok || !data.ok) {
            setError(data.message || "Failed to add module");
            return;
          }
        } else {
          // Create individual modules for each text file
          for (const file of textFiles) {
            const response = await fetch("/api/modules/missing-part-numbers/context-repository", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "add",
                module: {
                  title: file.name,
                  type: "text",
                  description: `From folder: ${file.name}`,
                  content: file.content,
                  fileUrl: file.name,
                },
              }),
            });

            const data = await response.json();
            if (!response.ok || !data.ok) {
              setError(data.message || `Failed to add module for ${file.name}`);
              return;
            }
          }
        }

        setSuccess(true);
        setFormData({
          title: "",
          type: "text",
          description: "",
          content: "",
          fileUrl: "",
        });
        setFolderFiles([]);
        setSelectedFiles(new Set());
        await loadModules();
        setTimeout(() => setSuccess(false), 3000);
      } catch (err) {
        setError("Network error adding modules");
      }
      return;
    }

    if (!formData.title) {
      setError("Title is required");
      return;
    }

    if (formData.type === "text" && !formData.content.trim()) {
      setError("Content is required for text modules");
      return;
    }

    if (formData.type === "file-reference" && !formData.fileUrl.trim() && !formData.content.trim()) {
      setError("Either upload a file or provide a file URL/path");
      return;
    }

    try {
      const response = await fetch("/api/modules/missing-part-numbers/context-repository", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add",
          module: {
            title: formData.title,
            type: formData.type,
            description: formData.description,
            content: formData.content,
            fileUrl: formData.fileUrl,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.message || "Failed to add module");
        return;
      }

      setSuccess(true);
      setFormData({
        title: "",
        type: "text",
        description: "",
        content: "",
        fileUrl: "",
      });
      await loadModules();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Network error adding module");
    }
  };

  const handleDeleteModule = async (id: string) => {
    if (!confirm("Delete this context module?")) return;

    try {
      const response = await fetch("/api/modules/missing-part-numbers/context-repository", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          id,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.message || "Failed to delete module");
        return;
      }

      await loadModules();
    } catch (err) {
      setError("Network error deleting module");
    }
  };

  const handleToggleModule = async (id: string, currentEnabled: boolean) => {
    try {
      const response = await fetch("/api/modules/missing-part-numbers/context-repository", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle",
          id,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.message || "Failed to toggle module");
        return;
      }

      await loadModules();
    } catch (err) {
      setError("Network error toggling module");
    }
  };

  return (
    <div className="space-y-6">
      {/* Add New Module Form */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h4 className="font-semibold text-slate-900 mb-4">Add Context Module</h4>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-green-700 mb-4">
            ✓ Context module added successfully
          </div>
        )}

        <form onSubmit={handleAddModule} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Module Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="e.g., 'Common LINDHAUS Issues', 'Mobile Service Guide'"
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                Module Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    type: e.target.value as ContextModuleType,
                  }))
                }
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              >
                <option value="text">Text</option>
                <option value="file-reference">File Reference</option>
                <option value="custom">Custom</option>
              </select>
              <p className="mt-1 text-xs text-slate-600">
                {contextModuleTypeDescriptions[formData.type]}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                Description (Optional)
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Brief description of this module"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              />
            </div>
          </div>

          {(formData.type === "text" || formData.type === "custom") && (
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                Content *
              </label>
              <textarea
                value={formData.content}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, content: e.target.value }))
                }
                placeholder={
                  formData.type === "text"
                    ? "Enter the context guidance (will be included in all AI analyses)..."
                    : "Enter custom structured context..."
                }
                rows={5}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              />
            </div>
          )}

          {formData.type === "file-reference" && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Select Single File
                  </label>
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    accept=".txt,.md,.csv,.json,.pdf,.doc,.docx"
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                  <p className="mt-1 text-xs text-slate-600">
                    Upload one file (.txt, .md, .csv, .json, etc.)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Select Folder
                  </label>
                  <input
                    type="file"
                    onChange={handleFolderSelect}
                    // @ts-ignore - webkitdirectory is supported but not in TypeScript
                    webkitdirectory="true"
                    directory="true"
                    multiple
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                  <p className="mt-1 text-xs text-slate-600">
                    Select a folder to read all files (text, CSVs, PDFs, etc.)
                  </p>
                </div>
              </div>

              {folderFiles.length > 0 && (
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-medium text-slate-900">
                      Found {folderFiles.length} file{folderFiles.length !== 1 ? "s" : ""} ({folderFiles.filter(f => f.isPdf).length} PDFs)
                    </h5>
                    <button
                      type="button"
                      onClick={() => {
                        setFolderFiles([]);
                        setSelectedFiles(new Set());
                      }}
                      className="text-sm text-blue-600 hover:text-blue-700 underline"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="space-y-2 max-h-40 overflow-y-auto mb-3">
                    {folderFiles.map((file) => (
                      <label key={file.name} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedFiles.has(file.name)}
                          onChange={(e) => {
                            const newSelected = new Set(selectedFiles);
                            if (e.target.checked) {
                              newSelected.add(file.name);
                            } else {
                              newSelected.delete(file.name);
                            }
                            setSelectedFiles(newSelected);
                          }}
                          className="rounded"
                        />
                        <span className="text-sm text-slate-700 flex-1 truncate">
                          {file.name}
                        </span>
                        {file.isPdf && (
                          <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded font-medium">PDF</span>
                        )}
                        <span className="text-xs text-slate-500">
                          {(file.size / 1024).toFixed(1)} KB
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="bg-white rounded p-3 mb-3 space-y-3">
                    <label className="block text-sm font-medium text-slate-900">
                      Import Mode
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={folderMode === "index"}
                          onChange={() => setFolderMode("index")}
                          className="mt-1"
                        />
                        <div>
                          <span className="text-sm font-medium text-slate-900">
                            Create Index (Recommended for PDFs)
                          </span>
                          <p className="text-xs text-slate-600 mt-1">
                            Creates a unified index listing all files with references
                          </p>
                        </div>
                      </label>
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={folderMode === "combined"}
                          onChange={() => setFolderMode("combined")}
                          className="mt-1"
                        />
                        <div>
                          <span className="text-sm font-medium text-slate-900">
                            Combined (Text Files Only)
                          </span>
                          <p className="text-xs text-slate-600 mt-1">
                            Merges all text files into one module (PDFs skipped)
                          </p>
                        </div>
                      </label>
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={folderMode === "individual"}
                          onChange={() => setFolderMode("individual")}
                          className="mt-1"
                        />
                        <div>
                          <span className="text-sm font-medium text-slate-900">
                            Individual Modules (Text Files Only)
                          </span>
                          <p className="text-xs text-slate-600 mt-1">
                            Each text file becomes a separate module (PDFs skipped)
                          </p>
                        </div>
                      </label>
                    </div>

                    {folderMode === "index" && folderFiles && folderFiles.some(f => f.isPdf) && (
                      <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                        <p className="text-xs font-medium text-amber-900 mb-2">📄 How PDF Indexing Works</p>
                        <ul className="text-xs text-amber-800 space-y-1">
                          <li>• PDF file names are catalogued as references (content can't be extracted)</li>
                          <li>• AI knows which diagrams exist and their names</li>
                          <li>• When analyzing cases, AI can mention relevant diagrams by name</li>
                          <li>• You'll look up the actual diagram in the PDF manually or with file viewer</li>
                        </ul>
                      </div>
                    )}
                    {folderMode === "index" && folderFiles && folderFiles.some(f => f.isPdf) && (
                      <div className="border-t border-slate-200 pt-3 mt-3">
                        <label className="block text-xs font-medium text-slate-900 mb-2">
                          PDF Index Details
                        </label>
                        <div className="flex gap-3">
                          <label className="flex items-center gap-2 cursor-pointer text-xs">
                            <input
                              type="radio"
                              checked={pdfIndexMode === "names-only"}
                              onChange={() => setPdfIndexMode("names-only")}
                              className="rounded"
                            />
                            <span>Names only</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer text-xs">
                            <input
                              type="radio"
                              checked={pdfIndexMode === "with-hints"}
                              onChange={() => setPdfIndexMode("with-hints")}
                              className="rounded"
                            />
                            <span>With text snippets</span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Or Paste File URL
                </label>
                <input
                  type="text"
                  value={formData.fileUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, fileUrl: e.target.value }))
                  }
                  placeholder="https://docs.example.com/manual or file:///C:/documents/guide.txt"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                />
                <p className="mt-1 text-xs text-slate-600">
                  For external URLs or file:// paths - reference only, content not read
                </p>
              </div>
            </div>
          )}

          {processingPdfs && (
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm font-medium text-blue-900">
                  Processing PDFs ({pdfProgress.current}/{pdfProgress.total})
                </span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-600 h-full transition-all"
                  style={{
                    width: `${pdfProgress.total > 0 ? (pdfProgress.current / pdfProgress.total) * 100 : 0}%`,
                  }}
                ></div>
              </div>
              <p className="text-xs text-blue-800 mt-2">
                Rendering diagrams... this may take a moment depending on file size
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={processingPdfs}
            className="inline-flex rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add Module
          </button>
        </form>
      </div>

      {/* Context Modules List */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h4 className="font-semibold text-slate-900 mb-4">Global Context Repository</h4>

        {loading ? (
          <p className="text-slate-600">Loading modules...</p>
        ) : modules.length === 0 ? (
          <p className="text-slate-600 italic">
            No context modules yet. Add one to improve AI analysis across all cases.
          </p>
        ) : (
          <div className="space-y-3">
            {modules.map((module) => (
              <div
                key={module.id}
                className={`rounded-lg border-2 p-4 ${
                  module.enabled
                    ? "border-blue-200 bg-blue-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h5 className="font-medium text-slate-900">{module.title}</h5>
                      <span className="inline-block px-2 py-1 rounded bg-slate-200 text-xs text-slate-700">
                        {module.type}
                      </span>
                      {module.enabled ? (
                        <span className="inline-block px-2 py-1 rounded bg-green-200 text-xs text-green-700">
                          ✓ Enabled
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-1 rounded bg-gray-200 text-xs text-gray-700">
                          Disabled
                        </span>
                      )}
                    </div>
                    {module.description && (
                      <p className="text-sm text-slate-600 mb-2">
                        {module.description}
                      </p>
                    )}
                    {module.content && (
                      <div className="mt-2 p-2 rounded bg-white border border-slate-200 text-xs text-slate-700 max-h-32 overflow-y-auto">
                        <pre className="whitespace-pre-wrap break-words">
                          {module.content}
                        </pre>
                      </div>
                    )}
                    {module.fileUrl && (
                      <p className="text-xs text-slate-600 mt-2">
                        📄 <span className="font-mono">{module.fileUrl}</span>
                      </p>
                    )}
                    <p className="text-xs text-slate-500 mt-2">
                      Updated: {new Date(module.updatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() =>
                        handleToggleModule(module.id, module.enabled)
                      }
                      className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                        module.enabled
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : "bg-gray-400 text-white hover:bg-gray-500"
                      }`}
                    >
                      {module.enabled ? "Disable" : "Enable"}
                    </button>
                    <button
                      onClick={() => handleDeleteModule(module.id)}
                      className="rounded px-3 py-1 text-xs font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm text-slate-700">
          <strong>How it works:</strong> All enabled context modules in this repository are
          automatically included in the AI prompt for every case analyzed. Add general guidance,
          common knowledge, or reference materials that help improve part number recommendations
          across all cases.
        </p>
      </div>
    </div>
  );
}
