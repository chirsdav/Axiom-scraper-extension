// Saves options to chrome.storage
function saveOptions() {
    const token = document.getElementById('telegramToken').value;
    const chatId = document.getElementById('telegramChatId').value;
    const webhook = document.getElementById('discordWebhookUrl').value;
    const backendUrl = document.getElementById('backendUrl').value;

    chrome.storage.local.set({
        telegramToken: token,
        telegramChatId: chatId,
        discordWebhookUrl: webhook,
        backendUrl: backendUrl
    }, () => {
        // Update status to let user know options were saved.
        const status = document.getElementById('status');
        status.textContent = 'Options saved.';
        setTimeout(() => {
            status.textContent = '';
        }, 1500);
    });
}

// Restores settings from chrome.storage.
function restoreOptions() {
    chrome.storage.local.get({
        telegramToken: '',
        telegramChatId: '',
        discordWebhookUrl: '',
        backendUrl: ''
    }, (items) => {
        document.getElementById('telegramToken').value = items.telegramToken;
        document.getElementById('telegramChatId').value = items.telegramChatId;
        document.getElementById('discordWebhookUrl').value = items.discordWebhookUrl;
        document.getElementById('backendUrl').value = items.backendUrl;
    });
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('save').addEventListener('click', saveOptions);