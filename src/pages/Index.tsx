import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator } from "lucide-react";
import { LinearSystemsTab } from "@/components/LinearSystemsTab";
import { RootApproximationTab } from "@/components/RootApproximationTab";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Calculator className="h-8 w-8" />
            <div>
              <h1 className="text-3xl font-bold">Cálculo Numérico</h1>
              <p className="text-sm opacity-90">
                Métodos Numéricos para Sistemas Lineares e Aproximação de Raízes
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Métodos Numéricos</CardTitle>
            <CardDescription>
              Selecione uma categoria e escolha o método de resolução ou compare todos os métodos
              disponíveis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="linear" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="linear">Sistemas Lineares</TabsTrigger>
                <TabsTrigger value="roots">Aproximação de Raízes</TabsTrigger>
              </TabsList>

              <TabsContent value="linear" className="mt-6">
                <LinearSystemsTab />
              </TabsContent>

              <TabsContent value="roots" className="mt-6">
                <RootApproximationTab />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-6 text-center text-sm text-muted-foreground">
        <p>Aplicação Acadêmica de Cálculo Numérico</p>
      </footer>
    </div>
  );
};

export default Index;
