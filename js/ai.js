(function () {
  function collectBrief(form) {
    const data = new FormData(form);
    return {
      topic: String(data.get("topic") || "").trim(),
      style: String(data.get("style") || "modern").trim(),
      pages: Number(data.get("pages") || 5),
      tone: String(data.get("tone") || "professional").trim(),
    };
  }

  async function generateDocument(brief) {
    try {
      const response = await AIWorkspace.api("/generate/document", {
        method: "POST",
        body: JSON.stringify(brief),
      });
      return await response.json();
    } catch (error) {
      AIWorkspace.showStatus(`Using local AI preview: ${error.message}`, "info");
      return localGenerate(brief);
    }
  }

  function localGenerate(brief) {
    const title = brief.topic.replace(/\s+/g, " ").trim() || "AI Workspace Strategy";
    return {
      id: crypto.randomUUID(),
      title,
      theme: brief.style,
      summary: `A ${brief.tone} document about ${title}.`,
      blocks: [
        {
          type: "hero",
          eyebrow: `${brief.style} intelligence brief`,
          title,
          subtitle: `A ${brief.pages || 5}-page workspace document with AI writing, visuals, charts, and export-ready structure.`,
        },
        {
          type: "paragraph",
          heading: "Executive Context",
          content: `${title} is moving from experimental workflow to operating layer. Teams need a shared workspace where research, writing, design, analytics, and export can happen in one governed flow.`,
        },
        {
          type: "bullets",
          heading: "Strategic Priorities",
          items: [
            "Turn source notes into polished sections with repeatable templates.",
            "Blend narrative, metrics, and visuals so leaders can scan decisions quickly.",
            "Connect exports to review, approval, and version history.",
            "Prepare collaboration hooks for realtime editing and team workspaces.",
          ],
        },
        {
          type: "stat",
          label: "Drafting cycle reduction",
          value: `${Math.min(72, 28 + Number(brief.pages || 5) * 4)}%`,
          caption: "Estimated lift when AI handles first drafts, formatting, and visual scaffolding.",
        },
        {
          type: "chart",
          heading: "Adoption by Workflow",
          chartType: "bar",
          labels: ["Research", "Drafting", "Design", "Exports"],
          data: [38, 64, 52, 71],
        },
        {
          type: "image",
          heading: "Cover Image Prompt",
          prompt: `Premium AI workspace cover for ${title}, dark glass interface, luminous charts, editorial SaaS design`,
        },
        {
          type: "summary",
          heading: "Executive Summary",
          items: [
            "The platform should combine structured generation with editable document blocks.",
            "Charts, image prompts, and export APIs make the system useful beyond plain text.",
            "Supabase and realtime-ready data models create a practical path to collaboration.",
          ],
        },
      ],
    };
  }

  async function handleGenerate(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const brief = collectBrief(form);
    if (!brief.topic || brief.topic.length < 3) {
      AIWorkspace.showStatus("Enter a topic with at least 3 characters.", "error");
      return;
    }

    AIWorkspace.setLoading(form, true);
    try {
      const documentData = await generateDocument(brief);
      const saved = AIWorkspace.saveDocument(documentData);
      if (window.AIWorkspaceEditor) {
        window.AIWorkspaceEditor.renderDocument(saved);
      }
      AIWorkspace.showStatus("Document generated and saved to your workspace.", "success");
    } finally {
      AIWorkspace.setLoading(form, false);
      if (window.lucide) window.lucide.createIcons();
    }
  }

  function initAIForms() {
    const selectedTemplate = localStorage.getItem("AI_WORKSPACE_SELECTED_TEMPLATE");
    if (selectedTemplate) {
      document.querySelectorAll("#styleInput, #editorStyle").forEach((input) => {
        input.value = selectedTemplate;
      });
      localStorage.removeItem("AI_WORKSPACE_SELECTED_TEMPLATE");
    }

    document.querySelector("#generateForm")?.addEventListener("submit", handleGenerate);
    document.querySelector("#editorGenerateForm")?.addEventListener("submit", handleGenerate);
  }

  document.addEventListener("DOMContentLoaded", initAIForms);
  window.AIWorkspaceAI = { collectBrief, generateDocument, localGenerate };
})();
