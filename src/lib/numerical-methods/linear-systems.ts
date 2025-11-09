/**
 * Métodos Numéricos para Sistemas Lineares
 * Implementação completa de métodos diretos e iterativos
 */

export interface MatrixResult {
  solution: number[];
  steps?: any[];
  matrices?: { [key: string]: number[][] };
  iterations?: number;
  executionTime: number;
  error?: string;
}

// Utilitários
function copyMatrix(matrix: number[][]): number[][] {
  return matrix.map(row => [...row]);
}

function multiplyMatrices(a: number[][], b: number[][]): number[][] {
  const result: number[][] = [];
  for (let i = 0; i < a.length; i++) {
    result[i] = [];
    for (let j = 0; j < b[0].length; j++) {
      result[i][j] = 0;
      for (let k = 0; k < b.length; k++) {
        result[i][j] += a[i][k] * b[k][j];
      }
    }
  }
  return result;
}

function roundValue(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

// Eliminação de Gauss Simples
export function gaussElimination(
  A: number[][],
  b: number[],
  decimals: number = 4
): MatrixResult {
  const start = performance.now();
  const n = A.length;
  const augmented = A.map((row, i) => [...row, b[i]]);
  const steps: any[] = [];

  try {
    // Eliminação progressiva
    for (let k = 0; k < n - 1; k++) {
      for (let i = k + 1; i < n; i++) {
        const factor = augmented[i][k] / augmented[k][k];
        for (let j = k; j <= n; j++) {
          augmented[i][j] -= factor * augmented[k][j];
        }
      }
      steps.push({ step: k + 1, matrix: copyMatrix(augmented) });
    }

    // Substituição regressiva
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      x[i] = augmented[i][n];
      for (let j = i + 1; j < n; j++) {
        x[i] -= augmented[i][j] * x[j];
      }
      x[i] /= augmented[i][i];
      x[i] = roundValue(x[i], decimals);
    }

    return {
      solution: x,
      steps,
      executionTime: performance.now() - start,
    };
  } catch (error) {
    return {
      solution: [],
      executionTime: performance.now() - start,
      error: 'Erro na eliminação de Gauss',
    };
  }
}

// Pivoteamento Parcial
export function partialPivoting(
  A: number[][],
  b: number[],
  decimals: number = 4
): MatrixResult {
  const start = performance.now();
  const n = A.length;
  const augmented = A.map((row, i) => [...row, b[i]]);
  const steps: any[] = [];

  try {
    for (let k = 0; k < n - 1; k++) {
      // Encontrar o pivô
      let maxRow = k;
      for (let i = k + 1; i < n; i++) {
        if (Math.abs(augmented[i][k]) > Math.abs(augmented[maxRow][k])) {
          maxRow = i;
        }
      }

      // Trocar linhas se necessário
      if (maxRow !== k) {
        [augmented[k], augmented[maxRow]] = [augmented[maxRow], augmented[k]];
        steps.push({ step: `Troca ${k} <-> ${maxRow}`, matrix: copyMatrix(augmented) });
      }

      // Eliminação
      for (let i = k + 1; i < n; i++) {
        const factor = augmented[i][k] / augmented[k][k];
        for (let j = k; j <= n; j++) {
          augmented[i][j] -= factor * augmented[k][j];
        }
      }
      steps.push({ step: k + 1, matrix: copyMatrix(augmented) });
    }

    // Substituição regressiva
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      x[i] = augmented[i][n];
      for (let j = i + 1; j < n; j++) {
        x[i] -= augmented[i][j] * x[j];
      }
      x[i] /= augmented[i][i];
      x[i] = roundValue(x[i], decimals);
    }

    return {
      solution: x,
      steps,
      executionTime: performance.now() - start,
    };
  } catch (error) {
    return {
      solution: [],
      executionTime: performance.now() - start,
      error: 'Erro no pivoteamento parcial',
    };
  }
}

// Pivoteamento Completo
export function completePivoting(
  A: number[][],
  b: number[],
  decimals: number = 4
): MatrixResult {
  const start = performance.now();
  const n = A.length;
  const augmented = A.map((row, i) => [...row, b[i]]);
  const order = Array.from({ length: n }, (_, i) => i);
  const steps: any[] = [];

  try {
    for (let k = 0; k < n - 1; k++) {
      // Encontrar o maior elemento em toda a submatriz
      let maxRow = k, maxCol = k;
      for (let i = k; i < n; i++) {
        for (let j = k; j < n; j++) {
          if (Math.abs(augmented[i][j]) > Math.abs(augmented[maxRow][maxCol])) {
            maxRow = i;
            maxCol = j;
          }
        }
      }

      // Trocar linhas
      if (maxRow !== k) {
        [augmented[k], augmented[maxRow]] = [augmented[maxRow], augmented[k]];
      }

      // Trocar colunas
      if (maxCol !== k) {
        for (let i = 0; i < n; i++) {
          [augmented[i][k], augmented[i][maxCol]] = [augmented[i][maxCol], augmented[i][k]];
        }
        [order[k], order[maxCol]] = [order[maxCol], order[k]];
      }

      steps.push({ step: k + 1, matrix: copyMatrix(augmented), order: [...order] });

      // Eliminação
      for (let i = k + 1; i < n; i++) {
        const factor = augmented[i][k] / augmented[k][k];
        for (let j = k; j <= n; j++) {
          augmented[i][j] -= factor * augmented[k][j];
        }
      }
    }

    // Substituição regressiva
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      x[i] = augmented[i][n];
      for (let j = i + 1; j < n; j++) {
        x[i] -= augmented[i][j] * x[j];
      }
      x[i] /= augmented[i][i];
      x[i] = roundValue(x[i], decimals);
    }

    // Reordenar solução
    const solution = new Array(n);
    for (let i = 0; i < n; i++) {
      solution[order[i]] = x[i];
    }

    return {
      solution,
      steps,
      executionTime: performance.now() - start,
    };
  } catch (error) {
    return {
      solution: [],
      executionTime: performance.now() - start,
      error: 'Erro no pivoteamento completo',
    };
  }
}

// Fatoração LU
export function luDecomposition(
  A: number[][],
  b: number[],
  decimals: number = 4
): MatrixResult {
  const start = performance.now();
  const n = A.length;
  const L: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
  const U = copyMatrix(A);

  try {
    // Decomposição LU
    for (let k = 0; k < n - 1; k++) {
      for (let i = k + 1; i < n; i++) {
        L[i][k] = U[i][k] / U[k][k];
        for (let j = k; j < n; j++) {
          U[i][j] -= L[i][k] * U[k][j];
        }
      }
    }

    // Resolver Ly = b
    const y = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      y[i] = b[i];
      for (let j = 0; j < i; j++) {
        y[i] -= L[i][j] * y[j];
      }
    }

    // Resolver Ux = y
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      x[i] = y[i];
      for (let j = i + 1; j < n; j++) {
        x[i] -= U[i][j] * x[j];
      }
      x[i] /= U[i][i];
      x[i] = roundValue(x[i], decimals);
    }

    return {
      solution: x,
      matrices: { L, U, y: [y] },
      executionTime: performance.now() - start,
    };
  } catch (error) {
    return {
      solution: [],
      executionTime: performance.now() - start,
      error: 'Erro na fatoração LU',
    };
  }
}

// Fatoração de Cholesky
export function choleskyDecomposition(
  A: number[][],
  b: number[],
  decimals: number = 4
): MatrixResult {
  const start = performance.now();
  const n = A.length;
  const G: number[][] = Array.from({ length: n }, () => Array(n).fill(0));

  try {
    // Verificar se é simétrica
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(A[i][j] - A[j][i]) > 1e-10) {
          throw new Error('Matriz não é simétrica');
        }
      }
    }

    // Decomposição de Cholesky (G * G^T = A)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        let sum = 0;
        for (let k = 0; k < j; k++) {
          sum += G[i][k] * G[j][k];
        }
        if (i === j) {
          G[i][j] = Math.sqrt(A[i][i] - sum);
        } else {
          G[i][j] = (A[i][j] - sum) / G[j][j];
        }
      }
    }

    // G^T
    const Gt: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => G[j][i])
    );

    // Resolver Gy = b
    const y = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      y[i] = b[i];
      for (let j = 0; j < i; j++) {
        y[i] -= G[i][j] * y[j];
      }
      y[i] /= G[i][i];
    }

    // Resolver G^T x = y
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      x[i] = y[i];
      for (let j = i + 1; j < n; j++) {
        x[i] -= Gt[i][j] * x[j];
      }
      x[i] /= Gt[i][i];
      x[i] = roundValue(x[i], decimals);
    }

    return {
      solution: x,
      matrices: { G, Gt, y: [y] },
      executionTime: performance.now() - start,
    };
  } catch (error) {
    return {
      solution: [],
      executionTime: performance.now() - start,
      error: error instanceof Error ? error.message : 'Erro na fatoração de Cholesky',
    };
  }
}

// Gauss-Jacobi
export function gaussJacobi(
  A: number[][],
  b: number[],
  x0: number[],
  tolerance: number = 1e-6,
  maxIterations: number = 100,
  decimals: number = 4
): MatrixResult {
  const start = performance.now();
  const n = A.length;
  let x = [...x0];
  const steps: any[] = [];

  try {
    for (let iter = 0; iter < maxIterations; iter++) {
      const xNew = new Array(n).fill(0);

      for (let i = 0; i < n; i++) {
        xNew[i] = b[i];
        for (let j = 0; j < n; j++) {
          if (i !== j) {
            xNew[i] -= A[i][j] * x[j];
          }
        }
        xNew[i] /= A[i][i];
        xNew[i] = roundValue(xNew[i], decimals);
      }

      steps.push({ iteration: iter + 1, x: [...xNew] });

      // Verificar convergência
      const error = Math.max(...xNew.map((val, i) => Math.abs(val - x[i])));
      if (error < tolerance) {
        return {
          solution: xNew,
          steps,
          iterations: iter + 1,
          executionTime: performance.now() - start,
        };
      }

      x = xNew;
    }

    return {
      solution: x,
      steps,
      iterations: maxIterations,
      executionTime: performance.now() - start,
      error: 'Máximo de iterações atingido',
    };
  } catch (error) {
    return {
      solution: [],
      executionTime: performance.now() - start,
      error: 'Erro no método de Gauss-Jacobi',
    };
  }
}

// Gauss-Seidel
export function gaussSeidel(
  A: number[][],
  b: number[],
  x0: number[],
  tolerance: number = 1e-6,
  maxIterations: number = 100,
  decimals: number = 4
): MatrixResult {
  const start = performance.now();
  const n = A.length;
  let x = [...x0];
  const steps: any[] = [];

  try {
    for (let iter = 0; iter < maxIterations; iter++) {
      const xOld = [...x];

      for (let i = 0; i < n; i++) {
        x[i] = b[i];
        for (let j = 0; j < n; j++) {
          if (i !== j) {
            x[i] -= A[i][j] * x[j];
          }
        }
        x[i] /= A[i][i];
        x[i] = roundValue(x[i], decimals);
      }

      steps.push({ iteration: iter + 1, x: [...x] });

      // Verificar convergência
      const error = Math.max(...x.map((val, i) => Math.abs(val - xOld[i])));
      if (error < tolerance) {
        return {
          solution: x,
          steps,
          iterations: iter + 1,
          executionTime: performance.now() - start,
        };
      }
    }

    return {
      solution: x,
      steps,
      iterations: maxIterations,
      executionTime: performance.now() - start,
      error: 'Máximo de iterações atingido',
    };
  } catch (error) {
    return {
      solution: [],
      executionTime: performance.now() - start,
      error: 'Erro no método de Gauss-Seidel',
    };
  }
}
