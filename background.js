import { extractCandidates } from "./parser.js";

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "copy-entity") return;

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  if (!tab?.url) return;

  const candidates = extractCandidates(tab.url);

  if (!candidates.length) {
    return;
  }

  // Single candidate -> copy immediately
  if (candidates.length === 1) {
    await copyDirectly(tab.id, candidates[0].value);
    return;
  }

  // Multiple candidates -> show picker
  const encoded = encodeURIComponent(
    JSON.stringify(candidates)
  );

  chrome.windows.create({
    url: `picker.html?data=${encoded}`,
    type: "popup",
    width: 500,
    height: 600,
  });
});

async function copyDirectly(tabId, value) {
  try {
    await chrome.tabs.sendMessage(tabId, {
      type: "COPY",
      value,
    });

    console.log("Copied:", value);
  } catch (err) {
    console.error(err);
  }
}