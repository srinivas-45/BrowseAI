
let pageContent = "";
let pageTitle = "";

// Switch between tabs
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

tabs.forEach(tab => {
    tab.addEventListener("click", () => {

        tabs.forEach(t => t.classList.remove("active"));
        panels.forEach(p => p.classList.remove("active"));

        tab.classList.add("active");

        document.getElementById(
            tab.dataset.tab
        ).classList.add("active");
    });
});

// Read current webpage
async function readCurrentPage() {

    const result = document.getElementById("result");

    try {

        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        const response = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => ({
                title: document.title,
                content: document.body.innerText.slice(0, 10000)
            })
        });

        pageTitle = response[0].result.title;
        pageContent = response[0].result.content;

        document.getElementById("pageTitle").textContent = pageTitle;
        document.getElementById("pageStatus").textContent =
            "✓ Webpage successfully loaded";

        result.textContent =
            "WEBPAGE CONTENT\n\n" +
            pageContent;

    } catch (error) {

        result.textContent =
            "Unable to read this webpage. Try another website.";

        document.getElementById("pageStatus").textContent =
            "Webpage unavailable";
    }
}

// Temporary feature handlers
document.getElementById("summarize").addEventListener("click", () => {
    showMessage("Summarization will be connected to AI in the next phase.");
});

document.getElementById("askButton").addEventListener("click", () => {

    const question = document.getElementById("question").value;

    if (!question.trim()) {
        showMessage("Please enter a question.");
        return;
    }

    showMessage("Your question: " + question +
        "\n\nAI integration is coming next.");
});

document.getElementById("extractButton").addEventListener("click", () => {
    showMessage("Information extraction will be connected next.");
});

document.getElementById("notesButton").addEventListener("click", () => {
    showMessage("Smart notes generation will be connected next.");
});

document.getElementById("translateButton").addEventListener("click", () => {

    const language = document.getElementById("language").value;

    showMessage("Translation to " + language +
        " will be connected next.");
});

function showMessage(message) {
    document.getElementById("result").textContent = message;
}

// Initialize
// Read webpage when button is clicked
document.getElementById("readPage").addEventListener("click", () => {
    readCurrentPage();
});

// Automatically read webpage when extension opens
readCurrentPage();
