document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start');
    const stopBtn = document.getElementById('stop');
    const statusDiv = document.getElementById('status');

    function updateButtonState(running) {
        if (running) {
            statusDiv.textContent = 'Status: Running';
            statusDiv.style.color = 'green';
            startBtn.disabled = true;
            stopBtn.disabled = false;
        } else {
            statusDiv.textContent = 'Status: Stopped';
            statusDiv.style.color = 'red';
            startBtn.disabled = false;
            stopBtn.disabled = true;
        }
    }

    // Load initial state
    chrome.storage.local.get(['isAxiomRunning'], (result) => {
        updateButtonState(result.isAxiomRunning);
    });

    // Send a message to the content script to start its interval
    function sendMessageToContentScript(action) {
        chrome.tabs.query({ url: "https://axiom.trade/discover" }, (tabs) => {
            if (tabs.length > 0) {
                chrome.tabs.sendMessage(tabs[0].id, { action: action });
            } else {
                alert("Please open the Axiom Discover page first.");
            }
        });
    }

    startBtn.addEventListener('click', () => {
        chrome.storage.local.set({ isAxiomRunning: true });
        updateButtonState(true);
        sendMessageToContentScript('startScraping');
    });

    stopBtn.addEventListener('click', () => {
        chrome.storage.local.set({ isAxiomRunning: false });
        updateButtonState(false);
        sendMessageToContentScript('stopScraping');
    });
});