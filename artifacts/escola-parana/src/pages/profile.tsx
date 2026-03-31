import React from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { User, LogOut, Mail, BadgeCheck, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, isLoading } = useAuth();
  const queryClient = useQueryClient();

  const logoutMutation = useLogout({
    mutation: {
      onSuccess: () => {
        queryClient.setQueryData(getGetMeQueryKey(), null);
        setLocation("/");
      }
    }
  });

  if (isLoading) {
    return <div className="p-8 text-center">Carregando...</div>;
  }

  if (!user) {
    setLocation("/entrar");
    return null;
  }

  const roleLabel = {
    "aluno": "Aluno",
    "responsavel": "Responsável",
    "professor": "Professor",
    "instituicao": "Instituição"
  }[user.role] || user.role;

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl flex-1">
      <div className="bg-white border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="bg-primary/5 p-8 border-b border-border flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 bg-primary text-white rounded-full flex items-center justify-center text-4xl font-bold shadow-md">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-3xl font-bold text-foreground">{user.name}</h1>
            <div className="inline-flex items-center mt-2 bg-primary/10 text-primary font-medium px-3 py-1 rounded-full text-sm">
              <BadgeCheck className="w-4 h-4 mr-1.5" />
              Perfil: {roleLabel}
            </div>
          </div>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-1">
              <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Mail className="w-4 h-4" /> E-mail
              </div>
              <div className="text-foreground font-medium p-3 bg-muted/30 rounded-md border border-border/50">
                {user.email}
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="w-4 h-4" /> Membro desde
              </div>
              <div className="text-foreground font-medium p-3 bg-muted/30 rounded-md border border-border/50">
                {new Date(user.createdAt).toLocaleDateString('pt-BR')}
              </div>
            </div>
          </div>
          
          <div className="pt-8 mt-4 border-t border-border flex justify-end">
            <Button 
              variant="destructive" 
              onClick={() => logoutMutation.mutate({})}
              disabled={logoutMutation.isPending}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              {logoutMutation.isPending ? "Saindo..." : "Sair da Conta"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
