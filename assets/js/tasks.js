/* =====================================
   GLOBALAI TECH
   AI TASK MANAGEMENT SYSTEM
===================================== */

const TaskManager = (() => {

  const tasks = [
    {
      id: 1,
      title: "AI Data Collection",
      category: "Data",
      level: "Beginner",
      points: 100,
      description: "Collect and organize structured text data."
    },
    {
      id: 2,
      title: "Image Annotation",
      category: "Annotation",
      level: "Intermediate",
      points: 150,
      description: "Review and annotate sample images."
    },
    {
      id: 3,
      title: "AI Content Review",
      category: "Writing",
      level: "Beginner",
      points: 80,
      description: "Review AI-generated content for accuracy."
    },
    {
      id: 4,
      title: "Text Classification",
      category: "Data",
      level: "Intermediate",
      points: 120,
      description: "Classify text according to project guidelines."
    }
  ];

  let activeTasks = [];
  let submittedTasks = [];

  function acceptTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task) return false;

    if (
      activeTasks.some(t => t.id === id) ||
      submittedTasks.some(t => t.id === id)
    ) return false;

    activeTasks.push(task);
    return true;
  }

  function submitTask(id, details) {
    const task = activeTasks.find(t => t.id === id);

    if (!task || !details.trim()) return false;

    submittedTasks.push({
      ...task,
      submission: details,
      status: "Pending Review",
      submittedAt: new Date().toISOString()
    });

    activeTasks = activeTasks.filter(t => t.id !== id);

    return true;
  }

  function getAvailableTasks() {
    return tasks.filter(task =>
      !activeTasks.some(t => t.id === task.id) &&
      !submittedTasks.some(t => t.id === task.id)
    );
  }

  function getActiveTasks() {
    return [...activeTasks];
  }

  function getSubmittedTasks() {
    return [...submittedTasks];
  }

  function getStats() {
    return {
      available: getAvailableTasks().length,
      active: activeTasks.length,
      submitted: submittedTasks.length
    };
  }

  return {
    acceptTask,
    submitTask,
    getAvailableTasks,
    getActiveTasks,
    getSubmittedTasks,
    getStats
  };

})();

window.TaskManager = TaskManager;
