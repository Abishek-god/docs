(function () {
  async function exportDocument(type) {
    const documentData = AIWorkspace.getCurrentDocument();
    if (!documentData) {
      AIWorkspace.showStatus("Generate a document before exporting.", "error");
      return;
    }

    try {
      const response = await fetch(`${AIWorkspace.config.API_BASE_URL}/export/${type}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(documentData),
      });

      if (!response.ok) {
        throw new Error(`Export failed with ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${slug(documentData.title)}.${type}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      AIWorkspace.recordExport(type, documentData.title);
      AIWorkspace.showStatus(`${type.toUpperCase()} export created.`, "success");
    } catch (error) {
      AIWorkspace.recordExport(`${type}-queued`, documentData.title);
      AIWorkspace.showStatus(`Export queued locally: ${error.message}`, "info");
    }
  }

  function slug(value) {
    return String(value || "ai-workspace-document").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  function initExports() {
    document.querySelectorAll("[data-export]").forEach((button) => {
      button.addEventListener("click", () => exportDocument(button.dataset.export));
    });
  }

  document.addEventListener("DOMContentLoaded", initExports);
  window.AIWorkspaceExport = { exportDocument };
})();
