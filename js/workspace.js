(function () {
  function countBlocks(type) {
    return AIWorkspace.getDocuments().reduce((total, documentData) => {
      return total + (documentData.blocks || []).filter((block) => block.type === type).length;
    }, 0);
  }

  function renderMetrics() {
    const documents = AIWorkspace.getDocuments();
    const exports = AIWorkspace.getExports();
    const metrics = {
      metricDocuments: documents.length,
      metricCharts: countBlocks("chart"),
      metricImages: countBlocks("image"),
      metricExports: exports.length,
    };

    Object.entries(metrics).forEach(([id, value]) => {
      const node = document.querySelector(`#${id}`);
      if (node) node.textContent = value;
    });
  }

  function renderRecentDocuments() {
    const target = document.querySelector("#recentDocuments");
    if (!target) return;
    const documents = AIWorkspace.getDocuments();
    target.innerHTML = documents.length
      ? documents.slice(0, 6).map((documentData) => `
        <a class="recent-item" href="editor.html" data-open-document="${documentData.id}">
          <strong>${documentData.title || "Untitled document"}</strong>
          <span>${documentData.theme || "modern"} theme - ${AIWorkspace.formatDate(documentData.updatedAt)}</span>
        </a>
      `).join("")
      : `<div class="recent-item"><strong>No documents yet</strong><span>Create your first AI document from the generator.</span></div>`;

    target.querySelectorAll("[data-open-document]").forEach((link) => {
      link.addEventListener("click", () => {
        const documentData = documents.find((item) => item.id === link.dataset.openDocument);
        if (documentData) AIWorkspace.writeJson(AIWorkspace.keys.current, documentData);
      });
    });
  }

  function renderExportHistory() {
    const target = document.querySelector("#exportHistory");
    if (!target) return;
    const exports = AIWorkspace.getExports();
    target.innerHTML = exports.length
      ? exports.slice(0, 6).map((item) => `
        <div class="recent-item">
          <strong>${item.type.toUpperCase()}</strong>
          <span>${item.title} - ${AIWorkspace.formatDate(item.createdAt)}</span>
        </div>
      `).join("")
      : `<div class="recent-item"><strong>No exports yet</strong><span>PDF, DOCX, and PPTX exports appear here.</span></div>`;
  }

  function initDashboard() {
    renderMetrics();
    renderRecentDocuments();
    renderExportHistory();
  }

  document.addEventListener("DOMContentLoaded", initDashboard);
})();
