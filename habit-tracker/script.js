
const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitList = document.getElementById("habitList");

const totalHabits = document.getElementById("totalHabits");
const completedHabits = document.getElementById("completedHabits");
const progress = document.getElementById("progress");

let habits = JSON.parse(
  localStorage.getItem("myHabits") || "[]"
);

function saveHabits() {
  localStorage.setItem("myHabits", JSON.stringify(habits));
}

function updateStats() {
  const total = habits.length;
  const completed = habits.filter(h => h.done).length;

  totalHabits.textContent = total;
  completedHabits.textContent = completed;

  const percentage = total
    ? Math.round((completed / total) * 100)
    : 0;

  progress.textContent = percentage + "%";
}

function renderHabits() {
  habitList.innerHTML = "";

  habits.forEach((habit, index) => {
    const li = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = habit.done;

    checkbox.addEventListener("change", () => {
      habits[index].done = checkbox.checked;
      saveHabits();
      renderHabits();
    });

    const span = document.createElement("span");
    span.textContent = habit.name;

    if (habit.done) {
      span.style.textDecoration = "line-through";
    }

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      habits.splice(index, 1);
      saveHabits();
      renderHabits();
    });

    li.append(checkbox, span, deleteButton);
    habitList.appendChild(li);
  });

  updateStats();
}

habitForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = habitInput.value.trim();

  if (!name) return;

  habits.push({
    name: name,
    done: false
  });

  habitInput.value = "";

  saveHabits();
  renderHabits();
});

renderHabits();
