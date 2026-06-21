// background.js - Browser Extension background service worker

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "send-to-core-downloader",
    title: "Send Link to Core Downloader",
    contexts: ["link", "page"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "send-to-core-downloader") {
    const url = info.linkUrl || info.pageUrl;
    if (!url) return;

    const gatewayUrl = "http://localhost:8000";
    try {
      await fetch(`${gatewayUrl}/v1/download`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url })
      });
      console.log(`[Extension] Link forwarded successfully: ${url}`);
    } catch (err) {
      console.error(`[Extension] Failed to connect to local gateway: ${err.message}`);
    }
  }
});
