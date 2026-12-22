
const exams = [
  {
    subject: "DBMS",
    date: "2026-11-15",
    source: "Demo timetable"
  },
  {
    subject: "Artificial Intelligence",
    date: "2026-11-20",
    source: "Demo timetable"
  }
];

const assignments = [
  {
    subject: "DBMS",
    task: "Submit the SQL assignment",
    dueDate: "2026-11-10"
  },
  {
    subject: "AI",
    task: "Submit the search algorithms assignment",
    dueDate: "2026-11-12"
  }
];

const reminders = [];

let simulateNextFailure =
  process.env.SIMULATE_FAILURE === "true";

function getExamDate(subject) {
  if (typeof subject !== "string" || !subject.trim()) {
    return {
      success: false,
      message: "A valid subject is required."
    };
  }

  const exam = exams.find(
    item =>
      item.subject.toLowerCase() === subject.trim().toLowerCase()
  );

  if (!exam) {
    return {
      success: false,
      message: "Exam not found in demo timetable."
    };
  }

  return {
    success: true,
    exam
  };
}

function getAssignments() {
  return {
    success: true,
    assignments
  };
}

function createReminder(subject, date) {
  if (
    typeof subject !== "string" ||
    !subject.trim() ||
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return {
      success: false,
      message: "A valid subject and date are required."
    };
  }

  // Validate that the date exists on the calendar.
  const parsedDate = new Date(`${date}T00:00:00Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return {
      success: false,
      message: "Please provide a valid calendar date."
    };
  }

  const normalizedSubject = subject.trim();

  // Check for an existing reminder before simulating failure.
  const existing = reminders.find(
    reminder =>
      reminder.subject.toLowerCase() ===
        normalizedSubject.toLowerCase() &&
      reminder.date === date
  );

  if (existing) {
    return {
      success: true,
      reminder: existing,
      duplicate: true
    };
  }

  // Simulate one temporary failure for recovery testing.
  if (simulateNextFailure) {
    simulateNextFailure = false;
    throw new Error("Simulated temporary reminder failure");
  }

  const reminder = {
    id: reminders.length + 1,
    subject: normalizedSubject,
    date,
    status: "created"
  };

  reminders.push(reminder);

  return {
    success: true,
    reminder,
    duplicate: false
  };
}

module.exports = {
  getExamDate,
  getAssignments,
  createReminder
};
