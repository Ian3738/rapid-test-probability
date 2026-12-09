"use strict";

const formatCount = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 3 });
const formatPercent = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 2 });
const percent = (value) => `${formatPercent.format(value)}%`;

const quiz = document.querySelector("#quiz");
if (quiz) {
  quiz.addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = document.querySelector("#quiz-answer");
    answer.hidden = false;
    answer.focus();
  });

  const svg = document.querySelector("#population-grid");
  const svgNamespace = "http://www.w3.org/2000/svg";
  const cells = Array.from({ length: 1000 }, (_, index) => {
    const cell = document.createElementNS(svgNamespace, "rect");
    cell.setAttribute("x", 12 * (index % 40) + 1.4);
    cell.setAttribute("y", 12 * Math.floor(index / 40) + 1.4);
    cell.setAttribute("width", 9.2);
    cell.setAttribute("height", 9.2);
    return cell;
  });
  svg.append(...cells);

  const prevalence = document.querySelector("#prevalence");
  const sensitivity = document.querySelector("#sensitivity");
  const falsePositiveRate = document.querySelector("#false-positive");
  const sliders = [prevalence, sensitivity, falsePositiveRate];
  const scenarios = [...document.querySelectorAll("[data-scenario]")];
  const status = document.querySelector("#simulation-status");
  let announcement;

  function updateSimulation() {
    for (const slider of sliders) {
      const value = percent(slider.valueAsNumber);
      document.getElementById(`${slider.id}-value`).textContent = value;
      slider.setAttribute("aria-valuetext", value);
    }

    // 以千分之一人為單位計算，表格的加總不受浮點誤差影響。
    const rate = Math.round(prevalence.valueAsNumber * 10);
    const population = rate < 10 ? 10000 : 1000;
    const confirmed = population * rate;
    const healthy = population * 1000 - confirmed;
    const truePositive = confirmed / 1000 * Math.round(sensitivity.valueAsNumber * 10);
    const falsePositive = healthy / 1000 * Math.round(falsePositiveRate.valueAsNumber * 10);
    const positive = truePositive + falsePositive;
    const ppv = percent(100 * truePositive / positive);
    const sensitivityText = percent(sensitivity.valueAsNumber);

    const counts = {
      "true-positive": truePositive,
      "false-negative": confirmed - truePositive,
      "confirmed-total": confirmed,
      "false-positive-count": falsePositive,
      "true-negative": healthy - falsePositive,
      "healthy-total": healthy,
      "positive-total": positive,
      "negative-total": population * 1000 - positive,
      "population-total": population * 1000,
    };

    for (const [id, count] of Object.entries(counts)) {
      document.getElementById(id).textContent = formatCount.format(count / 1000);
    }
    document.querySelector("#table-scale").textContent =
      `以 ${formatCount.format(population)} 人計算期望人數，單位為人。`;
    document.querySelector("#ppv").textContent = ppv;
    document.querySelector("#sensitivity-result").textContent = sensitivityText;
    document.querySelector("#ppv-calc").textContent =
      `${formatCount.format(truePositive / 1000)} ÷ ${formatCount.format(positive / 1000)}`;
    document.querySelector("#sensitivity-calc").textContent =
      `${formatCount.format(truePositive / 1000)} ÷ ${formatCount.format(confirmed / 1000)}`;

    const peoplePerCell = population / cells.length;
    const unitsPerCell = peoplePerCell * 1000;
    const confirmedCells = Math.round(confirmed / unitsPerCell);
    const truePositiveCells = Math.round(truePositive / unitsPerCell);
    const falsePositiveCells = Math.round(falsePositive / unitsPerCell);
    document.querySelector("#grid-scale").textContent =
      peoplePerCell === 1 ? "每格 1 人" : "每格約 10 人";
    document.querySelector("#grid-description").textContent =
      `圖中有 ${confirmedCells} 格確診，其中 ${truePositiveCells} 格加框。${falsePositiveCells} 格沒確診但有加框。格數按比例取整，四格表保留小數。`;

    for (const [index, cell] of cells.entries()) {
      const isConfirmed = index < confirmedCells;
      const isPositive = isConfirmed ? index < truePositiveCells : index < confirmedCells + falsePositiveCells;
      cell.classList.toggle("confirmed", isConfirmed);
      cell.classList.toggle("positive", isPositive);
    }
    clearTimeout(announcement);
    announcement = setTimeout(() => {
      status.textContent = `兩條線的人裡 ${ppv} 真的確診；確診的人裡 ${sensitivityText} 驗出兩條線。`;
    }, 200);
  }

  function selectScenario(selected) {
    for (const scenario of scenarios) {
      scenario.setAttribute("aria-pressed", String(scenario === selected));
    }
  }

  for (const slider of sliders) {
    slider.addEventListener("input", () => {
      selectScenario(null);
      updateSimulation();
    });
  }
  for (const scenario of scenarios) {
    scenario.addEventListener("click", () => {
      prevalence.value = scenario.dataset.scenario;
      sensitivity.value = 80;
      falsePositiveRate.value = 1;
      selectScenario(scenario);
      updateSimulation();
    });
  }
  updateSimulation();
}

for (const table of document.querySelectorAll("[data-round]")) {
  const positive = table.querySelector("[data-positive]");
  const confirmed = table.querySelector("[data-confirmed]");
  const share = table.querySelector("[data-share]");
  const message = document.getElementById(positive.getAttribute("aria-describedby"));

  table.addEventListener("input", () => {
    const total = positive.valueAsNumber;
    const count = confirmed.valueAsNumber;
    const invalidInput = !positive.validity.valid || !confirmed.validity.valid;
    const invalidCount = count > total;

    share.value = "—";
    positive.setAttribute("aria-invalid", String(!positive.validity.valid));
    confirmed.setAttribute("aria-invalid", String(!confirmed.validity.valid || invalidCount));
    if (invalidInput) {
      message.textContent = "請輸入 0 以上的整數。";
    } else if (invalidCount) {
      message.textContent = "站起來且確診的人數不可超過站起來的總人數。";
    } else if (positive.value === "" || confirmed.value === "") {
      message.textContent = "";
    } else if (total === 0) {
      message.textContent = "這輪沒有人站起來，無法計算比例。";
    } else {
      share.value = percent(100 * count / total);
      message.textContent = "";
    }
  });
}

for (const tbody of document.querySelectorAll("[data-class-sizes]")) {
  const first = Number(tbody.dataset.classSizes);
  for (let size = first; size < first + 13; size++) {
    const row = tbody.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = size;
    row.append(heading);
    row.insertCell().textContent = Math.round(size / 10);
    row.insertCell().textContent = Math.round(size / 3);
  }
}

const printButton = document.querySelector("#print-button");
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener("click", () => window.print());
}
