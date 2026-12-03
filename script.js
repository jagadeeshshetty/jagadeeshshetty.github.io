const dateTime = document.querySelector("#date-time");

const formatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: "long",
    timeStyle: "medium"
});

function updateDateTime() {
    const now = new Date();
    dateTime.dateTime = now.toISOString();
    dateTime.textContent = formatter.format(now);
}

updateDateTime();
window.setInterval(updateDateTime, 1000);

const projectLinks = document.querySelectorAll(".project-card");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let isNavigating = false;

projectLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        const modifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

        if (modifiedClick || event.button !== 0 || isNavigating || reduceMotion.matches) return;

        event.preventDefault();
        isNavigating = true;
        document.body.classList.add("is-leaving");

        window.setTimeout(() => window.location.assign(link.href), 170);
    });
});

// Back/forward cache restores the page mid-transition; undo it so the page is usable again.
window.addEventListener("pageshow", () => {
    isNavigating = false;
    document.body.classList.remove("is-leaving");
});

// Theme switch: the inline script in <head> sets the starting theme; this flips and saves it.
const root = document.documentElement;
const themeToggle = document.querySelector("#theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
    root.dataset.theme = theme;
    themeMeta.content = theme === "dark" ? "#0b0d14" : "#eef1f7";
    themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
}

applyTheme(root.dataset.theme === "dark" ? "dark" : "light");

themeToggle.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("home-theme", next); } catch (e) {}
});
