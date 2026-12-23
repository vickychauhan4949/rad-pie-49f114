
"use strict";

document.addEventListener("DOMContentLoaded", async () => {
  const $ = (id) => document.getElementById(id);

  // GlobalAI Tech Supabase configuration
  const SUPABASE_URL = "https://pbfwnpuckpbhenpljzne.supabase.co";
  const SUPABASE_KEY = "sb_publishable_U2G9ApbLXybOgBI8ukqcQA_ClurfdzX";

  const TABLE = "job_tracker_entries";

  const form = $("jobForm");
  const jobList = $("jobList");

  let sb = null;
  let currentUser = null;
  let applications = [];
  let editingId = null;
  let isSaving = false;

  const today = new Date();
  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  $("applyDate").value = localToday;

  function showMessage(message, success = false) {
    $("formMessage").textContent = message;
    $("formMessage").style.color =
      success ? "#43d6a0" : "#ff8290";
  }

  function setFormEnabled(enabled) {
    form.querySelectorAll("input,select,textarea,button")
      .forEach(element => {
        if (element.id === "cancelEdit") {
          element.disabled = !enabled;
        } else {
          element.disabled = !enabled;
        }
      });
  }

  function safeUrl(value) {
    if (!value) return true;

    try {
      const url = new URL(value);
      return url.protocol === "https:" ||
             url.protocol === "http:";
    } catch {
      return false;
    }
  }

  function getStatusClass(status) {
    const classes = {
      "Applied": "applied",
      "Assessment": "assessment",
      "Interview": "interview",
      "Waiting for Response": "waiting",
      "Accepted": "accepted",
      "Rejected": "rejected",
      "Withdrawn": "withdrawn"
    };

    return classes[status] || "applied";
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
  }

  function formatDate(value) {
    if (!value) return "—";

    const parts = value.split("-");

    if (parts.length !== 3) return value;

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  // Convert Supabase database record to frontend format
  function fromDatabase(row) {
    return {
      id: row.id,
      company: row.company_name,
      role: row.job_role,
      applyDate: row.application_date,
      status: row.application_status,
      followDate: row.followup_date || "",
      interviewDate: row.interview_date || "",
      jobLink: row.job_url || "",
      source: row.application_source || "Company Website",
      notes: row.notes || "",
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  // Convert frontend form data to database columns
  function toDatabase(data) {
    return {
      company_name: data.company,
      job_role: data.role,
      application_date: data.applyDate,
      application_status: data.status,
      followup_date: data.followDate || null,
      interview_date: data.interviewDate || null,
      job_url: data.jobLink || null,
      application_source: data.source,
      notes: data.notes || null,
      updated_at: new Date().toISOString()
    };
  }

  function updateStats() {
    $("totalCount").textContent = applications.length;

    const active = applications.filter(item =>
      ["Applied", "Assessment", "Interview",
       "Waiting for Response"].includes(item.status)
    ).length;

    const interviews = applications.filter(item =>
      item.status === "Interview"
    ).length;

    const accepted = applications.filter(item =>
      item.status === "Accepted"
    ).length;

    $("activeCount").textContent = active;
    $("interviewCount").textContent = interviews;
    $("acceptedCount").textContent = accepted;
  }

  function renderFollowups() {
    const container = $("followupList");
    container.replaceChildren();

    const upcoming = applications
      .filter(item =>
        item.followDate &&
        item.followDate >= localToday &&
        !["Accepted", "Rejected", "Withdrawn"].includes(item.status)
      )
      .sort((a, b) =>
        a.followDate.localeCompare(b.followDate)
      );

    if (!upcoming.length) {
      container.textContent = "No upcoming follow-ups.";
      return;
    }

    upcoming.forEach(item => {
      const line = makeElement("div", "card");
      line.style.marginBottom = "9px";

      const title = makeElement(
        "strong", "", item.company + " — " + item.role
      );

      const date = makeElement(
        "p", "muted",
        "Follow-up: " + formatDate(item.followDate)
      );

      const status = makeElement(
        "span",
        "status " + getStatusClass(item.status),
        item.status
      );

      line.append(title, date, status);
      container.appendChild(line);
    });
  }

  function renderApplications() {
    jobList.replaceChildren();

    const search = $("searchJobs").value.trim().toLowerCase();
    const filter = $("filterStatus").value;

    const filtered = applications.filter(item => {
      const matchesSearch =
        item.company.toLowerCase().includes(search) ||
        item.role.toLowerCase().includes(search);

      const matchesStatus =
        !filter || item.status === filter;

      return matchesSearch && matchesStatus;
    });

    filtered.sort((a, b) =>
      (b.applyDate || "").localeCompare(a.applyDate || "")
    );

    $("emptyState").classList.toggle(
      "hidden",
      filtered.length > 0
    );

    filtered.forEach(item => {
      const row = makeElement("tr");

      const companyCell = makeElement("td");
      const companyName = makeElement("strong", "", item.company);
      const roleName = makeElement("div", "muted", item.role);

      companyCell.append(companyName, roleName);

      const applyCell = makeElement(
        "td", "", formatDate(item.applyDate)
      );

      const statusCell = makeElement("td");
      const statusBadge = makeElement(
        "span",
        "status " + getStatusClass(item.status),
        item.status
      );
      statusCell.appendChild(statusBadge);

      const followCell = makeElement(
        "td", "", formatDate(item.followDate)
      );

      const actionCell = makeElement("td");

      const editButton = makeElement(
        "button", "btn secondary", "Edit"
      );
      editButton.type = "button";
      editButton.dataset.action = "edit";
      editButton.dataset.id = item.id;

      const deleteButton = makeElement(
        "button", "btn danger", "Delete"
      );
      deleteButton.type = "button";
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.id = item.id;

      const actions = makeElement("div", "actions");
      actions.append(editButton, deleteButton);
      actionCell.appendChild(actions);

      row.append(
        companyCell,
        applyCell,
        statusCell,
        followCell,
        actionCell
      );

      jobList.appendChild(row);
    });

    renderFollowups();
    updateStats();
  }

  // Fetch only the signed-in user's applications
  async function loadApplications() {
    if (!currentUser) {
      applications = [];
      renderApplications();
      return;
    }

    showMessage("Loading your applications...", true);

    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .eq("user_id", currentUser.id)
      .order("application_date", { ascending: false });

    if (error) {
      console.error("Job Tracker load error:", error);
      showMessage("Could not load applications: " + error.message);
      return;
    }

    applications = (data || []).map(fromDatabase);

    renderApplications();

    showMessage("Applications loaded from Supabase.", true);
  }

  function resetForm() {
    form.reset();

    $("applyDate").value = localToday;
    $("formTitle").textContent = "Add New Application";
    $("saveBtn").textContent = "Save Application";

    $("cancelEdit").classList.add("hidden");

    editingId = null;
  }

  function editApplication(id) {
    const item = applications.find(entry => entry.id === id);

    if (!item) return;

    editingId = id;

    $("company").value = item.company;
    $("role").value = item.role;
    $("applyDate").value = item.applyDate || "";
    $("status").value = item.status;
    $("followDate").value = item.followDate || "";
    $("interviewDate").value = item.interviewDate || "";
    $("jobLink").value = item.jobLink || "";
    $("source").value = item.source || "Other";
    $("notes").value = item.notes || "";

    $("formTitle").textContent = "Edit Application";
    $("saveBtn").textContent = "Update Application";
    $("cancelEdit").classList.remove("hidden");

    showMessage("Editing application.", true);

    $("addJob").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  async function deleteApplication(id) {
    const item = applications.find(entry => entry.id === id);

    if (!item || !currentUser) return;

    if (!confirm(
      "Delete the application for " + item.company + "?"
    )) return;

    const { error } = await sb
      .from(TABLE)
      .delete()
      .eq("id", id)
      .eq("user_id", currentUser.id);

    if (error) {
      console.error("Delete error:", error);
      showMessage("Delete failed: " + error.message);
      return;
    }

    if (editingId === id) resetForm();

    showMessage("Application deleted successfully.", true);

    await loadApplications();
  }

  // Save or update application in Supabase
  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentUser) {
      showMessage("Please login before saving an application.");
      return;
    }

    if (isSaving) return;

    const company = $("company").value.trim();
    const role = $("role").value.trim();
    const applyDate = $("applyDate").value;
    const jobLink = $("jobLink").value.trim();

    if (!company || !role || !applyDate) {
      showMessage("Please complete all required fields.");
      return;
    }

    if (!safeUrl(jobLink)) {
      showMessage("Please enter a valid HTTP or HTTPS job URL.");
      return;
    }

    const data = {
      company,
      role,
      applyDate,
      status: $("status").value,
      followDate: $("followDate").value,
      interviewDate: $("interviewDate").value,
      jobLink,
      source: $("source").value,
      notes: $("notes").value.trim()
    };

    isSaving = true;
    $("saveBtn").disabled = true;
    showMessage("Saving application to Supabase...", true);

    try {
      let error;

      if (editingId) {
        const result = await sb
          .from(TABLE)
          .update(toDatabase(data))
          .eq("id", editingId)
          .eq("user_id", currentUser.id)
          .select("id");

        error = result.error;

        if (!error && (!result.data || result.data.length === 0)) {
          throw new Error("Record not found or update not permitted.");
        }
      } else {
        const result = await sb
          .from(TABLE)
          .insert({
            ...toDatabase(data),
            user_id: currentUser.id
          });

        error = result.error;
      }

      if (error) throw error;

      const wasEditing = !!editingId;

      resetForm();

      showMessage(
        wasEditing
          ? "Application updated successfully in Supabase."
          : "Application saved successfully in Supabase.",
        true
      );

      await loadApplications();

    } catch (error) {
      console.error("Save error:", error);
      showMessage("Could not save application: " + error.message);
    } finally {
      isSaving = false;
      $("saveBtn").disabled = false;
    }
  });

  jobList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "edit") {
      editApplication(id);
    }

    if (button.dataset.action === "delete") {
      deleteApplication(id);
    }
  });

  $("cancelEdit").addEventListener("click", () => {
    resetForm();
    showMessage("Edit cancelled.", true);
  });

  $("searchJobs").addEventListener(
    "input", renderApplications
  );

  $("filterStatus").addEventListener(
    "change", renderApplications
  );

  // Handle login and logout
  async function handleAuthChange(user) {
    const newUserId = user?.id || null;
    const oldUserId = currentUser?.id || null;

    currentUser = user || null;

    if (!currentUser) {
      applications = [];
      resetForm();
      renderApplications();
      setFormEnabled(false);

      showMessage("Please login to use your Job Tracker.");
      return;
    }

    setFormEnabled(true);

    if (newUserId !== oldUserId) {
      resetForm();
      applications = [];
    }

    await loadApplications();
  }

  // Check Supabase library
  if (!window.supabase) {
    setFormEnabled(false);
    showMessage("Supabase library failed to load. Refresh the page.");
    return;
  }

  // Create Supabase client
  sb = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  setFormEnabled(false);
  showMessage("Checking your GlobalAI Tech login...");

  // Listen for login/logout changes
  sb.auth.onAuthStateChange((event, session) => {
    setTimeout(() => {
      handleAuthChange(session?.user || null);
    }, 0);
  });

  // Restore existing login session
  try {
    const { data, error } = await sb.auth.getUser();

    if (error && error.name !== "AuthSessionMissingError") {
      throw error;
    }

    await handleAuthChange(data?.user || null);

  } catch (error) {
    console.error("Authentication error:", error);
    setFormEnabled(false);
    showMessage("Login verification failed: " + error.message);
  }
});
