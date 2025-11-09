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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  bisection,
  newton,
  mil,
  secant,
  regulaFalsi,
  type RootResult,
} from "@/lib/numerical-methods/root-approximation";
import { Play, Loader2, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

type MethodType = "compare" | "bisection" | "newton" | "mil" | "secant" | "regulafalsi";

export function RootApproximationTab() {
  const [method, setMethod] = useState<MethodType>("compare");
  const [funcStr, setFuncStr] = useState<string>("x**3 - 9*x + 3");
  const [derivStr, setDerivStr] = useState<string>("3*x**2 - 9");
  const [gFuncStr, setGFuncStr] = useState<string>("(x**3 + 3) / 9");
  const [intervalA, setIntervalA] = useState<number>(0);
  const [intervalB, setIntervalB] = useState<number>(1);
  const [x0, setX0] = useState<number>(1);
  const [x1, setX1] = useState<number>(2);
  const [tolerance, setTolerance] = useState<number>(0.000001);
  const [maxIterations, setMaxIterations] = useState<number>(100);
  const [decimals, setDecimals] = useState<number>(6);
  const [result, setResult] = useState<RootResult | null>(null);
  const [compareResults, setCompareResults] = useState<{ method: string; result: RootResult }[]>(
    []
  );
  const [isCalculating, setIsCalculating] = useState(false);

  const methodNames: Record<MethodType, string> = {
    compare: "Comparar Todos os Métodos",
    bisection: "Bissecção",
    newton: "Newton",
    mil: "MIL (Ponto Fixo)",
    secant: "Secante",
    regulafalsi: "Regula Falsi",
  };

  const needsInterval = method === "bisection" || method === "regulafalsi" || method === "compare";
  const needsDerivative = method === "newton" || method === "compare";
  const needsGFunction = method === "mil" || method === "compare";
  const needsX0 = method === "newton" || method === "mil" || method === "secant" || method === "compare";
  const needsX1 = method === "secant" || method === "compare";

  const handleSingleMethod = () => {
    setIsCalculating(true);
    try {
      let res: RootResult;

      switch (method) {
        case "bisection":
          res = bisection(funcStr, intervalA, intervalB, tolerance, maxIterations, decimals);
          break;
        case "newton":
          res = newton(funcStr, derivStr, x0, tolerance, maxIterations, decimals);
          break;
        case "mil":
          res = mil(gFuncStr, x0, tolerance, maxIterations, decimals);
          break;
        case "secant":
          res = secant(funcStr, x0, x1, tolerance, maxIterations, decimals);
          break;
        case "regulafalsi":
          res = regulaFalsi(funcStr, intervalA, intervalB, tolerance, maxIterations, decimals);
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
    const results: { method: string; result: RootResult }[] = [];

    try {
      results.push({
        method: "Bissecção",
        result: bisection(funcStr, intervalA, intervalB, tolerance, maxIterations, decimals),
      });
      results.push({
        method: "Newton",
        result: newton(funcStr, derivStr, x0, tolerance, maxIterations, decimals),
      });
      results.push({
        method: "MIL",
        result: mil(gFuncStr, x0, tolerance, maxIterations, decimals),
      });
      results.push({
        method: "Secante",
        result: secant(funcStr, x0, x1, tolerance, maxIterations, decimals),
      });
      results.push({
        method: "Regula Falsi",
        result: regulaFalsi(funcStr, intervalA, intervalB, tolerance, maxIterations, decimals),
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
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Use notação JavaScript: x**2 para x², sqrt(x), sin(x), cos(x), exp(x), log(x)
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label>Função f(x)</Label>
              <Input
                value={funcStr}
                onChange={(e) => setFuncStr(e.target.value)}
                placeholder="Ex: x**3 - 9*x + 3"
              />
            </div>

            {needsDerivative && (
              <div className="space-y-2">
                <Label>Derivada f'(x)</Label>
                <Input
                  value={derivStr}
                  onChange={(e) => setDerivStr(e.target.value)}
                  placeholder="Ex: 3*x**2 - 9"
                />
              </div>
            )}

            {needsGFunction && (
              <div className="space-y-2">
                <Label>Função Iterativa g(x)</Label>
                <Input
                  value={gFuncStr}
                  onChange={(e) => setGFuncStr(e.target.value)}
                  placeholder="Ex: (x**3 + 3) / 9"
                />
              </div>
            )}

            <Separator />

            {needsInterval && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Intervalo a</Label>
                  <Input
                    type="number"
                    value={intervalA}
                    onChange={(e) => setIntervalA(parseFloat(e.target.value))}
                    step="any"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Intervalo b</Label>
                  <Input
                    type="number"
                    value={intervalB}
                    onChange={(e) => setIntervalB(parseFloat(e.target.value))}
                    step="any"
                  />
                </div>
              </div>
            )}

            {needsX0 && (
              <div className="space-y-2">
                <Label>Valor Inicial x₀</Label>
                <Input
                  type="number"
                  value={x0}
                  onChange={(e) => setX0(parseFloat(e.target.value))}
                  step="any"
                />
              </div>
            )}

            {needsX1 && (
              <div className="space-y-2">
                <Label>Valor Inicial x₁</Label>
                <Input
                  type="number"
                  value={x1}
                  onChange={(e) => setX1(parseFloat(e.target.value))}
                  step="any"
                />
              </div>
            )}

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
                            <p className="text-sm font-medium">Raiz encontrada:</p>
                            <p className="text-2xl font-bold font-mono text-accent">
                              x = {result.root.toFixed(decimals)}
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
                    <div className="bg-accent/10 p-6 rounded-lg text-center border-2 border-accent">
                      <h3 className="text-sm font-medium text-muted-foreground mb-2">
                        Raiz Encontrada
                      </h3>
                      <p className="text-4xl font-bold font-mono text-accent">
                        x = {result.root.toFixed(decimals)}
                      </p>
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

                    {result.steps && result.steps.length > 0 && (
                      <div className="space-y-2">
                        <Separator />
                        <h3 className="font-semibold">Passos da Solução:</h3>
                        <div className="max-h-96 overflow-y-auto space-y-2">
                          {result.steps.map((step, i) => (
                            <Card key={i} className="p-3">
                              <div className="text-xs space-y-1">
                                {Object.entries(step).map(([key, value]) => (
                                  <div key={key} className="grid grid-cols-2">
                                    <span className="text-muted-foreground font-medium">
                                      {key}:
                                    </span>
                                    <span className="font-mono">
                                      {typeof value === "number"
                                        ? value.toFixed(decimals)
                                        : String(value)}
                                    </span>
                                  </div>
                                ))}
                              </div>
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
