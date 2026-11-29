// 계산 결과와 확장행렬을 화면에 출력
window.MatrixDisplay = (() => {
  const { formatNumber } = window.MatrixMath;

  function renderMatrix(matrix, title) {
    const card = document.createElement("div");
    card.className = "matrix-card";
    const heading = document.createElement("h3");
    heading.textContent = title;
    card.appendChild(heading);

    const display = document.createElement("div");
    display.className = "matrix-display";
    const leftBracket = document.createElement("span");
    leftBracket.className = "matrix-bracket";
    leftBracket.textContent = "[";
    const rightBracket = document.createElement("span");
    rightBracket.className = "matrix-bracket";
    rightBracket.textContent = "]";
    const values = document.createElement("div");
    values.className = "matrix-values";

    matrix.forEach(row => {
      const rowEl = document.createElement("div");
      rowEl.className = "matrix-value-row";
      row.forEach(value => {
        const cell = document.createElement("span");
        cell.className = "matrix-value";
        cell.textContent = formatNumber(value);
        rowEl.appendChild(cell);
      });
      values.appendChild(rowEl);
    });

    display.append(leftBracket, values, rightBracket);
    card.appendChild(display);
    return card;
  }

  function renderAugmented(left, right) {
    const wrapper = document.createElement("div");
    wrapper.className = "augmented";
    left.forEach((row, r) => {
      const rowEl = document.createElement("div");
      rowEl.className = "aug-row";
      row.forEach(value => {
        const cell = document.createElement("span");
        cell.className = "aug-cell";
        cell.textContent = formatNumber(value);
        rowEl.appendChild(cell);
      });
      const divider = document.createElement("span");
      divider.className = "aug-divider";
      rowEl.appendChild(divider);
      right[r].forEach(value => {
        const cell = document.createElement("span");
        cell.className = "aug-cell";
        cell.textContent = formatNumber(value);
        rowEl.appendChild(cell);
      });
      wrapper.appendChild(rowEl);
    });
    return wrapper;
  }

  function showSteps(steps, target) {
    target.replaceChildren();
    steps.forEach((step, index) => {
      const card = document.createElement("article");
      card.className = "step-card";
      const top = document.createElement("div");
      top.className = "step-top";
      const number = document.createElement("span");
      number.className = "step-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const title = document.createElement("h3");
      title.className = "step-title";
      title.textContent = step.title;
      top.append(number, title);

      const detail = document.createElement("p");
      detail.className = "step-detail";
      detail.textContent = step.detail;
      card.append(top, detail, renderAugmented(step.left, step.right));
      target.appendChild(card);
    });
  }

  return { renderMatrix, showSteps };
})();
