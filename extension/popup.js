const API_BASE = "http://localhost:3000";

function renderResult(res) {
  const box = document.getElementById("result");
  if (!box || !res) return;
  box.style.display = "block";
  box.innerHTML = "";

  const scoreEl = document.createElement("div");
  scoreEl.className = "score";
  scoreEl.textContent = `Risk Score: ${res.risk_score}/100 (${String(res.risk_level).toUpperCase()})`;

  const metaEl = document.createElement("div");
  metaEl.className = "meta";
  metaEl.textContent = `Category: ${res.threat_category}`;

  const whyEl = document.createElement("div");
  whyEl.textContent = res.why_flagged || "";

  box.appendChild(scoreEl);
  box.appendChild(metaEl);
  box.appendChild(whyEl);
}

document.addEventListener("DOMContentLoaded", async () => {
  const stored = await chrome.storage.local.get(["last_scan", "last_scan_error"]);
  if (stored.last_scan) {
    renderResult(stored.last_scan);
  } else if (stored.last_scan_error) {
    const box = document.getElementById("result");
    if (box) {
      box.style.display = "block";
      box.textContent = stored.last_scan_error;
    }
  }

  const btn = document.getElementById("scan-tab");
  btn?.addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) return;
    try {
      const response = await fetch(`${API_BASE}/api/analyze/url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: tab.url, save_history: false }),
      });
      const json = await response.json();
      if (json.success && json.result) {
        await chrome.storage.local.set({ last_scan: json.result });
        renderResult(json.result);
      }
    } catch {
      const box = document.getElementById("result");
      if (box) {
        box.style.display = "block";
        box.textContent = "Start CyberCamp at http://localhost:3000 first.";
      }
    }
  });
});
