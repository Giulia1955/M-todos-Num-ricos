/**
 * Métodos Numéricos para Aproximação de Raízes
 * Implementação completa de métodos iterativos
 */

export interface RootResult {
  root: number;
  steps?: any[];
  iterations?: number;
  executionTime: number;
  error?: string;
}

function roundValue(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

// Avaliar função a partir de string
function evaluateFunction(funcStr: string, x: number): number {
  try {
    // Substituir operadores comuns
    const cleanFunc = funcStr
      .replace(/\^/g, '**')
      .replace(/Math\./g, '')
      .replace(/\bx\b/g, `(${x})`);
    
    // Usar Function para avaliar (mais seguro que eval)
    const func = new Function('x', `
      const {sin, cos, tan, exp, log, sqrt, abs, pow} = Math;
      return ${cleanFunc};
    `);
    
    return func(x);
  } catch (error) {
    throw new Error('Erro ao avaliar função: ' + error);
  }
}

// Método da Bissecção
export function bisection(
  funcStr: string,
  a: number,
  b: number,
  tolerance: number = 1e-6,
  maxIterations: number = 100,
  decimals: number = 4
): RootResult {
  const start = performance.now();
  const steps: any[] = [];

  try {
    let fa = evaluateFunction(funcStr, a);
    let fb = evaluateFunction(funcStr, b);

    // Verificar se há mudança de sinal
    if (fa * fb > 0) {
      return {
        root: 0,
        executionTime: performance.now() - start,
        error: 'Não há mudança de sinal no intervalo',
      };
    }

    let iter = 0;
    let c = a;

    while (iter < maxIterations) {
      c = (a + b) / 2;
      const fc = evaluateFunction(funcStr, c);

      steps.push({
        iteration: iter + 1,
        a: roundValue(a, decimals),
        b: roundValue(b, decimals),
        c: roundValue(c, decimals),
        fc: roundValue(fc, decimals),
      });

      if (Math.abs(fc) < tolerance || (b - a) / 2 < tolerance) {
        return {
          root: roundValue(c, decimals),
          steps,
          iterations: iter + 1,
          executionTime: performance.now() - start,
        };
      }

      if (fa * fc < 0) {
        b = c;
        fb = fc;
      } else {
        a = c;
        fa = fc;
      }

      iter++;
    }

    return {
      root: roundValue(c, decimals),
      steps,
      iterations: iter,
      executionTime: performance.now() - start,
      error: 'Máximo de iterações atingido',
    };
  } catch (error) {
    return {
      root: 0,
      executionTime: performance.now() - start,
      error: error instanceof Error ? error.message : 'Erro no método da bissecção',
    };
  }
}

// Método de Newton
export function newton(
  funcStr: string,
  derivStr: string,
  x0: number,
  tolerance: number = 1e-6,
  maxIterations: number = 100,
  decimals: number = 4
): RootResult {
  const start = performance.now();
  const steps: any[] = [];
  let x = x0;

  try {
    for (let iter = 0; iter < maxIterations; iter++) {
      const fx = evaluateFunction(funcStr, x);
      const fpx = evaluateFunction(derivStr, x);

      if (Math.abs(fpx) < 1e-10) {
        return {
          root: 0,
          executionTime: performance.now() - start,
          error: 'Derivada muito próxima de zero',
        };
      }

      const xNew = x - fx / fpx;

      steps.push({
        iteration: iter + 1,
        x: roundValue(x, decimals),
        fx: roundValue(fx, decimals),
        fpx: roundValue(fpx, decimals),
        xNew: roundValue(xNew, decimals),
      });

      if (Math.abs(xNew - x) < tolerance) {
        return {
          root: roundValue(xNew, decimals),
          steps,
          iterations: iter + 1,
          executionTime: performance.now() - start,
        };
      }

      x = xNew;
    }

    return {
      root: roundValue(x, decimals),
      steps,
      iterations: maxIterations,
      executionTime: performance.now() - start,
      error: 'Máximo de iterações atingido',
    };
  } catch (error) {
    return {
      root: 0,
      executionTime: performance.now() - start,
      error: error instanceof Error ? error.message : 'Erro no método de Newton',
    };
  }
}

// Método MIL (Ponto Fixo)
export function mil(
  gFuncStr: string,
  x0: number,
  tolerance: number = 1e-6,
  maxIterations: number = 100,
  decimals: number = 4
): RootResult {
  const start = performance.now();
  const steps: any[] = [];
  let x = x0;

  try {
    for (let iter = 0; iter < maxIterations; iter++) {
      const xNew = evaluateFunction(gFuncStr, x);

      steps.push({
        iteration: iter + 1,
        x: roundValue(x, decimals),
        xNew: roundValue(xNew, decimals),
        error: roundValue(Math.abs(xNew - x), decimals),
      });

      if (Math.abs(xNew - x) < tolerance) {
        return {
          root: roundValue(xNew, decimals),
          steps,
          iterations: iter + 1,
          executionTime: performance.now() - start,
        };
      }

      x = xNew;
    }

    return {
      root: roundValue(x, decimals),
      steps,
      iterations: maxIterations,
      executionTime: performance.now() - start,
      error: 'Máximo de iterações atingido',
    };
  } catch (error) {
    return {
      root: 0,
      executionTime: performance.now() - start,
      error: error instanceof Error ? error.message : 'Erro no método MIL',
    };
  }
}

// Método da Secante
export function secant(
  funcStr: string,
  x0: number,
  x1: number,
  tolerance: number = 1e-6,
  maxIterations: number = 100,
  decimals: number = 4
): RootResult {
  const start = performance.now();
  const steps: any[] = [];

  try {
    let fx0 = evaluateFunction(funcStr, x0);
    let fx1 = evaluateFunction(funcStr, x1);

    for (let iter = 0; iter < maxIterations; iter++) {
      if (Math.abs(fx1 - fx0) < 1e-10) {
        return {
          root: 0,
          executionTime: performance.now() - start,
          error: 'Divisão por zero detectada',
        };
      }

      const x2 = x1 - fx1 * (x1 - x0) / (fx1 - fx0);
      const fx2 = evaluateFunction(funcStr, x2);

      steps.push({
        iteration: iter + 1,
        x0: roundValue(x0, decimals),
        x1: roundValue(x1, decimals),
        x2: roundValue(x2, decimals),
        fx2: roundValue(fx2, decimals),
      });

      if (Math.abs(x2 - x1) < tolerance) {
        return {
          root: roundValue(x2, decimals),
          steps,
          iterations: iter + 1,
          executionTime: performance.now() - start,
        };
      }

      x0 = x1;
      fx0 = fx1;
      x1 = x2;
      fx1 = fx2;
    }

    return {
      root: roundValue(x1, decimals),
      steps,
      iterations: maxIterations,
      executionTime: performance.now() - start,
      error: 'Máximo de iterações atingido',
    };
  } catch (error) {
    return {
      root: 0,
      executionTime: performance.now() - start,
      error: error instanceof Error ? error.message : 'Erro no método da secante',
    };
  }
}

// Método Regula Falsi (Falsa Posição)
export function regulaFalsi(
  funcStr: string,
  a: number,
  b: number,
  tolerance: number = 1e-6,
  maxIterations: number = 100,
  decimals: number = 4
): RootResult {
  const start = performance.now();
  const steps: any[] = [];

  try {
    let fa = evaluateFunction(funcStr, a);
    let fb = evaluateFunction(funcStr, b);

    // Verificar se há mudança de sinal
    if (fa * fb > 0) {
      return {
        root: 0,
        executionTime: performance.now() - start,
        error: 'Não há mudança de sinal no intervalo',
      };
    }

    let c = a;

    for (let iter = 0; iter < maxIterations; iter++) {
      c = (a * fb - b * fa) / (fb - fa);
      const fc = evaluateFunction(funcStr, c);

      steps.push({
        iteration: iter + 1,
        a: roundValue(a, decimals),
        b: roundValue(b, decimals),
        c: roundValue(c, decimals),
        fc: roundValue(fc, decimals),
      });

      if (Math.abs(fc) < tolerance) {
        return {
          root: roundValue(c, decimals),
          steps,
          iterations: iter + 1,
          executionTime: performance.now() - start,
        };
      }

      if (fa * fc < 0) {
        b = c;
        fb = fc;
      } else {
        a = c;
        fa = fc;
      }
    }

    return {
      root: roundValue(c, decimals),
      steps,
      iterations: maxIterations,
      executionTime: performance.now() - start,
      error: 'Máximo de iterações atingido',
    };
  } catch (error) {
    return {
      root: 0,
      executionTime: performance.now() - start,
      error: error instanceof Error ? error.message : 'Erro no método regula falsi',
    };
  }
}
