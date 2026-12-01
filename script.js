// Algorithm Explorer: four solutions for the 0/1 Knapsack Problem.

const form = document.getElementById("knapsackForm");
const itemRows = document.getElementById("itemRows");
const capacityInput = document.getElementById("capacity");
const validationMessage = document.getElementById("validationMessage");
const resultsSection = document.getElementById("results");

const exampleItems = [
  { name: "Laptop", weight: 10, value: 60 },
  { name: "Camera", weight: 20, value: 100 },
  { name: "Projector", weight: 30, value: 120 }
];

let latestResults = null;
let latestItems = [];

function addItemRow(item = { name: "", weight: "", value: "" }) {
  if (itemRows.children.length >= 15) {
    showMessage("You can add a maximum of 15 items.");
    return;
  }
  const row = document.createElement("tr");
  row.innerHTML = `
    <td><input type="text" class="item-name" maxlength="30" placeholder="e.g. Laptop" aria-label="Item name"></td>
    <td><input type="number" class="item-weight" min="1" step="1" placeholder="5" aria-label="Item weight"></td>
    <td><input type="number" class="item-value" min="0" step="1" placeholder="10" aria-label="Item value"></td>
    <td><button type="button" class="remove-button" aria-label="Remove item">Remove</button></td>`;
  row.querySelector(".item-name").value = item.name;
  row.querySelector(".item-weight").value = item.weight;
  row.querySelector(".item-value").value = item.value;
  row.querySelector(".remove-button").addEventListener("click", () => {
    row.remove();
    clearMessage();
  });
  itemRows.appendChild(row);
}

function loadExample() {
  itemRows.innerHTML = "";
  exampleItems.forEach(addItemRow);
  capacityInput.value = 50;
  clearMessage();
}

function showMessage(message, success = false) {
  validationMessage.textContent = message;
  validationMessage.className = success ? "message success" : "message";
}
function clearMessage() {
  validationMessage.textContent = "";
  validationMessage.className = "message";
}

function readAndValidateInput() {
  const capacity = Number(capacityInput.value);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 10000) {
    throw new Error("Capacity must be a whole number from 1 to 10,000.");
  }
  const rows = [...itemRows.querySelectorAll("tr")];
  if (rows.length < 1 || rows.length > 15) {
    throw new Error("Please enter between 1 and 15 items.");
  }
  const items = rows.map((row, index) => {
    const name = row.querySelector(".item-name").value.trim();
    const weightText = row.querySelector(".item-weight").value;
    const valueText = row.querySelector(".item-value").value;
    const weight = Number(weightText);
    const value = Number(valueText);
    if (!name) throw new Error(`Please enter a name for item ${index + 1}.`);
    if (!Number.isInteger(weight) || weight <= 0) {
      throw new Error(`Weight for "${name}" must be a positive whole number.`);
    }
    if (!Number.isInteger(value) || value < 0) {
      throw new Error(`Value for "${name}" must be a whole number greater than or equal to 0.`);
    }
    return { name, weight, value, index };
  });
  return { capacity, items };
}

// 1. BRUTE FORCE: enumerate every subset using a bit mask.
function solveBruteForce(items, capacity) {
  let best = { value: 0, weight: 0, selected: [] };
  const combinations = 2 ** items.length;
  for (let mask = 0; mask < combinations; mask++) {
    let weight = 0, value = 0, selected = [];
    for (let i = 0; i < items.length; i++) {
      if ((mask & (1 << i)) !== 0) {
        weight += items[i].weight;
        value += items[i].value;
        selected.push(items[i]);
      }
    }
    if (weight <= capacity && value > best.value) best = { value, weight, selected };
  }
  return best;
}

// 2. GREEDY: take the available item with the highest value/weight ratio.
function solveGreedy(items, capacity) {
  const sorted = [...items].sort((a, b) =>
    (b.value / b.weight) - (a.value / a.weight)
  );
  let weight = 0, value = 0, selected = [];
  for (const item of sorted) {
    if (weight + item.weight <= capacity) {
      selected.push(item);
      weight += item.weight;
      value += item.value;
    }
  }
  return { value, weight, selected };
}

// 3. DYNAMIC PROGRAMMING: dp[i][w] is the best value using first i items
// with capacity w. Store the table to reconstruct the selected items.
function solveDynamicProgramming(items, capacity) {
  const n = items.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w];
      if (item.weight <= w) {
        dp[i][w] = Math.max(dp[i][w],
          item.value + dp[i - 1][w - item.weight]);
      }
    }
  }
  let w = capacity, selected = [];
  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selected.push(items[i - 1]);
      w -= items[i - 1].weight;
    }
  }
  selected.reverse();
  return {
    value: dp[n][capacity],
    weight: selected.reduce((sum, item) => sum + item.weight, 0),
    selected
  };
}

// 4. BACKTRACKING: recursively include/exclude each item.
// A fractional-knapsack upper bound lets us prune branches that cannot beat
// the best solution found so far.
function solveBacktracking(items, capacity) {
  const sorted = [...items].sort((a, b) =>
    (b.value / b.weight) - (a.value / a.weight)
  );
  let best = { value: 0, weight: 0, selected: [] };

  function upperBound(index, currentWeight, currentValue) {
    let remaining = capacity - currentWeight;
    let bound = currentValue;
    for (let i = index; i < sorted.length && remaining > 0; i++) {
      const item = sorted[i];
      if (item.weight <= remaining) {
        remaining -= item.weight;
        bound += item.value;
      } else {
        bound += item.value * (remaining / item.weight);
        break;
      }
    }
    return bound;
  }

  function search(index, weight, value, selected) {
    if (weight > capacity) return;
    if (value > best.value) best = { value, weight, selected: [...selected] };
    if (index === sorted.length) return;
    if (upperBound(index, weight, value) <= best.value) return;

    const item = sorted[index];
    selected.push(item);
    search(index + 1, weight + item.weight, value + item.value, selected);
    selected.pop();
    search(index + 1, weight, value, selected);
  }

  search(0, 0, 0, []);
  return best;
}

const algorithmInfo = {
  brute: {
    name: "Brute Force", time: "O(2ⁿ × n)", space: "O(n)",
    steps: [
      "Generate every possible subset of the items.",
      "Calculate the total weight and total value of each subset.",
      "Ignore any subset whose weight is greater than the capacity.",
      "Keep the feasible subset with the highest value."
    ],
    explanation: "There are 2ⁿ possible subsets. Checking the items in each subset takes up to n operations.",
    note: "This method guarantees an optimal answer because it checks every possible selection. It becomes slow as the number of items grows."
  },
  greedy: {
    name: "Greedy", time: "O(n log n)", space: "O(n)",
    steps: [
      "Calculate value ÷ weight for every item.",
      "Sort items from the highest ratio to the lowest ratio.",
      "Start with an empty bag.",
      "Take each item if it fits in the remaining capacity; otherwise skip it.",
      "Report the items selected and their total value."
    ],
    explanation: "Sorting takes O(n log n). The single pass through the sorted items takes O(n).",
    note: "Greedy is fast, but it is not guaranteed to find the optimal answer for 0/1 Knapsack because an item cannot be divided."
  },
  dp: {
    name: "Dynamic Programming", time: "O(n × W)", space: "O(n × W)",
    steps: [
      "Create a table with rows for items and columns for capacities from 0 to W.",
      "For each item and capacity, first consider leaving the item out.",
      "If the item fits, compare leaving it out with taking it.",
      "Store the larger value in the table.",
      "Trace backwards through the table to identify the selected items."
    ],
    explanation: "The table has (n + 1) × (W + 1) cells, and each cell is calculated in constant time.",
    note: "Dynamic Programming guarantees an optimal answer. W is the integer bag capacity, so this is a pseudo-polynomial algorithm."
  },
  backtracking: {
    name: "Backtracking", time: "O(n × 2ⁿ) worst case", space: "O(n)",
    steps: [
      "Sort items by value-to-weight ratio to calculate a useful upper bound.",
      "At each item, explore two choices: include it or exclude it.",
      "Stop a branch if its weight exceeds the capacity.",
      "Use a fractional upper bound to stop branches that cannot beat the best value found.",
      "Keep the best valid selection found."
    ],
    explanation: "In the worst case, it may visit 2ⁿ branches and calculate an O(n) upper bound at each node. The recursion depth is at most n.",
    note: "The upper bound is used only to prune search branches. The final selected items are always whole items, so the method remains exact."
  }
};

function renderAlgorithm(key) {
  const result = latestResults[key];
  const info = algorithmInfo[key];
  document.getElementById("algorithmName").textContent = info.name;
  document.getElementById("timeComplexity").textContent = `Time: ${info.time}`;
  document.getElementById("totalValue").textContent = result.value;
  document.getElementById("totalWeight").textContent = `${result.weight} kg`;
  document.getElementById("selectedCount").textContent = result.selected.length;
  const selectedContainer = document.getElementById("selectedItems");
  selectedContainer.innerHTML = "";
  if (result.selected.length === 0) {
    selectedContainer.innerHTML = '<span class="empty-result">No items selected. The best value is 0.</span>';
  } else {
    result.selected.forEach(item => {
      const chip = document.createElement("span");
      chip.className = "item-chip";
      chip.textContent = `${item.name} · ${item.weight} kg · value ${item.value}`;
      selectedContainer.appendChild(chip);
    });
  }
  const list = document.getElementById("stepsList");
  list.innerHTML = "";
  info.steps.forEach(step => {
    const li = document.createElement("li");
    li.textContent = step;
    list.appendChild(li);
  });
  document.getElementById("timeText").textContent = info.time;
  document.getElementById("spaceText").textContent = info.space;
  document.getElementById("complexityExplanation").textContent = info.explanation;
  document.getElementById("algorithmNote").textContent = info.note;

  document.querySelectorAll(".tab").forEach(tab => {
    const active = tab.dataset.algorithm === key;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

function renderComparison() {
  const tbody = document.getElementById("comparisonRows");
  tbody.innerHTML = "";
  Object.keys(algorithmInfo).forEach(key => {
    const result = latestResults[key];
    const row = document.createElement("tr");
    [algorithmInfo[key].name, result.value, `${result.weight} kg`, algorithmInfo[key].time].forEach(text => {
      const cell = document.createElement("td");
      cell.textContent = text;
      row.appendChild(cell);
    });
    tbody.appendChild(row);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  try {
    const { capacity, items } = readAndValidateInput();
    latestItems = items;
    latestResults = {
      brute: solveBruteForce(items, capacity),
      greedy: solveGreedy(items, capacity),
      dp: solveDynamicProgramming(items, capacity),
      backtracking: solveBacktracking(items, capacity)
    };
    clearMessage();
    showMessage("All four algorithms completed successfully.", true);
    resultsSection.hidden = false;
    renderComparison();
    renderAlgorithm("brute");
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    showMessage(error.message);
    resultsSection.hidden = true;
  }
});

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    if (latestResults) renderAlgorithm(tab.dataset.algorithm);
  });
});

document.getElementById("addItem").addEventListener("click", () => addItemRow());
document.getElementById("loadExample").addEventListener("click", loadExample);

loadExample();
