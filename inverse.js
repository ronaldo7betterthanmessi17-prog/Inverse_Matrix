// 가우스-조르당 소거법으로 역행렬을 구하고 각 단계를 기록
window.InverseSolver = (() => {
  const { EPSILON, identity, clone, determinant } = window.MatrixMath;

  function solve(matrix) {
    const n = matrix.length;
    const left = clone(matrix);
    const right = identity(n);
    const steps = [];
    const det = determinant(matrix);

    if (det === 0) {
      return { invertible: false, determinant: det, steps, inverse: null };
    }

    steps.push({
      title: "확장행렬 만들기",
      detail: "원래 행렬 A의 오른쪽에 단위행렬 I를 붙입니다. 목표는 왼쪽을 I로 만드는 것입니다.",
      left: clone(left), right: clone(right)
    });

    for (let col = 0; col < n; col++) {
      // 부분 피벗팅: 현재 열에서 절댓값이 가장 큰 원소를 피벗으로 선택
      let pivotRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(left[r][col]) > Math.abs(left[pivotRow][col])) pivotRow = r;
      }

      if (Math.abs(left[pivotRow][col]) < EPSILON) {
        return { invertible: false, determinant: 0, steps, inverse: null };
      }

      if (pivotRow !== col) {
        [left[pivotRow], left[col]] = [left[col], left[pivotRow]];
        [right[pivotRow], right[col]] = [right[col], right[pivotRow]];
        steps.push({
          title: `R${col + 1}과 R${pivotRow + 1} 교환`,
          detail: `피벗을 0이 아닌 값으로 선택하기 위해 ${col + 1}행과 ${pivotRow + 1}행을 바꿉니다.`,
          left: clone(left), right: clone(right)
        });
      }

      // 피벗을 1로 만들기
      const pivot = left[col][col];
      if (Math.abs(pivot - 1) > EPSILON) {
        for (let c = 0; c < n; c++) {
          left[col][c] /= pivot;
          right[col][c] /= pivot;
        }
        steps.push({
          title: `R${col + 1}을 ${formatFactor(1 / pivot)}배`,
          detail: `피벗 ${MatrixMath.formatNumber(pivot)}을 1로 만들기 위해 ${col + 1}행 전체를 ${formatFactor(1 / pivot)}배 합니다.`,
          left: clone(left), right: clone(right)
        });
      }

      // 피벗 열의 다른 원소를 0으로 만들기
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = left[r][col];
        if (Math.abs(factor) < EPSILON) continue;

        for (let c = 0; c < n; c++) {
          left[r][c] -= factor * left[col][c];
          right[r][c] -= factor * right[col][c];
        }

        steps.push({
          title: `R${r + 1}에 ${formatFactor(-factor)} × R${col + 1} 적용`,
          detail: `${r + 1}행의 피벗 열 원소를 0으로 만들기 위해 ${r + 1}행에 ${formatFactor(-factor)}배 한 ${col + 1}행을 더합니다.`,
          left: clone(left), right: clone(right)
        });
      }
    }

    // 계산 중 발생한 아주 작은 오차 정리
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (Math.abs(left[r][c]) < EPSILON) left[r][c] = 0;
        if (Math.abs(right[r][c]) < EPSILON) right[r][c] = 0;
      }
    }

    steps.push({
      title: "역행렬 완성",
      detail: "왼쪽이 단위행렬 I가 되었으므로 오른쪽 행렬이 A의 역행렬 A⁻¹입니다.",
      left: clone(left), right: clone(right)
    });

    return { invertible: true, determinant: det, steps, inverse: right };
  }

  function formatFactor(value) {
    const rounded = Number(value.toFixed(6));
    return String(rounded);
  }

  return { solve };
})();
