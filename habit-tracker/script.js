
const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitList = document.getElementById("habitList");

const totalHabits = document.getElementById("totalHabits");
const completedHabits = document.getElementById("completedHabits");
const progress = document.getElementById("progress");
const streakElement = document.getElementById("streak");
const weeklyChart = document.getElementById("weeklyChart");
const monthlyProgress = document.getElementById("monthlyProgress");
const themeToggle = document.getElementById("themeToggle");

const today = new Date();

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const todayKey = dateKey(today);

document.getElementById("todayDate").textContent =
  today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

// Load saved habits and preserve previous data

let habits = JSON.parse(
  localStorage.getItem("premiumHabits") ||
  localStorage.getItem("myHabits") ||
  "[]"
);

habits = habits.map(habit => {
  if (habit.completedDates) return habit;

  return {
    name: habit.name,
    completedDates: habit.done ? [todayKey] : []
  };
});

function saveHabits() {
  localStorage.setItem("premiumHabits", JSON.stringify(habits));
}

function isCompleted(habit, date) {
  return habit.completedDates.includes(date);
}

// Update dashboard

function updateStats() {
  const total = habits.length;

  const completed = habits.filter(
    habit => isCompleted(habit, todayKey)
  ).length;

  const percent = total
    ? Math.round((completed / total) * 100)
    : 0;

  totalHabits.textContent = total;
  completedHabits.textContent = completed;
  progress.textContent = percent + "%";
}

// Render habit list

function renderHabits() {
  habitList.innerHTML = "";

  habits.forEach((habit, index) => {
    const li = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = isCompleted(habit, todayKey);

    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        if (!isCompleted(habit, todayKey)) {
          habit.completedDates.push(todayKey);
        }
      } else {
        habit.completedDates =
          habit.completedDates.filter(d => d !== todayKey);
      }

      saveHabits();
      renderDashboard();
    });

    const span = document.createElement("span");
    span.textContent = habit.name;

    if (checkbox.checked) {
      span.style.textDecoration = "line-through";
      span.style.opacity = "0.6";
    }

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      habits.splice(index, 1);
    });

    li.append(checkbox, span, deleteButton);
    habitList.appendChild(li);
  });

  updateStats();
}

// Add new habit

habitForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = habitInput.value.trim();

  if (!name) return;

  habits.push({
    name,
    completedDates: []
  });

  habitInput.value = "";

  saveHabits();
  renderDashboard();
});

// Weekly progress

function renderWeeklyChart() {
  weeklyChart.innerHTML = "";

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const key = dateKey(date);

    const completed = habits.filter(
      habit => isCompleted(habit, key)
    ).length;

    const percentage = habits.length
      ? Math.round((completed / habits.length) * 100)
      : 0;

    const day = document.createElement("div");
    day.style.textAlign = "center";

    const bar = document.createElement("div");
    bar.style.height = "100px";
    bar.style.background = "#e5eee9";
    bar.style.borderRadius = "8px";
    bar.style.display = "flex";
    bar.style.alignItems = "flex-end";
    bar.style.overflow = "hidden";
    bar.style.marginBottom = "8px";

    const fill = document.createElement("div");
    fill.style.width = "100%";
    fill.style.height = percentage + "%";
    fill.style.background = "#42E6A4";
    fill.style.transition = "0.3s";

    bar.appendChild(fill);

    const label = document.createElement("small");
    label.textContent = date.toLocaleDateString("en-IN", {
      weekday: "short"
    });

    const value = document.createElement("small");
    value.textContent = percentage + "%";
    value.style.display = "block";
    value.style.marginTop = "5px";

    day.append(bar, label, value);
    weeklyChart.appendChild(day);
  }
}

// Monthly progress

function renderMonthlyProgress() {
  const year = today.getFullYear();
  const month = today.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let completedCount = 0;
  let possibleCount = 0;

  habits.forEach(habit => {
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);

      if (date > today) continue;

      possibleCount++;

      if (isCompleted(habit, dateKey(date))) {
        completedCount++;
      }
    }
  });

  const percentage = possibleCount
    ? Math.round((completedCount / possibleCount) * 100)
    : 0;

  monthlyProgress.textContent = percentage + "%";
}

// Current streak: consecutive days with at least one
// completed habit, counting back from today.

function renderStreak() {

  const currentElement =
    document.getElementById("currentStreak");

  const bestElement =
    document.getElementById("bestStreak");

  const monthlyElement =
    document.getElementById("monthlySuccess");

  // Collect all completed dates
  const completedDates = [
    ...new Set(
      habits.flatMap(habit => habit.completedDates || [])
    )
  ]
  .filter(date => date <= todayKey)
  .sort();

  const completedSet = new Set(completedDates);

  // CURRENT STREAK
  let currentStreak = 0;

  let cursor = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  // If today is not completed, check yesterday
  if (!completedSet.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (completedSet.has(dateKey(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // BEST STREAK
  let bestStreak = 0;
  let runningStreak = 0;
  let previousDate = null;

  completedDates.forEach(key => {

    const [year, month, day] = key.split("-").map(Number);

    const currentDate = new Date(year, month - 1, day);

    if (previousDate) {

      const nextDate = new Date(
        previousDate.getFullYear(),
        previousDate.getMonth(),
        previousDate.getDate() + 1
      );

      if (dateKey(nextDate) === key) {
        runningStreak++;
      } else {
        runningStreak = 1;
      }

    } else {
      runningStreak = 1;
    }

    bestStreak = Math.max(
      bestStreak,
      runningStreak
    );

    previousDate = currentDate;
  });

  // MONTHLY SUCCESS
  const year = today.getFullYear();
  const month = String(
    today.getMonth() + 1
  ).padStart(2, "0");

  const monthPrefix = `${year}-${month}`;

  let completedCount = 0;

  habits.forEach(habit => {

    completedCount += habit.completedDates.filter(
      date => date.startsWith(monthPrefix) &&
              date <= todayKey
    ).length;

  });

  const possibleCount =
    habits.length * today.getDate();

  const monthlyPercentage = possibleCount
    ? Math.round(
        (completedCount / possibleCount) * 100
      )
    : 0;

  // UPDATE HTML
  if (currentElement) {
    currentElement.textContent =
      currentStreak + " Days";
  }

  if (bestElement) {
    bestElement.textContent =
      bestStreak + " Days";
  }

  if (monthlyElement) {
    monthlyElement.textContent =
      monthlyPercentage + "%";
  }

  // Update existing dashboard elements
  if (streakElement) {
    streakElement.textContent =
      currentStreak + " Days";
  }

  if (monthlyProgress) {
    monthlyProgress.textContent =
      monthlyPercentage + "%";
  }

}

  let streak = 0;

  if (habits.length) {
    const date = new Date();

    while (true) {
      const key = dateKey(date);

      const hasCompletion = habits.some(
        habit => isCompleted(habit, key)
      );

      if (!hasCompletion) break;

      streak++;
      date.setDate(date.getDate() - 1);
    }
  }

  streakElement.textContent = streak + " Days";
}

// Dark mode

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  const isDark = document.body.classList.contains("dark-mode");

  themeToggle.textContent = isDark
    ? "☀️ Light Mode"
    : "🌙 Dark Mode";

  localStorage.setItem("habitTheme", isDark ? "dark" : "light");
});

if (localStorage.getItem("habitTheme") === "dark") {
  document.body.classList.add("dark-mode");
  themeToggle.textContent = "☀️ Light Mode";
}

// Refresh all dashboard sections

function renderDashboard() {
  renderHabits();
  renderWeeklyChart();
  renderMonthlyProgress();
  renderStreak();
  renderCalendar();
}

// =================================
// PREMIUM MONTHLY CALENDAR
// =================================

let calendarDate = new Date(
  today.getFullYear(),
  today.getMonth(),
  1
);

function renderCalendar() {

  const grid = document.getElementById("calendarGrid");
  const monthTitle = document.getElementById("calendarMonth");

  if (!grid || !monthTitle) return;

  // Keep weekday headings
  grid.innerHTML = `
    <div class="calendar-day-name">Sun</div>
    <div class="calendar-day-name">Mon</div>
    <div class="calendar-day-name">Tue</div>
    <div class="calendar-day-name">Wed</div>
    <div class="calendar-day-name">Thu</div>
    <div class="calendar-day-name">Fri</div>
    <div class="calendar-day-name">Sat</div>
  `;

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  monthTitle.textContent =
    calendarDate.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric"
    });

  const firstDay = new Date(year, month, 1).getDay();

  const totalDays = new Date(
    year,
    month + 1,
    0
  ).getDate();

  // Empty spaces before first date
  for (let i = 0; i < firstDay; i++) {

    const empty = document.createElement("div");

    empty.className = "calendar-date empty";

    grid.appendChild(empty);
  }

  // Generate calendar dates
  for (let day = 1; day <= totalDays; day++) {

    const currentDate = new Date(year, month, day);

    const key = dateKey(currentDate);

    const completed = habits.filter(habit =>
      isCompleted(habit, key)
    ).length;

    const dateBox = document.createElement("div");

    dateBox.className = "calendar-date";

    // Highlight today's date
    if (key === todayKey) {
      dateBox.classList.add("today");
    }

    // Highlight completed days
    if (completed > 0) {
      dateBox.classList.add("completed");
    }

    const dateNumber = document.createElement("strong");
    dateNumber.textContent = day;

    const dateStatus = document.createElement("small");

    dateStatus.textContent =
      currentDate > today
        ? "Upcoming"
        : `${completed}/${habits.length} Done`;

    dateBox.append(dateNumber, dateStatus);

    grid.appendChild(dateBox);
  }
}

// Previous month

document.getElementById("prevMonth")
  .addEventListener("click", () => {

    calendarDate.setMonth(
      calendarDate.getMonth() - 1
    );

    renderCalendar();
});

// Next month

document.getElementById("nextMonth")
  .addEventListener("click", () => {

    calendarDate.setMonth(
      calendarDate.getMonth() + 1
    );

    renderCalendar();
});

// Initial Calendar Display

renderCalendar();
  saveHabits();
      renderDashboard();

/* =================================
   CSV EXPORT FUNCTIONALITY
================================= */

const exportButton = document.getElementById("exportCSV");

if (exportButton) {

  exportButton.addEventListener("click", function () {

    const rows = [
      ["Habit Name", "Completion Date", "Status"]
    ];

    habits.forEach(habit => {

      if (habit.completedDates.length === 0) {
        rows.push([
          habit.name,
          "",
          "Not Completed"
        ]);
      } else {

        habit.completedDates.forEach(date => {

          rows.push([
            habit.name,
            date,
            "Completed"
          ]);

        });

      }

    });

    const csvContent = rows.map(row =>
      row.map(value =>
        '"' + String(value).replace(/"/g, '""') + '"'
      ).join(",")
    ).join("\r\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Habit-Tracker-Report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  });

}
