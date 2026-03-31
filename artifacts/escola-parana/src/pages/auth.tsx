import React, { useState } from "react";
import { useLocation } from "wouter";
import { useLogin, useRegister, useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { School } from "lucide-react";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState<"aluno" | "responsavel" | "professor" | "instituicao">("aluno");

  const loginMutation = useLogin({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast({ title: "Login realizado com sucesso." });
        setLocation("/");
      },
      onError: (error) => {
        toast({ 
          title: "Erro no login", 
          description: error.error || "Verifique suas credenciais.", 
          variant: "destructive" 
        });
      }
    }
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast({ title: "Cadastro realizado com sucesso." });
        setLocation("/");
      },
      onError: (error) => {
        toast({ 
          title: "Erro no cadastro", 
          description: error.error || "Não foi possível concluir o cadastro.", 
          variant: "destructive" 
        });
      }
    }
  });

  if (user) {
    setLocation("/perfil");
    return null;
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ data: { email: loginEmail, password: loginPassword } });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({ 
      data: { name: regName, email: regEmail, password: regPassword, role: regRole } 
    });
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-muted/20 px-4 py-12">
      <div className="w-full max-w-md bg-white border border-border rounded-xl shadow-lg p-6">
        <div className="flex flex-col items-center mb-8 text-center">
          <School className="w-12 h-12 text-primary mb-4" />
          <h1 className="text-2xl font-bold text-primary">Escola Paraná</h1>
          <p className="text-sm text-muted-foreground mt-1">Acesso à plataforma cívica</p>
        </div>

        <Tabs defaultValue="entrar" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="entrar">Entrar</TabsTrigger>
            <TabsTrigger value="cadastrar">Cadastrar</TabsTrigger>
          </TabsList>
          
          <TabsContent value="entrar">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input 
                  id="email" 
                  type="email" 
                  required 
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  placeholder="seu@email.com" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input 
                  id="password" 
                  type="password" 
                  required 
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full bg-primary" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Entrando..." : "Entrar"}
              </Button>
            </form>
          </TabsContent>
          
          <TabsContent value="cadastrar">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reg-name">Nome Completo</Label>
                <Input 
                  id="reg-name" 
                  required 
                  value={regName}
                  onChange={e => setRegName(e.target.value)}
                  placeholder="Nome e Sobrenome" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">E-mail</Label>
                <Input 
                  id="reg-email" 
                  type="email" 
                  required 
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  placeholder="seu@email.com" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Senha</Label>
                <Input 
                  id="reg-password" 
                  type="password" 
                  required 
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div className="space-y-3 pt-2">
                <Label>Qual é o seu perfil?</Label>
                <RadioGroup 
                  value={regRole} 
                  onValueChange={(val) => setRegRole(val as any)} 
                  className="grid grid-cols-2 gap-3"
                >
                  <div className="flex items-center space-x-2 border p-3 rounded-md has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-all">
                    <RadioGroupItem value="aluno" id="role-aluno" />
                    <Label htmlFor="role-aluno" className="font-normal cursor-pointer w-full">Aluno</Label>
                  </div>
                  <div className="flex items-center space-x-2 border p-3 rounded-md has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-all">
                    <RadioGroupItem value="responsavel" id="role-responsavel" />
                    <Label htmlFor="role-responsavel" className="font-normal cursor-pointer w-full">Responsável</Label>
                  </div>
                  <div className="flex items-center space-x-2 border p-3 rounded-md has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-all">
                    <RadioGroupItem value="professor" id="role-professor" />
                    <Label htmlFor="role-professor" className="font-normal cursor-pointer w-full">Professor</Label>
                  </div>
                  <div className="flex items-center space-x-2 border p-3 rounded-md has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-all">
                    <RadioGroupItem value="instituicao" id="role-inst" />
                    <Label htmlFor="role-inst" className="font-normal cursor-pointer w-full text-xs">Instituição</Label>
                  </div>
                </RadioGroup>
              </div>
              <Button type="submit" className="w-full bg-primary mt-6" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "Cadastrando..." : "Criar Conta"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
