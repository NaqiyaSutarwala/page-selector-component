const PAGE_COUNT = 6;

const pagesContainer = document.getElementById("pages-container");
const chkAll = document.getElementById("chk-all");

const pageChks = () => [...document.querySelectorAll(".page-chk")];
const uncheckTimers = new WeakMap();

/* ------------------ RENDER ------------------ */
const renderPages = (count) => {
  pagesContainer.innerHTML = Array.from(
    { length: count },
    (_, i) => `
    <label class="row page-row">
      <span class="row-label">Page ${i + 1}</span>
      <span class="cb-wrap">
        <input type="checkbox" class="page-chk" />
        <span class="cb-box"></span>
      </span>
    </label>
  `,
  ).join("");
};

const syncAllState = () => {
  const checks = pageChks();
  const checkedCount = checks.filter((c) => c.checked).length;

  chkAll.checked = checkedCount === checks.length;
  chkAll.indeterminate = checkedCount > 0 && checkedCount < checks.length;
};

const runUncheckSequence = (input) => {
  const box = input.closest(".row")?.querySelector(".cb-box");
  if (!box) return;

  const existing = uncheckTimers.get(box);
  if (existing) {
    clearTimeout(existing.stage8);
    clearTimeout(existing.clear);
  }

  box.classList.remove("uncheck-stage-8");
  box.classList.add("uncheck-stage-7");

  const stage8 = setTimeout(() => {
    box.classList.remove("uncheck-stage-7");
    box.classList.add("uncheck-stage-8");
  }, 90);

  const clear = setTimeout(() => {
    box.classList.remove("uncheck-stage-7", "uncheck-stage-8");
    uncheckTimers.delete(box);
  }, 210);

  uncheckTimers.set(box, { stage8, clear });
};

chkAll.addEventListener("change", () => {
  pageChks().forEach((c) => {
    const wasChecked = c.checked;
    c.checked = chkAll.checked;
    if (wasChecked && !c.checked) {
      runUncheckSequence(c);
    }
  });
});

document.addEventListener("change", (e) => {
  if (!e.target.classList.contains("page-chk")) return;
  if (!e.target.checked) {
    runUncheckSequence(e.target);
  }
  syncAllState();
});

document.addEventListener("pointerdown", (e) => {
  const row = e.target.closest(".row");
  if (!row) return;

  const box = row.querySelector(".cb-box");
  if (!box) return;

  box.classList.add("pressed");
});

const clearPressedState = () => {
  document.querySelectorAll(".cb-box.pressed").forEach((box) => {
    box.classList.remove("pressed");
  });
};

document.addEventListener("pointerup", clearPressedState);
document.addEventListener("pointercancel", clearPressedState);

renderPages(PAGE_COUNT);
syncAllState();
