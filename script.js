
const pacingStyles = [
  { name: "Light Focus (20 min focus / 5 min break)", focus: 20, rest: 5 },
  { name: "Balanced (40 min focus / 10 min break)", focus: 40, rest: 10 },
  { name: "Deep Focus (60 min focus / 15 min break)", focus: 60, rest: 15 }
];

const SNACK_BREAK_MINUTES = 20; 


const subjectInput = document.getElementById("subject-input");
const hoursInput = document.getElementById("hours-input");
const pacingInput = document.getElementById("pacing-input");
const snackInput = document.getElementById("snack-input");
const buildButton = document.getElementById("build-button");
const resetButton = document.getElementById("reset-button");
const errorMessage = document.getElementById("error-message");
const resultsContainer = document.getElementById("results-container");
const resultsTitle = document.getElementById("results-title");
const roundsCount = document.getElementById("rounds-count");
const breaksCount = document.getElementById("breaks-count");
const focusTime = document.getElementById("focus-time");
const scheduleList = document.getElementById("schedule-list");

/* fills the pacing dropdown from the pacingStyles array.  */
function loadPacingOptions() {
  pacingStyles.forEach(function (style, index) {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = style.name;
    pacingInput.appendChild(option);
  });
}

/* turns minutes into text */
function formatMinutes(minutes) {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) {
    return mins + " min";
  } else if (mins === 0) {
    return hrs + " hr";
  }
  return hrs + " hr " + mins + " min";
}

/* builds the schedule as an array of objects. */
function calculateSchedule(totalMinutes, style, wantsSnack) {
  const schedule = [];
  const rounds = Math.ceil(totalMinutes / style.focus);
  const snackAfterRound = Math.ceil(rounds / 2); // halfway point
  let minutesLeft = totalMinutes;

  for (let i = 1; i <= rounds; i++) {
    /* the last round might be shorter than a full focus round */
    const roundLength = Math.min(style.focus, minutesLeft);
    schedule.push({ type: "study", label: "Study Round " + i, minutes: roundLength });
    minutesLeft -= roundLength;

    /* add a break after every round except the last one */
    if (i < rounds) {
      if (wantsSnack && i === snackAfterRound) {
        schedule.push({ type: "snack", label: "Snack Break", minutes: SNACK_BREAK_MINUTES });
      } else {
        schedule.push({ type: "break", label: "Rest Break", minutes: style.rest });
      }
    }
  }
  return schedule;
}

/* shows the schedule and summary on the page. */
function displayResults(subject, schedule, totalMinutes) {
  // Count study rounds and breaks with advanced array methods
  const rounds = schedule.filter(function (item) { return item.type === "study"; }).length;
  const breaks = schedule.length - rounds;

  resultsTitle.textContent = "Your Plan: " + subject;
  roundsCount.textContent = rounds;
  breaksCount.textContent = breaks;
  focusTime.textContent = formatMinutes(totalMinutes);

  
  scheduleList.innerHTML = "";
  schedule.forEach(function (item) {
    const li = document.createElement("li");
    li.className = "schedule-item";

    const left = document.createElement("div");
    const dot = document.createElement("span");
    dot.className = "type-indicator type-" + item.type;
    const label = document.createElement("span");
    label.textContent = item.label;
    left.appendChild(dot);
    left.appendChild(label);

    const duration = document.createElement("span");
    duration.className = "duration-text";
    duration.textContent = formatMinutes(item.minutes);

    li.appendChild(left);
    li.appendChild(duration);
    scheduleList.appendChild(li);
  });

  resultsContainer.classList.remove("hidden");
}

/* runs when "Build Schedule" is clicked. */
function buildSchedule() {
  const subject = subjectInput.value.trim();
  const hours = parseFloat(hoursInput.value);


  if (subject === "") {
    errorMessage.textContent = "Please enter a subject or assignment.";
    return;
  } else if (isNaN(hours) || hours < 0.5 || hours > 12) {
    errorMessage.textContent = "Please enter between 0.5 and 12 hours.";
    return;
  }

  errorMessage.textContent = "";
  const totalMinutes = Math.round(hours * 60);
  const style = pacingStyles[pacingInput.value];
  const schedule = calculateSchedule(totalMinutes, style, snackInput.checked);
  displayResults(subject, schedule, totalMinutes);
}

/* clears the form and hides the results. */
function resetForm() {
  subjectInput.value = "";
  hoursInput.value = "";
  pacingInput.selectedIndex = 0;
  snackInput.checked = false;
  errorMessage.textContent = "";
  scheduleList.innerHTML = "";
  resultsContainer.classList.add("hidden");
}

buildButton.addEventListener("click", buildSchedule);
resetButton.addEventListener("click", resetForm);

/* loads dropdown options when the page loads */
loadPacingOptions();
