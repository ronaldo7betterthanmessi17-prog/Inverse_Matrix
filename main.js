// 화면 이벤트 및 사용자 입력 관리
(() => {
  const sizeSelect = document.getElementById("matrix-size");
  const exampleSelect = document.getElementById("example-select");
  const inputArea = document.getElementById("matrix-input");
  const errorArea = document.getElementById("input-error");
  const resultSection = document.getElementById("result-section");
  const stepsSection = document.getElementById("steps-section");
  const checkSection = document.getElementById("check-section");

  function createInputs(size, values = null) {
    inputArea.replaceChildren();
    inputArea.style.gridTemplateColumns = `repeat(1, max-content)`;

    for (let r = 0; r < size; r++) {
      const row = document.createElement("div");
      row.className = "matrix-row";
      for (let c = 0; c < size; c++) {
        const input = document.createElement("input");
        input.className = "matrix-cell";
        input.type = "number";
        input.step = "any";
        input.inputMode = "decimal";
        input.setAttribute("aria-label", `${r + 1}행 ${c + 1}열`);
        input.placeholder = "0";
        input.value = values ? values[r][c] : (r === c ? "1" : "0");
        row.appendChild(input);
      }
      inputArea.appendChild(row);
    }
  }

  function readMatrix() {
    const rows = [...inputArea.querySelectorAll(".matrix-row")];
    return rows.map((row, r) =>
      [...row.querySelectorAll("input")].map((input, c) => {
        if (input.value.trim() === "") throw new Error(`${r + 1}행 ${c + 1}열의 값을 입력해 주세요.`);
        const value = Number(input.value);
        if (!Number.isFinite(value)) throw new Error(`${r + 1}행 ${c + 1}열에 올바른 숫자를 입력해 주세요.`);
        return value;
      })
    );
  }

  function hideResults() {
    resultSection.hidden = true;
    stepsSection.hidden = true;
    checkSection.hidden = true;
  }

  function calculate() {
    errorArea.hidden = true;
    try {
      const matrix = readMatrix();
      const result = InverseSolver.solve(matrix);
      resultSection.hidden = false;

      const status = document.getElementById("result-status");
      const summary = document.getElementById("result-summary");
      const matrices = document.getElementById("result-matrices");
      matrices.replaceChildren();

      summary.textContent = `행렬식 det(A) = ${MatrixMath.formatNumber(result.determinant)}`;

      if (!result.invertible) {
        status.textContent = "역행렬 없음";
        status.className = "status failure";
        summary.textContent += " · 행렬식이 0이므로 이 행렬의 역행렬은 존재하지 않습니다.";
        stepsSection.hidden = false;
        document.getElementById("steps-list").replaceChildren();
        const note = document.createElement("p");
        note.className = "section-description";
        note.textContent = "가우스-조르당 소거 과정에서 피벗을 만들 수 없는 열이 발생했습니다. 이는 행렬이 역행렬을 갖지 않는다는 뜻입니다.";
        document.getElementById("steps-list").appendChild(note);
        checkSection.hidden = true;
        return;
      }

      status.textContent = "계산 성공";
      status.className = "status success";
      matrices.append(
        MatrixDisplay.renderMatrix(matrix, "입력한 행렬 A"),
        MatrixDisplay.renderMatrix(result.inverse, "역행렬 A⁻¹")
      );

      stepsSection.hidden = false;
      MatrixDisplay.showSteps(result.steps, document.getElementById("steps-list"));

      const product = MatrixMath.multiply(matrix, result.inverse);
      const n = matrix.length;
      let maxError = 0;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const expected = r === c ? 1 : 0;
          maxError = Math.max(maxError, Math.abs(product[r][c] - expected));
        }
      }

      checkSection.hidden = false;
      const check = document.getElementById("check-result");
      check.replaceChildren();
      const checkBox = document.createElement("div");
      checkBox.className = maxError < 1e-7 ? "check-box" : "check-box warning";
      checkBox.textContent = maxError < 1e-7
        ? "검산 성공: A × A⁻¹ ≈ I 입니다."
        : `검산 오차가 있습니다. 최대 오차: ${MatrixMath.formatNumber(maxError)}`;
      check.append(checkBox, MatrixDisplay.renderMatrix(product, "A × A⁻¹ 계산 결과"));
    } catch (error) {
      errorArea.textContent = error.message;
      errorArea.hidden = false;
      hideResults();
    }
  }

  sizeSelect.addEventListener("change", () => {
    createInputs(Number(sizeSelect.value));
    hideResults();
    errorArea.hidden = true;
  });

  document.getElementById("calculate-button").addEventListener("click", calculate);

  document.getElementById("clear-button").addEventListener("click", () => {
    createInputs(Number(sizeSelect.value));
    errorArea.hidden = true;
    hideResults();
    exampleSelect.value = "";
  });

  exampleSelect.addEventListener("change", () => {
    const examples = {
      basic: { size: 2, matrix: [[1, 2], [3, 4]] },
      swap: { size: 2, matrix: [[0, 1], [2, 3]] },
      singular: { size: 2, matrix: [[1, 2], [2, 4]] },
      three: { size: 3, matrix: [[2, 1, 0], [1, 2, 1], [0, 1, 2]] }
    };
    const selected = examples[exampleSelect.value];
    if (!selected) return;
    sizeSelect.value = String(selected.size);
    createInputs(selected.size, selected.matrix);
    hideResults();
    errorArea.hidden = true;
  });

  createInputs(Number(sizeSelect.value));
})();
