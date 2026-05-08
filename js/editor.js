(function () {
  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function blockHtml(block, index, editable) {
    const actions = editable ? `
      <div class="block-actions">
        <button type="button" data-move="${index}" data-direction="-1" aria-label="Move up" title="Move up"><i data-lucide="arrow-up"></i></button>
        <button type="button" data-move="${index}" data-direction="1" aria-label="Move down" title="Move down"><i data-lucide="arrow-down"></i></button>
        <button type="button" data-delete="${index}" aria-label="Delete block" title="Delete block"><i data-lucide="trash-2"></i></button>
      </div>
    ` : "";

    if (block.type === "hero") {
      return `
        <article class="doc-block hero-block" data-block-index="${index}">
          ${actions}
          <span class="editable-text" ${editableAttr(editable)} data-field="eyebrow">${escapeHtml(block.eyebrow || "AI brief")}</span>
          <h3 class="editable-text" ${editableAttr(editable)} data-field="title">${escapeHtml(block.title || "Untitled")}</h3>
          <p class="editable-text" ${editableAttr(editable)} data-field="subtitle">${escapeHtml(block.subtitle || "")}</p>
        </article>
      `;
    }

    if (block.type === "bullets" || block.type === "summary") {
      const items = (block.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
      return `
        <article class="doc-block" data-block-index="${index}">
          ${actions}
          <h3 class="editable-text" ${editableAttr(editable)} data-field="heading">${escapeHtml(block.heading || "Highlights")}</h3>
          <ul class="editable-text" ${editableAttr(editable)} data-field="items">${items}</ul>
        </article>
      `;
    }

    if (block.type === "stat") {
      return `
        <article class="doc-block stat-block" data-block-index="${index}">
          ${actions}
          <div>
            <span class="editable-text" ${editableAttr(editable)} data-field="label">${escapeHtml(block.label || "Metric")}</span>
            <div class="stat-value editable-text" ${editableAttr(editable)} data-field="value">${escapeHtml(block.value || "42%")}</div>
          </div>
          <p class="editable-text" ${editableAttr(editable)} data-field="caption">${escapeHtml(block.caption || "")}</p>
        </article>
      `;
    }

    if (block.type === "chart") {
      return `
        <article class="doc-block chart-card" data-block-index="${index}">
          ${actions}
          <h3 class="editable-text" ${editableAttr(editable)} data-field="heading">${escapeHtml(block.heading || "Chart")}</h3>
          <canvas data-chart-index="${index}" height="230"></canvas>
        </article>
      `;
    }

    if (block.type === "image") {
      return `
        <article class="doc-block image-prompt" data-block-index="${index}">
          ${actions}
          <span class="prompt-label">Image prompt</span>
          <h3 class="editable-text" ${editableAttr(editable)} data-field="heading">${escapeHtml(block.heading || "Generated Image")}</h3>
          <p class="editable-text" ${editableAttr(editable)} data-field="prompt">${escapeHtml(block.prompt || "")}</p>
          ${block.image ? `<img class="generated-image" src="${escapeHtml(block.image)}" alt="${escapeHtml(block.heading || "Generated document image")}">` : `<div class="image-preview">AI image preview</div>`}
          ${editable ? `<button class="primary-button image-generate-button" type="button" data-generate-image="${index}"><i data-lucide="image-plus"></i><span>Generate image</span></button>` : ""}
        </article>
      `;
    }

    return `
      <article class="doc-block" data-block-index="${index}">
        ${actions}
        <h3 class="editable-text" ${editableAttr(editable)} data-field="heading">${escapeHtml(block.heading || "Section")}</h3>
        <p class="editable-text" ${editableAttr(editable)} data-field="content">${escapeHtml(block.content || "")}</p>
      </article>
    `;
  }

  function editableAttr(editable) {
    return editable ? 'contenteditable="true" spellcheck="true" data-placeholder="Start writing"' : "";
  }

  function currentTarget() {
    return document.querySelector("#editorCanvas") || document.querySelector("#documentCanvas");
  }

  function renderDocument(documentData = AIWorkspace.getCurrentDocument()) {
    const canvas = currentTarget();
    if (!canvas || !documentData) return;

    const editable = canvas.id === "editorCanvas";
    canvas.dataset.theme = documentData.theme || "modern";
    canvas.innerHTML = (documentData.blocks || []).map((block, index) => blockHtml(block, index, editable)).join("");

    document.querySelector("#previewTitle") && (document.querySelector("#previewTitle").textContent = documentData.title || "Untitled document");
    document.querySelector("#editorTitle") && (document.querySelector("#editorTitle").textContent = documentData.title || "Untitled document");

    canvas.querySelectorAll("[data-chart-index]").forEach((chartCanvas) => {
      const block = documentData.blocks[Number(chartCanvas.dataset.chartIndex)];
      window.AIWorkspaceCharts?.renderChart(chartCanvas, block);
    });

    if (editable) {
      bindEditorEvents(canvas, documentData);
      updateInspector(documentData);
    }

    if (window.lucide) window.lucide.createIcons();
  }

  function bindEditorEvents(canvas, documentData) {
    canvas.querySelectorAll("[data-block-index]").forEach((blockNode) => {
      blockNode.addEventListener("click", () => {
        canvas.querySelectorAll(".is-selected").forEach((node) => node.classList.remove("is-selected"));
        blockNode.classList.add("is-selected");
        const index = Number(blockNode.dataset.blockIndex);
        updateSelectedBlock(documentData.blocks[index]);
      });
    });

    canvas.querySelectorAll(".editable-text").forEach((node) => {
      node.addEventListener("input", () => {
        const wrapper = node.closest("[data-block-index]");
        const index = Number(wrapper.dataset.blockIndex);
        const field = node.dataset.field;
        if (field === "items") {
          documentData.blocks[index][field] = node.innerText.split("\n").map((item) => item.replace(/^[-*]\s*/, "").trim()).filter(Boolean);
        } else {
          documentData.blocks[index][field] = node.innerText.trim();
        }
        AIWorkspace.saveDocument(documentData);
        updateInspector(documentData);
      });
    });

    canvas.querySelectorAll("[data-delete]").forEach((button) => {
      button.addEventListener("click", () => {
        documentData.blocks.splice(Number(button.dataset.delete), 1);
        AIWorkspace.saveDocument(documentData);
        renderDocument(documentData);
      });
    });

    canvas.querySelectorAll("[data-move]").forEach((button) => {
      button.addEventListener("click", () => {
        const from = Number(button.dataset.move);
        const to = from + Number(button.dataset.direction);
        if (to < 0 || to >= documentData.blocks.length) return;
        const [block] = documentData.blocks.splice(from, 1);
        documentData.blocks.splice(to, 0, block);
        AIWorkspace.saveDocument(documentData);
        renderDocument(documentData);
      });
    });

    canvas.querySelectorAll("[data-generate-image]").forEach((button) => {
      button.addEventListener("click", () => generateImageForBlock(Number(button.dataset.generateImage), documentData, button));
    });
  }

  async function generateImageForBlock(index, documentData, button) {
    const block = documentData.blocks[index];
    if (!block || block.type !== "image") return;
    AIWorkspace.setLoading(button.closest(".doc-block"), true);
    try {
      const response = await AIWorkspace.api("/images/generate", {
        method: "POST",
        body: JSON.stringify({ prompt: block.prompt, style: documentData.theme || "modern editorial" }),
      });
      const payload = await response.json();
      block.image = payload.image;
      AIWorkspace.saveDocument(documentData);
      renderDocument(documentData);
      AIWorkspace.showStatus("Image generated for this document block.", "success");
    } catch (error) {
      AIWorkspace.showStatus(`Image generation unavailable: ${error.message}`, "info");
    } finally {
      AIWorkspace.setLoading(button.closest(".doc-block"), false);
    }
  }

  function addBlock(type) {
    const documentData = AIWorkspace.getCurrentDocument() || AIWorkspaceAI.localGenerate({
      topic: "Untitled AI document",
      style: "modern",
      pages: 3,
      tone: "professional",
    });
    const blocks = documentData.blocks || [];
    const newBlocks = {
      paragraph: { type: "paragraph", heading: "New section", content: "Add a focused paragraph here." },
      bullets: { type: "bullets", heading: "Key points", items: ["First point", "Second point", "Third point"] },
      chart: { type: "chart", heading: "New analytics chart", chartType: "line", labels: ["A", "B", "C"], data: [18, 42, 67] },
      image: { type: "image", heading: "Image prompt", prompt: "Premium workspace illustration with glass interface and data panels" },
    };
    blocks.push(newBlocks[type]);
    documentData.blocks = blocks;
    const saved = AIWorkspace.saveDocument(documentData);
    renderDocument(saved);
  }

  function addChart(chartType) {
    const documentData = AIWorkspace.getCurrentDocument() || AIWorkspaceAI.localGenerate({
      topic: "Untitled AI document",
      style: "modern",
      pages: 3,
      tone: "professional",
    });
    documentData.blocks = documentData.blocks || [];
    documentData.blocks.push({
      type: "chart",
      heading: `${chartType.charAt(0).toUpperCase()}${chartType.slice(1)} analytics`,
      chartType,
      labels: chartType === "pie" ? ["Product", "Sales", "Ops", "Support"] : ["Q1", "Q2", "Q3", "Q4"],
      data: chartType === "pie" ? [32, 24, 21, 23] : [22, 41, 64, 82],
    });
    const saved = AIWorkspace.saveDocument(documentData);
    renderDocument(saved);
  }

  function switchStudioPanel(panelName) {
    document.querySelectorAll("[data-studio-panel]").forEach((button) => {
      button.classList.toggle("active", button.dataset.studioPanel === panelName);
    });
    document.querySelectorAll("[data-panel-content]").forEach((panel) => {
      panel.classList.toggle("active", panel.dataset.panelContent === panelName);
    });
  }

  function applyTheme(theme) {
    const documentData = AIWorkspace.getCurrentDocument();
    if (!documentData) return;
    documentData.theme = theme;
    const styleInput = document.querySelector("#editorStyle");
    if (styleInput) styleInput.value = theme;
    const saved = AIWorkspace.saveDocument(documentData);
    renderDocument(saved);
  }

  function updateSelectedBlock(block) {
    const name = document.querySelector("#selectedBlockName");
    const hint = document.querySelector("#selectedBlockHint");
    if (!name || !hint || !block) return;
    name.textContent = `${block.type || "document"} block`;
    hint.textContent = block.heading || block.title || block.label || "Edit text directly on the artboard.";
  }

  function updateInspector(documentData) {
    const blocks = documentData.blocks || [];
    const counts = {
      inspectorBlockCount: blocks.length,
      inspectorChartCount: blocks.filter((block) => block.type === "chart").length,
      inspectorImageCount: blocks.filter((block) => block.type === "image").length,
    };
    Object.entries(counts).forEach(([id, value]) => {
      const node = document.querySelector(`#${id}`);
      if (node) node.textContent = value;
    });
  }

  function initStudioControls() {
    document.querySelectorAll("[data-studio-panel]").forEach((button) => {
      button.addEventListener("click", () => switchStudioPanel(button.dataset.studioPanel));
    });

    document.querySelectorAll("[data-studio-theme]").forEach((button) => {
      button.addEventListener("click", () => applyTheme(button.dataset.studioTheme));
    });

    document.querySelectorAll("[data-add-chart]").forEach((button) => {
      button.addEventListener("click", () => addChart(button.dataset.addChart));
    });

    const zoomSlider = document.querySelector("#zoomSlider");
    const zoomLabel = document.querySelector("#zoomLabel");
    zoomSlider?.addEventListener("input", () => {
      const zoom = Number(zoomSlider.value);
      document.documentElement.style.setProperty("--editor-zoom", `${zoom / 100}`);
      if (zoomLabel) zoomLabel.textContent = `${zoom}%`;
    });
  }

  function initEditor() {
    if (document.querySelector("#editorCanvas")) {
      const current = AIWorkspace.getCurrentDocument() || AIWorkspace.saveDocument(AIWorkspaceAI.localGenerate({
        topic: "Autonomous AI workspaces for product teams",
        style: "modern",
        pages: 5,
        tone: "professional",
      }));
      renderDocument(current);
      document.querySelectorAll("[data-add-block]").forEach((button) => {
        button.addEventListener("click", () => addBlock(button.dataset.addBlock));
      });
      document.querySelector("#syncButton")?.addEventListener("click", () => {
        AIWorkspace.showStatus("Realtime sync hooks are ready for Supabase channels.", "info");
      });
      initStudioControls();
    }

    if (document.querySelector("#documentCanvas") && AIWorkspace.getCurrentDocument()) {
      renderDocument(AIWorkspace.getCurrentDocument());
    }
  }

  document.addEventListener("DOMContentLoaded", initEditor);
  window.AIWorkspaceEditor = { renderDocument, addBlock, addChart, generateImageForBlock };
})();
