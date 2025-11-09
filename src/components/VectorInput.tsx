import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";

interface VectorInputProps {
  vector: number[];
  onChange: (vector: number[]) => void;
  label?: string;
}

export function VectorInput({ vector, onChange, label }: VectorInputProps) {
  const addElement = () => {
    onChange([...vector, 0]);
  };

  const removeElement = (index: number) => {
    if (vector.length > 1) {
      onChange(vector.filter((_, i) => i !== index));
    }
  };

  const updateElement = (index: number, value: string) => {
    const newVector = vector.map((v, i) => (i === index ? parseFloat(value) || 0 : v));
    onChange(newVector);
  };

  return (
    <div className="space-y-2">
      {label && <label className="text-sm font-medium">{label}</label>}
      <div className="border rounded-lg p-4 bg-card space-y-2">
        {vector.map((value, index) => (
          <div key={index} className="flex gap-2 items-center">
            <span className="text-sm text-muted-foreground w-8">x{index}</span>
            <Input
              type="number"
              value={value}
              onChange={(e) => updateElement(index, e.target.value)}
              className="flex-1"
              step="any"
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeElement(index)}
              className="h-8 w-8 text-destructive"
              disabled={vector.length <= 1}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addElement} className="w-full gap-2">
          <Plus className="h-4 w-4" />
          Adicionar Elemento
        </Button>
      </div>
    </div>
  );
}
