// Set the two values below before publishing your own copy.
// The browser opens a draft. This template never sends an email on its own.
const contactEmail = "";
const mowingRoutes = { 27408: "Tuesday" };
const form = document.querySelector("#planner");
const trade = document.body.dataset.trade;
const [project, a, b, c, note] = form.querySelectorAll("select, input, textarea");
const result = document.querySelector("#summary");
const copy = document.querySelector("#copy");
const draft = document.querySelector("#email");
const feedback = document.querySelector("#feedback");
const numberText = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
function swapDeck() {
  if (trade !== "fence") return;
  const deck = project.value === "Deck";
  const labels = deck
    ? ["Length (ft)", "Width (ft)", "Stair count"]
    : ["Total run including gates (ft)", "Gate count", "Width of each gate (ft)"];
  [a, b, c].forEach((el, i) => {
    el.labels[0].querySelector("span").textContent = labels[i];
    el.min = i === 0 || (deck && i === 1) ? "0.01" : "0";
    el.step = (deck ? i === 2 : i === 1) ? "1" : "0.01";
  });
  if (deck !== inDeckMode) {
    const saved = [a.value, b.value, c.value];
    [a.value, b.value, c.value] = alternate;
    alternate = saved;
    inDeckMode = deck;
  }
}
let inDeckMode = false,
  alternate = ["16", "12", "3"];
function refresh() {
  swapDeck();
  feedback.textContent = "";
  const x = Number(a.value),
    y = Number(b.value),
    z = Number(c.value);
  let text,
    invalid = "";
  c.setCustomValidity("");
  if (trade === "pave" && z >= x * y && x * y > 0)
    invalid = "The excluded area must be smaller than the lot.";
  if (trade === "fence" && !inDeckMode && (y * z >= x || (y > 0 && !z)))
    invalid = "Check the gate widths. Leave space for the fence.";
  c.setCustomValidity(invalid);
  const ready = form.checkValidity();
  copy.disabled = !ready;
  draft.hidden = !ready || !contactEmail;
  if (!ready) {
    result.textContent = invalid || "Complete the job details to update your project notes.";
    draft.removeAttribute("href");
    return;
  }
  if (trade === "pave")
    text =
      numberText(x * y - z) +
      " sq ft to pave\n" +
      a.value +
      " × " +
      b.value +
      " ft, less " +
      c.value +
      " sq ft";
  if (trade === "fence")
    text = inDeckMode
      ? numberText(x * y) + " sq ft of deck\n" + x + " × " + y + " ft · Stairs: " + z
      : numberText(x - y * z) +
        " ft of fencing\n" +
        x +
        " ft total · " +
        y +
        " gate" +
        (y === 1 ? "" : "s") +
        (y ? " at " + z + " ft each" : "");
  if (trade === "lawn") {
    const day = mowingRoutes[a.value];
    text =
      (project.value === "One-time cleanup"
        ? "Separate cleanup estimate"
        : day
          ? day + " route · confirm availability"
          : "Route check needed") +
      "\nZIP " +
      a.value +
      " · " +
      numberText(y) +
      " sq ft · Gate: " +
      z +
      " in";
  }
  result.textContent = [project.value, text, note.value.trim()].filter(Boolean).join("\n");
  if (contactEmail)
    draft.href =
      "mailto:" +
      contactEmail +
      "?subject=" +
      encodeURIComponent("Project request — " + project.value) +
      "&body=" +
      encodeURIComponent(result.textContent);
}
form.addEventListener("input", refresh);
form.addEventListener("change", refresh);
form.addEventListener("submit", (event) => event.preventDefault());
document.querySelector("#restore-example").onclick = () => {
  form.reset();
  inDeckMode = false;
  alternate = ["16", "12", "3"];
  refresh();
};
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(result.textContent);
    feedback.textContent = "Copied. Paste the notes into a message.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(result);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Notes selected. Use your device’s Copy command.";
  }
};
if (contactEmail) document.querySelector("#preview").hidden = true;
refresh();
