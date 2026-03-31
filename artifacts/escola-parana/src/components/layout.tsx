import React from "react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-bold text-xl text-primary tracking-tight">Escola Paraná</span>
            </Link>
            <nav className="hidden md:flex gap-6">
              <Link href="/buscar" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Buscar Escolas
              </Link>
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            {user ? (
              <Link href="/perfil">
                <Button variant="outline" className="gap-2 border-primary/20 hover:border-primary/50 text-primary">
                  Meu Perfil
                </Button>
              </Link>
            ) : (
              <Link href="/entrar">
                <Button className="bg-primary hover:bg-primary/90 text-white font-medium">
                  Entrar
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t bg-muted/40 py-8 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Plataforma cívica para avaliação e melhoria das escolas do Paraná.
          </p>
          <div className="flex justify-center items-center gap-4 text-sm text-muted-foreground/60">
            <span>© {new Date().getFullYear()} Escola Paraná</span>
            <span>•</span>
            <Link href="/" className="hover:text-primary transition-colors">Início</Link>
            <span>•</span>
            <Link href="/buscar" className="hover:text-primary transition-colors">Buscar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
