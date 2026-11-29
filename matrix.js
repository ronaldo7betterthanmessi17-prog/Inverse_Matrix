// 행렬 생성, 복사, 행렬식, 행렬 곱셈 등 기본 연산
window.MatrixMath = (() => {
  const EPSILON = 1e-10;

  function identity(n) {
    return Array.from({ length: n }, (_, r) =>
      Array.from({ length: n }, (_, c) => r === c ? 1 : 0)
    );
  }

  function clone(matrix) {
    return matrix.map(row => row.slice());
  }

  function determinant(matrix) {
    const n = matrix.length;
    const a = clone(matrix);
    let det = 1;
    let sign = 1;

    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(a[r][col]) > Math.abs(a[pivotRow][col])) pivotRow = r;
      }

      if (Math.abs(a[pivotRow][col]) < EPSILON) return 0;

      if (pivotRow !== col) {
        [a[pivotRow], a[col]] = [a[col], a[pivotRow]];
        sign *= -1;
      }

      const pivot = a[col][col];
      det *= pivot;

      for (let r = col + 1; r < n; r++) {
        const factor = a[r][col] / pivot;
        for (let c = col + 1; c < n; c++) {
          a[r][c] -= factor * a[col][c];
        }
      }
    }
    const result = det * sign;
    return Math.abs(result) < EPSILON ? 0 : result;
  }

  function multiply(a, b) {
    const n = a.length;
    const result = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        for (let k = 0; k < n; k++) result[r][c] += a[r][k] * b[k][c];
      }
    }
    return result;
  }

  function formatNumber(value) {
    if (Math.abs(value) < 1e-10) return "0";
    const rounded = Number(value.toFixed(8));
    return String(rounded);
  }

  return { EPSILON, identity, clone, determinant, multiply, formatNumber };
})();
