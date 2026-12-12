
const readPageButton = document.getElementById("readPage");
const result = document.getElementById("result");

readPageButton.addEventListener("click", async () => {

    result.textContent = "Reading webpage...";

    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    const response = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
            return {
                title: document.title,
                content: document.body.innerText.slice(0, 10000)
            };
        }
    });

    const page = response[0].result;

    result.textContent =
        "Title: " + page.title +
        "\n\nContent:\n" + page.content;
});
