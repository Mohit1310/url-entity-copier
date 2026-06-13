chrome.runtime.onMessage.addListener((message) => {
  if (message.type !== "COPY") return;

  navigator.clipboard.writeText(message.value);
});