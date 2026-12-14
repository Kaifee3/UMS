// Lightweight ML implementation: multiple linear regression trained on
// historical student records. This keeps the demo self-contained in Node.js.
function dot(a, b) {
  return a.reduce((sum, v, i) => sum + v * b[i], 0);
}

function transpose(A) {
  return A[0].map((_, i) => A.map(row => row[i]));
}

function multiply(A, B) {
  return A.map(row => B[0].map((_, j) => row.reduce((s, _, k) => s + row[k] * B[k][j], 0)));
}

function inverse(A) {
  const n = A.length;
  const M = A.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  ]);

  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(M[r][i]) > Math.abs(M[pivot][i])) pivot = r;
    }
    if (Math.abs(M[pivot][i]) < 1e-10) return null;
    [M[i], M[pivot]] = [M[pivot], M[i]];

    const divisor = M[i][i];
    for (let c = 0; c < 2 * n; c++) M[i][c] /= divisor;

    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const factor = M[r][i];
      for (let c = 0; c < 2 * n; c++) M[r][c] -= factor * M[i][c];
    }
  }

  return M.map(row => row.slice(n));
}

function trainLinearRegression(samples) {
  if (samples.length < 3) return null;

  const X = samples.map(s => [1, s.attendance / 100, s.assignments / 100, s.previousMarks / 100]);
  const y = samples.map(s => [s.target / 100]);

  const Xt = transpose(X);
  const XtX = multiply(Xt, X);
  const inv = inverse(XtX);
  if (!inv) return null;

  const weights = multiply(multiply(inv, Xt), y).map(row => row[0]);
  return weights;
}

function predict(weights, input) {
  const x = [1, input.attendance / 100, input.assignments / 100, input.previousMarks / 100];
  return Math.max(0, Math.min(100, dot(x, weights) * 100));
}

module.exports = { trainLinearRegression, predict };
