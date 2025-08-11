// == THIS IS THE UPDATED background.js FILE ==


// --- NOTIFICATION LOGIC ---
async function sendToTelegram(message) {
    const settings = await chrome.storage.local.get(['telegramToken', 'telegramChatId']);
    if (!settings.telegramToken || !settings.telegramChatId) return;

    fetch(`https://api.telegram.org/bot${settings.telegramToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            chat_id: settings.telegramChatId,
            text: message,
            parse_mode: 'Markdown',
            disable_web_page_preview: true
        }),
    }).catch(err => console.error("Telegram request failed:", err));
}

async function sendToDiscord(message) {
    const settings = await chrome.storage.local.get(['discordWebhookUrl']);
    if (!settings.discordWebhookUrl) return;

    fetch(settings.discordWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: message }),
    }).catch(err => console.error("Discord request failed:", err));
}

async function sendToBackend(tokenData) {
    const settings = await chrome.storage.local.get(['backendUrl']);
    if (!settings.backendUrl) return;

    fetch(settings.backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tokenData)
    })
    .then(response => console.log(`Custom backend response status: ${response.status}`))
    .catch(err => console.error("Custom backend request failed:", err));
}

// --- MESSAGE HANDLING ---
chrome.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
    if (request.type === 'axiomNewTokens') {
        console.log("Axiom BKG: Received token data. Sending notifications.");
        const telegramMessage = formatMessage(request.tokens, 'Markdown');
        const discordMessage = formatMessage(request.tokens, 'Discord');
        
        sendToBackend(request.tokens);
        // await new Promise(resolve => setTimeout(resolve, 500));
        sendToTelegram(telegramMessage);
        // await new Promise(resolve => setTimeout(resolve, 500));
        sendToDiscord(discordMessage);
    }
});


// --- HELPER FUNCTION ---
function formatMessage(tokens, formatType) {
    const bold = (text) => formatType === 'Markdown' ? `*${text}*` : `**${text}**`;
    const code = (text) => `\`${text}\``;
    let message = `📈 ${bold('Axiom Top 5 Token Update')}\n\n`;
    tokens.forEach((token, index) => {
        message += `${bold(`${index + 1}. ${token.name} (${token.ticker})`)}\n`;
        message += `  - DEX: ${bold(token.dexInfo)}\n`;
        message += `  - MC: ${bold(token.marketCap)} (${token.marketCapChange}) | Age: ${bold(token.age)}\n`;
        if (token.liquidity !== 'N/A') message += `  - Liq: ${bold(token.liquidity)} | Vol: ${bold(token.volume)}\n`;
        message += `  - Buys/Sells: ${bold(token.buys)} / ${bold(token.sells)}\n`;
        message += `  - Top 10 Holders: ${bold(token.top10Holders)}\n`;
        message += `  - Holders/Pro: ${bold(token.holders)} / ${bold(token.proTraders)}\n`;
        message += `  - Address: ${code(token.address)}\n`;
        let socials = [];
        if (token.twitter) socials.push(`[Twitter](${token.twitter})`);
        if (token.website) socials.push(`[Website](${token.website})`);
        if (token.telegram) socials.push(`[Telegram](${token.telegram})`);
        if (socials.length > 0) message += `  - Links: ${socials.join(' | ')}\n`;
        message += '\n';
    });
    return message;
}