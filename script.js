const themeToggleBtn = document.querySelector('.theme-toggle');
const themeIcon = themeToggleBtn.querySelector('i');
const savedTheme = localStorage.getItem('bloomTheme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    themeIcon.classList.replace('fa-moon', 'fa-sun'); 
}
themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('bloomTheme', 'dark');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    } else {
        localStorage.setItem('bloomTheme', 'light');
        themeIcon.classList.replace('fa-sun', 'fa-moon');
    }
});

const elementsToReveal = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .settings-card'
);
document.querySelectorAll('.settings-card').forEach(el => el.classList.add('reveal-up'));
setTimeout(() => {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1, 
        rootMargin: "0px 0px -20px 0px" 
    });
    elementsToReveal.forEach(el => {
        revealObserver.observe(el);
    });
}, 300);

const taskList = document.querySelector(".task-list");
const habitCard = document.querySelector(".habit-card");
const defaultTasksHTML = taskList.innerHTML;
const defaultHabits = Array.from(habitCard.querySelectorAll(".habit-item")).map(h => ({
    text: h.querySelector("span").textContent.trim(),
    icon: h.querySelector(".habit-icon").className
}));
const accountOverlay = document.getElementById("accountOverlay");
const profileBtn = document.getElementById("profileBtn");
const profileDropdown = document.getElementById("profileDropdown");
const closeAccount = document.getElementById("closeAccount");
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
function isUserLoggedIn() {
    return localStorage.getItem("currentName") !== null && localStorage.getItem("currentEmail") !== null;
}
function getTodayDate() {
    return new Date().toISOString().split("T")[0];
}
function getStorageKey(type) {
    return `bloom${type}_${localStorage.getItem("currentEmail")}`;
}
function showMessage(msg) {
    alert(msg);
}
function saveItems(container, type, isHabit = false) {
    if (!isUserLoggedIn()) return;
    const items = [];
    container.querySelectorAll(`.${type}-item`).forEach(item => {
        const text = item.querySelector("span").textContent;
        const icon = item.querySelector(`.${type}-icon`).className;
        const completed = item.querySelector("input").checked;
        items.push(isHabit 
            ? { text, icon, completedDate: completed ? getTodayDate() : null }
            : { text, icon, completed }
        );
    });
    localStorage.setItem(getStorageKey(type), JSON.stringify(items));
}
function createItem(container, type, text, icon, completed, isHabit = false) {
    const item = document.createElement("label");
    item.className = `${type}-item`;
    item.innerHTML = `
        <input type="checkbox">
        <i class="${icon} ${type}-icon"></i>
        <span></span>
        <i class="fa-regular fa-trash-can delete-icon"></i>
    `;
    item.querySelector("span").textContent = text;
    item.querySelector("input").checked = completed;
    container.appendChild(item);
}
function updateCount(container, type, displayElement) {
    const checkboxes = container.querySelectorAll(`.${type}-item input[type='checkbox']`);
    const checked = container.querySelectorAll(`.${type}-item input[type='checkbox']:checked`).length;
    displayElement.textContent = `${checked}/${checkboxes.length}`;
}
function loadTasks() {
    const taskDisplay = document.getElementById("tasksCompleted");
    if (!isUserLoggedIn()) {
        taskList.innerHTML = defaultTasksHTML;
        updateCount(taskList, "task", taskDisplay);
        return;
    }
    const savedData = localStorage.getItem(getStorageKey("task"));
    if (!savedData) {
        taskList.innerHTML = defaultTasksHTML;
        saveItems(taskList, "task", false);
        updateCount(taskList, "task", taskDisplay);
        return;
    }
    taskList.innerHTML = "";
    JSON.parse(savedData).forEach(task => {
        createItem(taskList, "task", task.text, task.icon || "fa-solid fa-seedling task-icon", task.completed, false);
    });
    updateCount(taskList, "task", taskDisplay);
}
function loadHabits() {
    const habitDisplay = document.getElementById("habitsCompleted");
    if (!isUserLoggedIn()) {
        habitCard.querySelectorAll(".habit-item").forEach(h => h.remove());
        defaultHabits.forEach(h => createItem(habitCard, "habit", h.text, h.icon, false, true));
        updateCount(habitCard, "habit", habitDisplay);
        return;
    }
    const savedData = localStorage.getItem(getStorageKey("habit"));
    let habits = savedData ? JSON.parse(savedData) : defaultHabits.map(h => ({ text: h.text, icon: h.icon, completedDate: null }));
    habitCard.querySelectorAll(".habit-item").forEach(h => h.remove());
    habits.forEach(habit => {
        const isCompleted = habit.completedDate === getTodayDate();
        createItem(habitCard, "habit", habit.text, habit.icon, isCompleted, true);
    });
    updateCount(habitCard, "habit", habitDisplay);
}
function handleAddItem(container, type, inputId, formId, saveBtnId, isHabit = false) {
    const input = document.getElementById(inputId);
    const form = document.getElementById(formId);
    const btn = document.getElementById(saveBtnId);
    btn.addEventListener("click", () => {
        const text = input.value.trim();
        if (!text) return showMessage("Please enter a name!");
        const iconClass = isHabit ? "fa-solid fa-seedling habit-icon" : "fa-solid fa-seedling task-icon";
        createItem(container, type, text, iconClass, false, isHabit);
        input.value = "";
        form.style.display = "none";
        updateCount(container, type, document.getElementById(type === "task" ? "tasksCompleted" : "habitsCompleted"));
        saveItems(container, type, isHabit);
        updateQuickStats();
    });
}
document.querySelector(".task-card .section-heading button").addEventListener("click", () => {
    document.getElementById("addTaskForm").style.display = "flex";
    document.getElementById("newTaskInput").focus();
});
handleAddItem(taskList, "task", "newTaskInput", "addTaskForm", "saveTaskBtn", false);

taskList.addEventListener("change", () => {
    updateCount(taskList, "task", document.getElementById("tasksCompleted"));
    saveItems(taskList, "task", false);
    updateQuickStats();
});
taskList.addEventListener("click", (e) => {
    if (e.target.closest(".delete-icon")) {
        e.preventDefault();
        e.target.closest(".task-item").remove();
        updateCount(taskList, "task", document.getElementById("tasksCompleted"));
        saveItems(taskList, "task", false);
        updateQuickStats();
    }
});
document.getElementById("addHabitBtn").addEventListener("click", () => {
    document.getElementById("addHabitForm").style.display = "flex";
    document.getElementById("newHabitInput").focus();
});
handleAddItem(habitCard, "habit", "newHabitInput", "addHabitForm", "saveHabitBtn", true);
habitCard.addEventListener("change", () => {
    updateCount(habitCard, "habit", document.getElementById("habitsCompleted"));
    saveItems(habitCard, "habit", true);
    updateQuickStats();
});
habitCard.addEventListener("click", (e) => {
    if (e.target.closest(".delete-icon")) {
        e.preventDefault();
        e.target.closest(".habit-item").remove();
        updateCount(habitCard, "habit", document.getElementById("habitsCompleted"));
        saveItems(habitCard, "habit", true);
        updateQuickStats();
    }
});
function updateGuestMode() {
    document.body.classList.toggle("guest-mode", !isUserLoggedIn());
}
function updateProfile() {
    const name = localStorage.getItem("currentName");
    const email = localStorage.getItem("currentEmail");
    document.getElementById("profileName").textContent = name || "My Profile";
    document.getElementById("profileEmail").textContent = email || "Your Account";
    document.getElementById("loggedInUser").textContent = name ? ", " + name : "";
}
profileBtn.addEventListener("click", () => {
    if (isUserLoggedIn()) profileDropdown.classList.toggle("active");
    else { accountOverlay.classList.add("active"); signupForm.classList.add("active"); loginForm.classList.remove("active"); }
});
closeAccount.addEventListener("click", () => accountOverlay.classList.remove("active"));
accountOverlay.addEventListener("click", (e) => { if (e.target === accountOverlay) accountOverlay.classList.remove("active"); });
document.getElementById("showLogin").addEventListener("click", () => { signupForm.classList.remove("active"); loginForm.classList.add("active"); });
document.getElementById("showSignup").addEventListener("click", () => { loginForm.classList.remove("active"); signupForm.classList.add("active"); });
signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const pwd = document.getElementById("signupPassword").value;
    if (pwd !== document.getElementById("confirmPassword").value) return showMessage("Passwords do not match!");
    if (pwd.length < 8) return showMessage("Password must be at least 8 characters!");  
    let users = JSON.parse(localStorage.getItem("bloomUsers")) || [];
    if (users.find(u => u.email === email)) return showMessage("Account already exists!");
    users.push({ name, email, password: pwd });
    localStorage.setItem("bloomUsers", JSON.stringify(users));
    signupForm.reset();
    showMessage("Account created! Please login.");
    loginForm.classList.add("active");
    signupForm.classList.remove("active");
    document.getElementById("loginEmail").value = email;
});
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const pwd = document.getElementById("loginPassword").value;
    const users = JSON.parse(localStorage.getItem("bloomUsers")) || [];
    const user = users.find(u => u.email === email && u.password === pwd);
    if (!user) return showMessage("Incorrect email or password!");
    localStorage.setItem("currentName", user.name);
    localStorage.setItem("currentEmail", user.email);
    updateGuestMode(); updateProfile(); loadTasks(); loadHabits(); updateStreak(); loadMood(); loadGoals(); updateQuickStats();
    accountOverlay.classList.remove("active");
    loginForm.reset();
    showMessage("Welcome back, " + user.name + "!");
});
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("currentName");
    localStorage.removeItem("currentEmail");
    updateGuestMode(); updateProfile(); loadTasks(); loadHabits(); updateStreak(); loadMood(); loadGoals(); updateQuickStats();
    profileDropdown.classList.remove("active");
    accountOverlay.classList.add("active");
    loginForm.classList.add("active"); signupForm.classList.remove("active");
    showMessage("Logged out!");
});
document.addEventListener("click", (e) => {
    if (isUserLoggedIn() || e.target.closest("#profileBtn, #accountOverlay, .account-modal")) return;
    if (e.target.closest("button, a, input, select, textarea, .task-item, .habit-item, .mood-option, .delete-icon")) {
        e.preventDefault(); 
        e.stopImmediatePropagation();
        accountOverlay.classList.add("active");
        signupForm.classList.remove("active");
        loginForm.classList.add("active");
    }
}, true);

const moodOptions = document.querySelectorAll('.mood-option');
const moodEmojiDisplay = document.getElementById('moodEmoji');
const todayMoodDisplay = document.getElementById('todayMood');
function loadMood() {
    if (!isUserLoggedIn()) {
        moodOptions.forEach(btn => btn.classList.remove('selected'));
        moodEmojiDisplay.textContent = "😊";
        todayMoodDisplay.textContent = "Happy";
        return;
    }
    const savedMood = JSON.parse(localStorage.getItem("bloomMood_" + localStorage.getItem("currentEmail")));
    if (savedMood && savedMood.date === getTodayDate()) {
        moodOptions.forEach(btn => {
            if (btn.getAttribute('data-mood') === savedMood.mood) btn.classList.add('selected');
            else btn.classList.remove('selected');
        });
        moodEmojiDisplay.textContent = savedMood.emoji;
        todayMoodDisplay.textContent = savedMood.mood;
    } else {
        moodOptions.forEach(btn => btn.classList.remove('selected'));
    }
}
moodOptions.forEach(btn => {
    btn.addEventListener('click', () => {
        if (!isUserLoggedIn()) return;
        moodOptions.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        const mood = btn.getAttribute('data-mood');
        const emoji = btn.querySelector('span').textContent;
        moodEmojiDisplay.textContent = emoji;
        todayMoodDisplay.textContent = mood;
        localStorage.setItem("bloomMood_" + localStorage.getItem("currentEmail"), JSON.stringify({
            mood: mood, emoji: emoji, date: getTodayDate()
        }));
        updateQuickStats();
    });
});

function updateStreak() {
    if (!isUserLoggedIn()) {
        document.getElementById("currentStreak").textContent = "0 Days";
        return;
    }
    const today = getTodayDate();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toISOString().split("T")[0];
    let lastActive = localStorage.getItem("bloomLastActive_" + localStorage.getItem("currentEmail"));
    let streak = parseInt(localStorage.getItem("bloomStreak_" + localStorage.getItem("currentEmail"))) || 0;
    if (lastActive === today) {
    } else if (lastActive === yesterday) {
        streak++; 
    } else {
        streak = 1;
    }
    localStorage.setItem("bloomLastActive_" + localStorage.getItem("currentEmail"), today);
    localStorage.setItem("bloomStreak_" + localStorage.getItem("currentEmail"), streak);
    document.getElementById("currentStreak").textContent = `${streak} Days`;
}

const defaultGoals = [
    { title: "Build a Fitness Routine", percent: 30, color: "progress-purple", icon: "fa-solid fa-earth-americas" },
    { title: "Improve Communication Skills", percent: 60, color: "progress-pink", icon: "fa-solid fa-users" },
    { title: "Save Money Regularly", percent: 25, color: "progress-green", icon: "fa-solid fa-piggy-bank" },
    { title: "Read 5 books", percent: 40, color: "progress-blue", icon: "fa-solid fa-book-open" }
];
function loadGoals() {
    const goalsList = document.getElementById("goalsList");
    if (!goalsList) return;
    if (!isUserLoggedIn()) {
        goalsList.innerHTML = "";
        defaultGoals.forEach(g => renderGoal(g, false));
        document.getElementById("activeGoals").textContent = "0/0";
        return;
    }
    let userGoals = JSON.parse(localStorage.getItem("bloomGoals_" + localStorage.getItem("currentEmail")));
    if (!userGoals) {
        userGoals = defaultGoals;
        localStorage.setItem("bloomGoals_" + localStorage.getItem("currentEmail"), JSON.stringify(userGoals));
    }
    goalsList.innerHTML = "";
    let activeCount = 0;
    userGoals.forEach((g, index) => {
        if (g.percent > 0) activeCount++;
        renderGoal(g, true, index);
    });
    document.getElementById("activeGoals").textContent = `${activeCount}/${userGoals.length}`;
}
function renderGoal(goal, isEditable, index = 0) {
    const goalsList = document.getElementById("goalsList");
    const item = document.createElement("div");
    item.className = "goal-item";
    if (isEditable) {
        item.style.cursor = "pointer";
        item.title = "Click to update progress";
        item.onclick = () => updateGoalProgress(index);
    }
    item.innerHTML = `
        <div class="goal-icon lavender">
            <i class="${goal.icon}"></i>
        </div>
        <div class="goal-info">
            <div class="goal-label">
                <span>${goal.title}</span>
                <span>${goal.percent}%</span>
            </div>
            <div class="goal-progress">
                <div class="goal-fill ${goal.color}" style="width: ${goal.percent}%"></div>
            </div>
        </div>
    `;
    goalsList.appendChild(item);
}
function updateGoalProgress(index) {
    if (!isUserLoggedIn()) return; 
    let userGoals = JSON.parse(localStorage.getItem("bloomGoals_" + localStorage.getItem("currentEmail")));
    let newPercent = prompt(`Update progress for "${userGoals[index].title}" (0-100):`, userGoals[index].percent);
    if (newPercent !== null) {
        newPercent = parseInt(newPercent);
        if (isNaN(newPercent) || newPercent < 0 || newPercent > 100) {
            alert("Please enter a valid number between 0 and 100.");
            return;
        }
        userGoals[index].percent = newPercent;
        localStorage.setItem("bloomGoals_" + localStorage.getItem("currentEmail"), JSON.stringify(userGoals));
        loadGoals(); 
        updateQuickStats();
    }
}
function updateQuickStats() {
    const totalTasksDone = taskList.querySelectorAll("input[type='checkbox']:checked").length;
    document.getElementById("statsTasks").textContent = totalTasksDone;
    const totalHabitsDone = habitCard.querySelectorAll(".habit-item input[type='checkbox']:checked").length;
    document.getElementById("statsHabits").textContent = totalHabitsDone;
    let goalsProgress = 0;
    if (isUserLoggedIn()) {
        let userGoals = JSON.parse(localStorage.getItem("bloomGoals_" + localStorage.getItem("currentEmail"))) || [];
        if (userGoals.length > 0) {
            let totalPercent = userGoals.reduce((sum, goal) => sum + goal.percent, 0);
            goalsProgress = Math.round(totalPercent / userGoals.length);
        }
    }
    document.getElementById("statsGoals").textContent = goalsProgress + "%";
    let moodEntries = 0;
    if (isUserLoggedIn()) {
        const savedMood = JSON.parse(localStorage.getItem("bloomMood_" + localStorage.getItem("currentEmail")));
        if (savedMood && savedMood.date === getTodayDate()) {
            moodEntries = 1;
        }
    }
    document.getElementById("statsMoods").textContent = moodEntries;
}
updateGuestMode();
updateProfile();
loadTasks(); 
loadHabits();
updateStreak();
loadMood();
loadGoals(); 
updateQuickStats();

const dashboardLayout = document.querySelector('.dashboard-layout');
const settingsPage = document.getElementById('settingsPage');
const reportsPage = document.getElementById('reportsPage');
const navLinks = document.querySelectorAll('.nav-links li a, .bottom-nav a');
const pages = {
    '#settings': settingsPage,
    '#reports': reportsPage,
    'default': dashboardLayout
};
const scrollTargets = {
    '#dashboard': document.querySelector('.top-header'),
    '#goals': document.querySelector('.tasks-habits'),
    '#mygarden': document.querySelector('.garden-card'),
    '#moodjournal': document.querySelector('.mood-card'),
    '#progress': document.querySelector('.stats-card')
};
navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        if (!isUserLoggedIn()) {
            accountOverlay.classList.add("active");
            loginForm.classList.add("active");
            signupForm.classList.remove("active");
            return;
        }
        const target = this.getAttribute('href');
        navLinks.forEach(nav => nav.classList.toggle('active', nav.getAttribute('href') === target));
        Object.values(pages).forEach(page => {
            if(page) page.classList.add('hidden');
        });
        if (target === '#settings' || target === '#reports') {
            pages[target].classList.remove('hidden');
            if (target === '#settings') {
                document.getElementById('settingName').value = localStorage.getItem("currentName") || "";
                document.getElementById('settingEmail').value = localStorage.getItem("currentEmail") || "";
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        pages['default'].classList.remove('hidden');
        if (scrollTargets[target]) {
            scrollTargets[target].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
});

const reportForm = document.getElementById("reportForm");
const categoryCheckboxes = document.querySelectorAll('input[name="reportCategory"]');
const dynamicItemsDisplay = document.getElementById("dynamicItemsDisplay");
let reportChartInstance = null;
categoryCheckboxes.forEach(checkbox => {
    checkbox.addEventListener("change", () => {
        let htmlContent = "";
        if (checkbox.checked) {
            if (checkbox.value === "tasks") {
                const tasks = Array.from(taskList.querySelectorAll(".task-item span")).map(t => t.textContent);
                htmlContent += `<h4>Your Tasks:</h4><ul>${tasks.map(t => `<li>${t}</li>`).join('')}</ul>`;
            }
            if (checkbox.value === "habits") {
                const habits = Array.from(habitCard.querySelectorAll(".habit-item span")).map(h => h.textContent);
                htmlContent += `<h4>Your Habits:</h4><ul>${habits.map(h => `<li>${h}</li>`).join('')}</ul>`;
            }
            if (checkbox.value === "goals" && isUserLoggedIn()) {
                const goals = JSON.parse(localStorage.getItem("bloomGoals_" + localStorage.getItem("currentEmail"))) || [];
                htmlContent += `<h4>Your Goals:</h4><ul>${goals.map(g => `<li>${g.title} - ${g.percent}%</li>`).join('')}</ul>`;
            }
        }
        if (htmlContent) {
            dynamicItemsDisplay.innerHTML = htmlContent;
            dynamicItemsDisplay.style.display = "block";
        } else {
            dynamicItemsDisplay.style.display = "none";
        }
    });
});
if (reportForm) {
    reportForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const selectedCats = Array.from(document.querySelectorAll('input[name="reportCategory"]:checked')).map(cb => cb.value);
        const formData = {
            title: document.getElementById("reportTitle").value.trim(),
            description: document.getElementById("reportDescription").value.trim(),
            categories: selectedCats,
            startDate: document.getElementById("startDate").value,
            endDate: document.getElementById("endDate").value,
            chartType: document.querySelector('input[name="chartType"]:checked').value
        };
        console.log("Form Submit Hua! Input Object:", formData);
        if (formData.startDate > formData.endDate) return alert("End date cannot be earlier than start date!");
        if (selectedCats.length === 0) return alert("Please select at least one category!");
        const labels = [];
        const values = [];
        if (selectedCats.includes("tasks")) {
            const total = taskList.querySelectorAll(".task-item").length;
            const done = taskList.querySelectorAll(".task-item input:checked").length;
            labels.push("Tasks Progress");
            values.push(total > 0 ? Math.round((done / total) * 100) : 0);
        }
        if (selectedCats.includes("habits")) {
            const total = habitCard.querySelectorAll(".habit-item").length;
            const done = habitCard.querySelectorAll(".habit-item input:checked").length;
            labels.push("Habits Progress");
            values.push(total > 0 ? Math.round((done / total) * 100) : 0);
        }
        if (selectedCats.includes("goals")) {
            let avg = 0;
            if (isUserLoggedIn()) {
                const userGoals = JSON.parse(localStorage.getItem("bloomGoals_" + localStorage.getItem("currentEmail"))) || [];
                if (userGoals.length > 0) {
                    avg = Math.round(userGoals.reduce((sum, g) => sum + g.percent, 0) / userGoals.length);
                }
            }
            labels.push("Goals Progress");
            values.push(avg);
        }
        document.getElementById("generatedReportTitle").textContent = formData.title;
        document.getElementById("generatedReportDescription").textContent = formData.description || "Your personal growth report.";
        document.getElementById("reportDetails").classList.remove("hidden");
        if (reportChartInstance) reportChartInstance.destroy();
        const ctx = document.getElementById("reportChart").getContext('2d');
        reportChartInstance = new Chart(ctx, {
            type: formData.chartType,
            data: {
                labels: labels,
                datasets: [{
                    label: "Completed (%)",
                    data: values,
                    backgroundColor: ["#789477", "#d9a7a7", "#a9a1c9"],
                    borderColor: "#526b55",
                    borderWidth: 2,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { 
                    legend: { position: "bottom" },
                    tooltip: { callbacks: { label: (context) => `${context.parsed.y || context.parsed}%` } }
                },
                scales: formData.chartType === "pie" ? {} : {
                    y: { beginAtZero: true, max: 100, ticks: { callback: value => value + "%" } }
                }
            }
        });
    });
}

const clearDataBtn = document.getElementById('clearDataBtn');
if (clearDataBtn) {
    clearDataBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to clear all your progress? This cannot be undone.")) {
            const email = localStorage.getItem("currentEmail");
            localStorage.removeItem(`bloomtask_${email}`);
            localStorage.removeItem(`bloomhabit_${email}`);
            localStorage.removeItem(`bloomGoals_${email}`);
            localStorage.removeItem(`bloomMood_${email}`);
            loadTasks();
            loadHabits();
            loadGoals();
            loadMood();
            updateQuickStats();
            alert("All progress cleared!");
        }
    });
}

