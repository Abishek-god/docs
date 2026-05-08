(function () {
  const templates = [
    {
      id: "modern",
      name: "Modern",
      accent: "#8b5cf6",
      description: "Executive glass layouts with bold metrics, narrative sections, and crisp chart cards.",
    },
    {
      id: "corporate",
      name: "Corporate",
      accent: "#0ea5e9",
      description: "Board-ready reports with conservative hierarchy, decision blocks, and clean analytics.",
    },
    {
      id: "futuristic",
      name: "Futuristic",
      accent: "#22d3ee",
      description: "High-energy AI briefs with neon panels, trend charts, and cinematic image prompts.",
    },
    {
      id: "minimal",
      name: "Minimal",
      accent: "#f8fafc",
      description: "Focused editorial documents with calm spacing, restrained sections, and readable prose.",
    },
    {
      id: "startup",
      name: "Startup",
      accent: "#fb7185",
      description: "Pitch-ready storytelling with market sizing, traction metrics, and product positioning.",
    },
    {
      id: "academic",
      name: "Academic",
      accent: "#a3e635",
      description: "Research-style reports with abstracts, evidence summaries, and structured findings.",
    },
  ];

  function templateCard(template) {
    return `
      <article class="template-card" data-template-card="${template.id}">
        <div class="template-preview" style="border-top: 4px solid ${template.accent}">
          <span class="template-line short" style="background:${template.accent}"></span>
          <span class="template-line"></span>
          <span class="template-line medium"></span>
          <span class="template-line"></span>
        </div>
        <div>
          <h2>${template.name}</h2>
          <p>${template.description}</p>
        </div>
        <button class="primary-button" data-template="${template.id}">
          <i data-lucide="sparkles"></i>
          <span>Use ${template.name}</span>
        </button>
      </article>
    `;
  }

  function renderTemplates() {
    const grid = document.querySelector("#templateGrid");
    if (grid) {
      grid.innerHTML = templates.map(templateCard).join("");
    }

    const strip = document.querySelector("#dashboardTemplates");
    if (strip) {
      strip.innerHTML = templates.slice(0, 3).map((template) => `
        <div class="template-mini">
          <span style="background:${template.accent}"></span>
          <strong>${template.name}</strong>
          <p>${template.description.split(".")[0]}.</p>
        </div>
      `).join("");
    }

    document.querySelectorAll("[data-template]").forEach((button) => {
      button.addEventListener("click", () => {
        const style = button.dataset.template;
        const styleInputs = document.querySelectorAll("#styleInput, #editorStyle");
        styleInputs.forEach((input) => {
          input.value = style;
        });
        if (document.body.dataset.page === "templates") {
          localStorage.setItem("AI_WORKSPACE_SELECTED_TEMPLATE", style);
          window.location.href = "index.html";
        }
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }

  document.addEventListener("DOMContentLoaded", renderTemplates);
  window.AIWorkspaceTemplates = { templates, renderTemplates };
})();
