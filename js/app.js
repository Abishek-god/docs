(function () {
  const config = {
    API_BASE_URL: localStorage.getItem("AI_WORKSPACE_API_BASE") || window.AI_WORKSPACE_CONFIG?.API_BASE_URL || "http://localhost:8000/api",
    SUPABASE_URL: localStorage.getItem("AI_WORKSPACE_SUPABASE_URL") || window.AI_WORKSPACE_CONFIG?.SUPABASE_URL || "https://mrnvxpxzpkfkxnpxnvrp.supabase.co",
    SUPABASE_ANON_KEY: localStorage.getItem("AI_WORKSPACE_SUPABASE_ANON_KEY") || window.AI_WORKSPACE_CONFIG?.SUPABASE_ANON_KEY || "sb_publishable_XSfh4pyfplkNTCbJxNX8hA_HzIAYmmZ",
  };

  const keys = {
    documents: "AI_WORKSPACE_DOCUMENTS",
    current: "AI_WORKSPACE_CURRENT_DOCUMENT",
    exports: "AI_WORKSPACE_EXPORTS",
    user: "AI_WORKSPACE_USER",
  };

  function readJson(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (_error) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  async function api(path, options = {}) {
    const response = await fetch(`${config.API_BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });

    if (!response.ok) {
      let message = `Request failed with ${response.status}`;
      try {
        const payload = await response.json();
        message = payload.message || payload.error || message;
      } catch (_error) {
        message = response.statusText || message;
      }
      throw new Error(message);
    }

    return response;
  }

  function saveDocument(document) {
    const savedDocument = {
      ...document,
      id: document.id || crypto.randomUUID(),
      updatedAt: new Date().toISOString(),
    };
    const documents = readJson(keys.documents, []);
    const nextDocuments = [savedDocument, ...documents.filter((item) => item.id !== savedDocument.id)].slice(0, 24);
    writeJson(keys.documents, nextDocuments);
    writeJson(keys.current, savedDocument);
    return savedDocument;
  }

  function getCurrentDocument() {
    return readJson(keys.current, null);
  }

  function getDocuments() {
    return readJson(keys.documents, []);
  }

  function recordExport(type, title) {
    const exports = readJson(keys.exports, []);
    const item = { id: crypto.randomUUID(), type, title, createdAt: new Date().toISOString() };
    writeJson(keys.exports, [item, ...exports].slice(0, 24));
    return item;
  }

  function getExports() {
    return readJson(keys.exports, []);
  }

  function setLoading(element, state) {
    if (!element) return;
    element.classList.toggle("is-loading", state);
    element.querySelectorAll("button, input, select, textarea").forEach((control) => {
      control.disabled = state;
    });
  }

  function showStatus(message, tone = "info") {
    let status = document.querySelector("#authMessage") || document.querySelector("#workspaceStatus");
    if (!status) {
      status = document.createElement("p");
      status.id = "workspaceStatus";
      status.className = "status-message";
      document.body.appendChild(status);
    }
    status.textContent = message;
    status.dataset.tone = tone;
  }

  function formatDate(value) {
    if (!value) return "Just now";
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  });

  window.AIWorkspace = {
    config,
    keys,
    api,
    readJson,
    writeJson,
    saveDocument,
    getCurrentDocument,
    getDocuments,
    recordExport,
    getExports,
    setLoading,
    showStatus,
    formatDate,
  };
})();
