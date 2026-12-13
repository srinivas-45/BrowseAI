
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

            func: () => {

                // Wait for the current DOM to settle briefly.
                // This does not guarantee that every lazy-loaded
                // section of the page has finished loading.

                const documentClone = document.cloneNode(true);

                // Remove unwanted elements from the clone.
                const unwanted = documentClone.querySelectorAll(
                    "script, style, nav, header, footer, aside, " +
                    "iframe, form, button, noscript, svg"
                );

                unwanted.forEach(element => element.remove());

                // Readability is available on the page's window
                // after its library has been injected.
                const article = new Readability(documentClone).parse();

                if (article && article.textContent.trim().length > 200) {

                    return {
                        title: article.title || document.title,
                        content: article.textContent.trim(),
                        author: article.byline || "Not available",
                        method: "Article extraction"
                    };

                }

                // Fallback for documentation and pages
                // that Readability cannot identify as articles.

                const mainContent =
                    document.querySelector("main") ||
                    document.querySelector("article") ||
                    document.querySelector('[role="main"]') ||
                    document.body;

                return {
                    title: document.title,
                    content: mainContent.innerText.trim(),
                    author: "Not available",
                    method: "Main content fallback"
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


document.getElementById("summarize").addEventListener("click", async () => {

    const result = document.getElementById("result");

    if (!pageContent) {
        showMessage("Please read the webpage first.");
        return;
    }

    result.textContent = "Sending webpage to BrowseAI backend...";

    try {

        const response = await fetch(
            "http://localhost:3000/api/test",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    title: pageTitle,
                    content: pageContent
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Backend request failed");
        }

        result.textContent =
            "✓ Backend Connected!\n\n" +
            "Page: " + data.title + "\n" +
            "Characters received: " + data.characters + "\n\n" +
            data.message;

    } catch (error) {

        console.error(error);

        result.textContent =
            "Backend connection failed:\n" + error.message;

    }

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
