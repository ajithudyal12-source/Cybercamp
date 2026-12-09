const DEFAULT_API_BASE = "http://localhost:3000";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "cybercamp-check-link",
    title: "Check Link with CyberCamp",
    contexts: ["link"],
  });
  chrome.contextMenus.create({
    id: "cybercamp-check-text",
    title: "Analyze Selected Text with CyberCamp",
    contexts: ["selection"],
  });
});

async function getApiBase() {
  const stored = await chrome.storage.local.get("cybercamp_api_base");
  return stored.cybercamp_api_base || DEFAULT_API_BASE;
}

chrome.contextMenus.onClicked.addListener(async (info) => {
  const base = await getApiBase();

  try {
    if (info.menuItemId === "cybercamp-check-link" && info.linkUrl) {
      const res = await fetch(`${base}/api/analyze/url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: info.linkUrl, save_history: false }),
      });
      const json = await res.json();
      await chrome.storage.local.set({ last_scan: json.result ?? null });
    } else if (
      info.menuItemId === "cybercamp-check-text" &&
      info.selectionText
    ) {
      const res = await fetch(`${base}/api/analyze/text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: info.selectionText,
          save_history: false,
        }),
      });
      const json = await res.json();
      await chrome.storage.local.set({ last_scan: json.result ?? null });
    }
  } catch {
    await chrome.storage.local.set({
      last_scan_error:
        "Could not reach CyberCamp API. Ensure CyberCamp server is running.",
    });
  }
});
