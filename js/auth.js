(function () {
  function getClient() {
    if (!window.supabase || !AIWorkspace.config.SUPABASE_URL || !AIWorkspace.config.SUPABASE_ANON_KEY) {
      return null;
    }
    return window.supabase.createClient(AIWorkspace.config.SUPABASE_URL, AIWorkspace.config.SUPABASE_ANON_KEY);
  }

  async function login(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    const client = getClient();

    AIWorkspace.setLoading(form, true);
    try {
      if (client) {
        const { error, data: result } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        AIWorkspace.writeJson(AIWorkspace.keys.user, result.user);
      } else {
        AIWorkspace.writeJson(AIWorkspace.keys.user, { email, mode: "local-preview" });
      }
      AIWorkspace.showStatus("Signed in. Opening the design editor.", "success");
      setTimeout(() => {
        window.location.href = "editor.html";
      }, 650);
    } catch (error) {
      AIWorkspace.showStatus(error.message, "error");
    } finally {
      AIWorkspace.setLoading(form, false);
    }
  }

  async function signup(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    const name = String(data.get("name"));
    const client = getClient();

    AIWorkspace.setLoading(form, true);
    try {
      if (client) {
        const { error, data: result } = await client.auth.signUp({
          email,
          password,
          options: { data: { name } },
        });
        if (error) throw error;
        AIWorkspace.writeJson(AIWorkspace.keys.user, result.user);
      } else {
        AIWorkspace.writeJson(AIWorkspace.keys.user, { email, name, mode: "local-preview" });
      }
      AIWorkspace.showStatus("Account created. Opening the design editor.", "success");
      setTimeout(() => {
        window.location.href = "editor.html";
      }, 650);
    } catch (error) {
      AIWorkspace.showStatus(error.message, "error");
    } finally {
      AIWorkspace.setLoading(form, false);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("#loginForm")?.addEventListener("submit", login);
    document.querySelector("#signupForm")?.addEventListener("submit", signup);
  });
})();
