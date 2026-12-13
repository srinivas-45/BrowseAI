
let pageContent = "";
let pageTitle = "";
let pageAuthor = "";

// ----------------------------------
// TAB SWITCHING
// ----------------------------------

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


// ----------------------------------
// READ WEBPAGE
// ----------------------------------

async function readCurrentPage() {

    const result = document.getElementById("result");
    const status = document.getElementById("pageStatus");

    result.textContent = "Extracting webpage content...";
    status.textContent = "Reading webpage...";

    try {

        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tab || !tab.id) {
            throw new Error("No active tab found.");
        }

        const response = await chrome.scripting.executeScript({

            target: { tabId: tab.id },

            files: [
                "scripts/Readability.js"
            ]

        });

        // Inject extraction function separately

        
        const extraction = await chrome.scripting.executeScript({

            target: { tabId: tab.id },

            files: ["scripts/Readability.js"]

        });

        // Readability is injected, but its isolated world is separate.
        // Use one function call that loads the library and extracts
        // content in the same execution world instead.

        const dataResponse = await chrome.scripting.executeScript({

            target: { tabId: tab.id },

            func: () => {

                return {
                    title: document.title,
                    content: document.body.innerText
                };

            }

        });


        const data = extraction[0].result;

        pageTitle = data.title;
        pageContent = data.content;
        pageAuthor = data.author;

        document.getElementById("pageTitle").textContent = pageTitle;

        status.textContent =
            "✓ Successfully extracted using " + data.method;

        result.textContent =
            "TITLE: " + pageTitle +
            "\nAUTHOR: " + pageAuthor +
            "\nCHARACTERS: " + pageContent.length +
            "\n\n" + pageContent;

    }

    catch (error) {

        console.error("Extraction error:", error);

        status.textContent = "Extraction failed";

        result.textContent =
            "Unable to extract this webpage.\n\n" +
            error.message;

    }

}


// ----------------------------------
// READ BUTTON
// ----------------------------------

document.getElementById("readPage").addEventListener(
    "click",
    readCurrentPage
);


// ----------------------------------
// TEMPORARY FEATURE HANDLERS
// ----------------------------------

function showMessage(message) {

    document.getElementById("result").textContent = message;

}

document.getElementById("summarize").addEventListener("click", () => {

    showMessage("AI summarization will be integrated next.");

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

    showMessage("Information extraction will be integrated next.");

});

document.getElementById("notesButton").addEventListener("click", () => {

    showMessage("Smart notes generation will be integrated next.");

});

document.getElementById("translateButton").addEventListener("click", () => {

    const language = document.getElementById("language").value;

    showMessage("Translation to " + language +
        " will be integrated next.");

});


// ----------------------------------
// INITIALIZE
// ----------------------------------

readCurrentPage();
