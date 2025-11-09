import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";

interface MatrixInputProps {
  matrix: number[][];
  onChange: (matrix: number[][]) => void;
  label?: string;
}

export function MatrixInput({ matrix, onChange, label }: MatrixInputProps) {
  const addRow = () => {
    const newRow = Array(matrix[0]?.length || 1).fill(0);
    onChange([...matrix, newRow]);
  };

  const addColumn = () => {
    const newMatrix = matrix.map(row => [...row, 0]);
    onChange(newMatrix);
  };

  const removeRow = (index: number) => {
    if (matrix.length > 1) {
      onChange(matrix.filter((_, i) => i !== index));
    }
  };

  const removeColumn = (colIndex: number) => {
    if (matrix[0].length > 1) {
      onChange(matrix.map(row => row.filter((_, i) => i !== colIndex)));
    }
  };

  const updateCell = (row: number, col: number, value: string) => {
    const newMatrix = matrix.map((r, i) =>
      i === row ? r.map((c, j) => (j === col ? parseFloat(value) || 0 : c)) : r
    );
    onChange(newMatrix);
  };

  return (
    <div className="space-y-2">
      {label && <label className="text-sm font-medium">{label}</label>}
      <div className="border rounded-lg p-4 bg-card">
        <div className="overflow-x-auto">
          <table className="border-collapse">
            <tbody>
              {matrix.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, colIndex) => (
                    <td key={colIndex} className="p-1">
                      <Input
                        type="number"
                        value={cell}
                        onChange={(e) => updateCell(rowIndex, colIndex, e.target.value)}
                        className="w-20 text-center"
                        step="any"
                      />
                    </td>
                  ))}
                  <td className="p-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeRow(rowIndex)}
                      className="h-8 w-8 text-destructive"
                      disabled={matrix.length <= 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex gap-2 mt-4">
          <Button variant="outline" size="sm" onClick={addRow} className="gap-2">
            <Plus className="h-4 w-4" />
            Linha
          </Button>
          <Button variant="outline" size="sm" onClick={addColumn} className="gap-2">
            <Plus className="h-4 w-4" />
            Coluna
          </Button>
          {matrix[0].length > 1 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => removeColumn(matrix[0].length - 1)}
              className="gap-2 text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              Última Coluna
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
