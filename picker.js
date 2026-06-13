const params = new URLSearchParams(window.location.search);

const candidates = JSON.parse(
  decodeURIComponent(params.get("data") || "[]")
);

const app = document.getElementById("app");

let selectedIndex = 0;

function copy(value) {
  navigator.clipboard.writeText(value);

  document.body.innerHTML = `
    <div style="
      display:flex;
      align-items:center;
      justify-content:center;
      height:100vh;
      font-family:sans-serif;
      font-size:18px;
    ">
      ✓ Copied: ${value}
    </div>
  `;

  setTimeout(() => {
    window.close();
  }, 800);
}

function render() {
  app.innerHTML = `
    <div class="title">
      Copy URL Entity
    </div>
  `;

  candidates.forEach((candidate, index) => {
    const item = document.createElement("div");

    item.className =
      index === selectedIndex
        ? "item selected"
        : "item";

    item.innerHTML = `
      <div class="type">${candidate.type}</div>
      <div class="value">${candidate.value}</div>
    `;

    item.addEventListener("click", () => {
      copy(candidate.value);
    });

    app.appendChild(item);
  });
}

render();

document.addEventListener("keydown", (e) => {
  switch (e.key) {
    case "ArrowDown":
      selectedIndex =
        (selectedIndex + 1) % candidates.length;
      render();
      break;

    case "ArrowUp":
      selectedIndex =
        (selectedIndex - 1 + candidates.length) %
        candidates.length;
      render();
      break;

    case "Enter":
      copy(candidates[selectedIndex].value);
      break;

    case "Escape":
      window.close();
      break;
  }
});