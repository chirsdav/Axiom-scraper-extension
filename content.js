// == THIS IS THE UPDATED content.js FILE ==

'use strict';

// --- SCRAPING LOGIC (Runs on the axiom.trade page) ---

const LAST_SNAPSHOT_KEY = 'axiomLastTop5Snapshot_v5';
let checkIntervalId = null; // This will hold the ID of our setInterval timer

async function runAxiomCheck() {
    // This function will now be called every second by the timer
    const tokenRows = document.querySelectorAll('div[style*="overflow-anchor: none"] > div > div[class*="border-b-"]');
    //if (tokenRows.length < 5) return; // Wait for page to fully load

    const top5Tokens = Array.from(tokenRows).slice(0, 5).map(parseTokenRow);
    const currentSnapshotId = top5Tokens.map(t => t.ticker).join(',');

    

    console.log("Axiom Content: Top 5 has changed! Sending data to background.");
    chrome.runtime.sendMessage({ type: 'axiomNewTokens', tokens: top5Tokens });
}

function parseTokenRow(rowElement) {
    const info={};
    const nameElements = rowElement.querySelectorAll('.flex-col > .flex-row > span.text-textPrimary, .flex-col > .flex-row span.text-textTertiary');
    info.ticker = nameElements[0]?.textContent.trim() || 'N/A';
    info.name = nameElements[1]?.textContent.trim() || 'N/A';
    info.age = rowElement.querySelector('.flex-col span.text-primaryGreen')?.textContent.trim() || 'N/A';

    const dataCols = rowElement.querySelectorAll('.min-w-0.flex-1.flex-row.px-\\[12px\\]');
    const headerCols = document.querySelectorAll('.sticky.z-20 .min-w-0.flex-row.flex-1');
    info.marketCap = 'N/A'; info.marketCapChange = ''; info.liquidity = 'N/A'; info.volume = 'N/A'; info.txns = 'N/A';
    info.buys = 'N/A'; info.sells = 'N/A';

    headerCols.forEach((header, index) => {
        const headerText = header.textContent.trim().toLowerCase();
        const dataCell = dataCols[index];
        if (!dataCell) return;
        const value = dataCell.querySelector('span.text-textPrimary')?.textContent.trim() || 'N/A';
        if (headerText.includes('market cap')) {
            info.marketCap = value;
            info.marketCapChange = dataCell.querySelector('span.font-GeistMono')?.textContent.trim() || '';
        } else if (headerText.includes('liquidity')) {
            info.liquidity = value;
        } else if (headerText.includes('volume')) {
            info.volume = value;
        } else if (headerText.includes('txns')) {
            info.txns = value;
            info.buys = dataCell.querySelector('span.text-increase')?.textContent.trim() || 'N/A';
            info.sells = dataCell.querySelector('span.text-decrease')?.textContent.trim() || 'N/A';
        }
    });

    const holderBadge = rowElement.querySelector('i.ri-user-star-line')?.parentElement;
    info.top10Holders = holderBadge ? holderBadge.querySelector('span.font-GeistMono')?.textContent.trim() : 'N/A';

    const regularHolderElement = rowElement.querySelector('i.ri-user-line')?.parentElement;
    info.holders = regularHolderElement ? regularHolderElement.querySelector('span.font-GeistMono')?.textContent.trim() : 'N/A';
    const proTraderElement = rowElement.querySelector('i.icon-pro-trader')?.parentElement;
    info.proTraders = proTraderElement ? proTraderElement.querySelector('span.font-GeistMono')?.textContent.trim() : 'N/A';

    info.twitter = rowElement.querySelector('a[href*="x.com"]')?.href || null;
    info.website = rowElement.querySelector('a i.ri-global-line, a i.icon-pill')?.parentElement.href || null;
    info.telegram = rowElement.querySelector('a[href*="t.me"]')?.href || null;

    const tokenImg = rowElement.querySelector('div.w-full.h-full.relative img');
    info.address = 'N/A';
    if (tokenImg && tokenImg.src.includes('cdn.digitaloceanspaces.com')) {
        info.address = tokenImg.src.split('/').pop().split('.')[0];
    }

    const platformImg = rowElement.querySelector('div[class*="absolute"][class*="rounded-full"] img');
    info.dexInfo = 'Unknown';
    if (platformImg && platformImg.src) {
        info.dexInfo = platformImg.src.split('/').pop().split('.')[0];
    }
    return info;
}


// --- TIMER CONTROL LOGIC ---
function startScraping() {
    if (checkIntervalId) clearInterval(checkIntervalId); // Clear any existing timer
    console.log("Axiom Content: Starting high-frequency check (every 1 second).");
    runAxiomCheck(); // Run immediately once
    checkIntervalId = setInterval(runAxiomCheck, 900); // Then run every second
}

function stopScraping() {
    if (checkIntervalId) {
        clearInterval(checkIntervalId);
        checkIntervalId = null;
        console.log("Axiom Content: Stopped checking.");
    }
}

// --- LISTENERS ---

// Listen for commands from the popup to start/stop the timer
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'startScraping') {
        startScraping();
    } else if (request.action === 'stopScraping') {
        stopScraping();
    }
});

// Check if we should be running when the page first loads
chrome.storage.local.get(['isAxiomRunning'], (result) => {
    if (result.isAxiomRunning) {
        startScraping();
    }
});