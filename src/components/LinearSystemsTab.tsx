import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MatrixInput } from "@/components/MatrixInput";
import { VectorInput } from "@/components/VectorInput";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  gaussElimination,
  partialPivoting,
  completePivoting,
  luDecomposition,
  choleskyDecomposition,
  gaussJacobi,
  gaussSeidel,
  type MatrixResult,
} from "@/lib/numerical-methods/linear-systems";
import { Play, Loader2 } from "lucide-react";

type MethodType =
  | "compare"
  | "gauss"
  | "partial"
  | "complete"
  | "lu"
  | "cholesky"
  | "jacobi"
  | "seidel";

export function LinearSystemsTab() {
  const [method, setMethod] = useState<MethodType>("compare");
  const [matrixA, setMatrixA] = useState<number[][]>([[2, 1], [1, 3]]);
  const [vectorB, setVectorB] = useState<number[]>([5, 6]);
  const [vectorX0, setVectorX0] = useState<number[]>([0, 0]);
  const [tolerance, setTolerance] = useState<number>(0.000001);
  const [maxIterations, setMaxIterations] = useState<number>(100);
  const [decimals, setDecimals] = useState<number>(4);
  const [result, setResult] = useState<MatrixResult | null>(null);
  const [compareResults, setCompareResults] = useState<{ method: string; result: MatrixResult }[]>(
    []
  );
  const [isCalculating, setIsCalculating] = useState(false);

  const methodNames: Record<MethodType, string> = {
    compare: "Comparar Todos os Métodos",
    gauss: "Eliminação de Gauss",
    partial: "Pivoteamento Parcial",
    complete: "Pivoteamento Completo",
    lu: "Fatoração LU",
    cholesky: "Fatoração de Cholesky",
    jacobi: "Gauss-Jacobi",
    seidel: "Gauss-Seidel",
  };

  const needsX0 = method === "jacobi" || method === "seidel";
  const needsIterativeParams = needsX0 || method === "compare";

  const handleSingleMethod = () => {
    setIsCalculating(true);
    try {
      let res: MatrixResult;

      switch (method) {
        case "gauss":
          res = gaussElimination(matrixA, vectorB, decimals);
          break;
        case "partial":
          res = partialPivoting(matrixA, vectorB, decimals);
          break;
        case "complete":
          res = completePivoting(matrixA, vectorB, decimals);
          break;
        case "lu":
          res = luDecomposition(matrixA, vectorB, decimals);
          break;
        case "cholesky":
          res = choleskyDecomposition(matrixA, vectorB, decimals);
          break;
        case "jacobi":
          res = gaussJacobi(matrixA, vectorB, vectorX0, tolerance, maxIterations, decimals);
          break;
        case "seidel":
          res = gaussSeidel(matrixA, vectorB, vectorX0, tolerance, maxIterations, decimals);
          break;
        default:
          throw new Error("Método não reconhecido");
      }

      setResult(res);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Cálculo concluído!");
      }
    } catch (error) {
      toast.error("Erro ao calcular: " + error);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleCompareAll = () => {
    setIsCalculating(true);
    const results: { method: string; result: MatrixResult }[] = [];

    try {
      // Métodos diretos
      results.push({ method: "Gauss", result: gaussElimination(matrixA, vectorB, decimals) });
      results.push({
        method: "Pivoteamento Parcial",
        result: partialPivoting(matrixA, vectorB, decimals),
      });
      results.push({
        method: "Pivoteamento Completo",
        result: completePivoting(matrixA, vectorB, decimals),
      });
      results.push({ method: "LU", result: luDecomposition(matrixA, vectorB, decimals) });
      results.push({
        method: "Cholesky",
        result: choleskyDecomposition(matrixA, vectorB, decimals),
      });

      // Métodos iterativos
      results.push({
        method: "Gauss-Jacobi",
        result: gaussJacobi(matrixA, vectorB, vectorX0, tolerance, maxIterations, decimals),
      });
      results.push({
        method: "Gauss-Seidel",
        result: gaussSeidel(matrixA, vectorB, vectorX0, tolerance, maxIterations, decimals),
      });

      setCompareResults(results);
      toast.success("Comparação concluída!");
    } catch (error) {
      toast.error("Erro ao comparar métodos: " + error);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleCalculate = () => {
    if (method === "compare") {
      handleCompareAll();
    } else {
      handleSingleMethod();
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Coluna de Entrada */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Método</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={method} onValueChange={(v) => setMethod(v as MethodType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(methodNames).map(([key, name]) => (
                  <SelectItem key={key} value={key}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dados de Entrada</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <MatrixInput matrix={matrixA} onChange={setMatrixA} label="Matriz A" />
            <VectorInput vector={vectorB} onChange={setVectorB} label="Vetor b" />

            {needsIterativeParams && (
              <>
                <Separator />
                <VectorInput
                  vector={vectorX0}
                  onChange={setVectorX0}
                  label="Chutes Iniciais (X₀)"
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tolerância</Label>
                    <Input
                      type="number"
                      value={tolerance}
                      onChange={(e) => setTolerance(parseFloat(e.target.value))}
                      step="0.000001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Máx. Iterações</Label>
                    <Input
                      type="number"
                      value={maxIterations}
                      onChange={(e) => setMaxIterations(parseInt(e.target.value))}
                      step="1"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label>Casas Decimais</Label>
              <Input
                type="number"
                value={decimals}
                onChange={(e) => setDecimals(parseInt(e.target.value))}
                min="0"
                max="10"
                step="1"
              />
            </div>

            <Button
              onClick={handleCalculate}
              className="w-full"
              size="lg"
              disabled={isCalculating}
            >
              {isCalculating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Calculando...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  {method === "compare" ? "Comparar Todos" : "Calcular"}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Coluna de Resultado */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Resultados</CardTitle>
            <CardDescription>
              {method === "compare"
                ? "Comparação de todos os métodos"
                : `Método: ${methodNames[method]}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {method === "compare" && compareResults.length > 0 && (
              <div className="space-y-4">
                {compareResults.map(({ method, result }) => (
                  <Card key={method} className="border-l-4 border-l-accent">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{method}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {result.error ? (
                        <p className="text-sm text-destructive">{result.error}</p>
                      ) : (
                        <>
                          <div>
                            <p className="text-sm font-medium">Solução:</p>
                            <p className="text-sm font-mono">
                              [{result.solution.map((v) => v.toFixed(decimals)).join(", ")}]
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="text-muted-foreground">Tempo:</span>{" "}
                              {result.executionTime.toFixed(2)}ms
                            </div>
                            {result.iterations && (
                              <div>
                                <span className="text-muted-foreground">Iterações:</span>{" "}
                                {result.iterations}
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {method !== "compare" && result && (
              <div className="space-y-4">
                {result.error ? (
                  <p className="text-destructive">{result.error}</p>
                ) : (
                  <>
                    <div>
                      <h3 className="font-semibold mb-2">Solução (x):</h3>
                      <div className="bg-muted p-4 rounded-lg font-mono">
                        {result.solution.map((val, i) => (
                          <div key={i}>
                            x{i} = {val.toFixed(decimals)}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Tempo de execução:</span>
                        <p className="font-semibold">{result.executionTime.toFixed(2)}ms</p>
                      </div>
                      {result.iterations && (
                        <div>
                          <span className="text-muted-foreground">Iterações:</span>
                          <p className="font-semibold">{result.iterations}</p>
                        </div>
                      )}
                    </div>

                    {result.matrices && (
                      <div className="space-y-3">
                        <Separator />
                        <h3 className="font-semibold">Matrizes Intermediárias:</h3>
                        {Object.entries(result.matrices).map(([name, matrix]) => {
                          const is2D = Array.isArray(matrix[0]);
                          return (
                            <div key={name}>
                              <p className="text-sm font-medium mb-1">{name}:</p>
                              <div className="bg-muted p-3 rounded-lg overflow-x-auto">
                                <pre className="text-xs font-mono">
                                  {is2D
                                    ? (matrix as number[][]).map((row) => row.map((v) => v.toFixed(decimals)).join("  ")).join("\n")
                                    : (matrix as any as number[]).map((v) => v.toFixed(decimals)).join("\n")}
                                </pre>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {result.steps && result.steps.length > 0 && (
                      <div className="space-y-2">
                        <Separator />
                        <h3 className="font-semibold">Passos da Solução:</h3>
                        <div className="max-h-96 overflow-y-auto space-y-2">
                          {result.steps.map((step, i) => (
                            <Card key={i} className="p-3">
                              <p className="text-xs font-mono">{JSON.stringify(step, null, 2)}</p>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {!result && compareResults.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                Configure os parâmetros e clique em calcular para ver os resultados
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
