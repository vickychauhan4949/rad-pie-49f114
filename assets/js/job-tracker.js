
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  const STORAGE_KEY = "globalai_job_tracker_v1";

  const form = $("jobForm");
  const jobList = $("jobList");

  let applications = [];
  let editingId = null;
  let storageAvailable = true;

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

  function createId() {
    if (window.crypto && crypto.randomUUID) {
      return crypto.randomUUID();
    }

    return "job-" + Date.now() + "-" +
      Math.random().toString(36).slice(2);
  }

  function loadApplications() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) return [];

      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) return [];

      return parsed.filter(item =>
        item &&
        typeof item.id === "string" &&
        typeof item.company === "string" &&
        typeof item.role === "string"
      );
    } catch (error) {
      console.error("Tracker loading error:", error);
      storageAvailable = false;
      showMessage("Could not load saved data from this browser.");
      return [];
    }
  }

  function saveApplications() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(applications)
      );

      storageAvailable = true;
      return true;
    } catch (error) {
      console.error("Tracker saving error:", error);
      storageAvailable = false;

      showMessage(
        "Browser storage is unavailable. Your changes may not be saved."
      );

      return false;
    }
  }

  function safeUrl(value) {
    if (!value) return true;

    try {
      const url = new URL(value);

      return (
        url.protocol === "https:" ||
        url.protocol === "http:"
      );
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

  function renderApplications() {
    jobList.replaceChildren();

    const search = $("searchJobs").value
      .trim()
      .toLowerCase();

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
        "p", "muted", "Follow-up: " + formatDate(item.followDate)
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

  function deleteApplication(id) {
    const item = applications.find(entry => entry.id === id);

    if (!item) return;

    if (!confirm(
      "Delete the application for " + item.company + "?"
    )) return;

    const previous = applications;
    applications = applications.filter(entry => entry.id !== id);

    if (!saveApplications()) {
      applications = previous;
      renderApplications();
      return;
    }

    if (editingId === id) resetForm();

    showMessage("Application deleted successfully.", true);
    renderApplications();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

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
      notes: $("notes").value.trim(),
      updatedAt: new Date().toISOString()
    };

    const previous = applications;

    if (editingId) {
      applications = applications.map(item =>
        item.id === editingId
          ? { ...item, ...data }
          : item
      );
    } else {
      applications.push({
        id: createId(),
        ...data,
        createdAt: new Date().toISOString()
      });
    }

    if (!saveApplications()) {
      applications = previous;
      renderApplications();
      return;
    }

    showMessage(
      editingId
        ? "Application updated successfully."
        : "New application saved successfully.",
      true
    );

    resetForm();
    renderApplications();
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

  applications = loadApplications();

  renderApplications();

  if (storageAvailable) {
    showMessage("Your Job Tracker is ready.", true);
  }
});
