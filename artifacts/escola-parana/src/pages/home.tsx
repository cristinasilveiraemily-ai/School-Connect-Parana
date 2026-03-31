import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SearchIcon, Star, MessageSquare, AlertTriangle, Users, MapPin, School as SchoolIcon } from "lucide-react";
import { 
  useGetSummary, 
  getGetSummaryQueryKey,
  useGetSchools,
  type School
} from "@workspace/api-client-react";

// For flag, user asked to generate one if needed or just use standard approach, but user asked specifically for flag below fold, no emoji.
// Will use an img tag pointing to a generic open-source brazilian flag, or placeholder if not found. Better to just use a standard wikimedia URL.
const BRAZIL_FLAG_URL = "https://upload.wikimedia.org/wikipedia/commons/0/05/Flag_of_Brazil.svg";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: summary, isLoading: isSummaryLoading } = useGetSummary();
  const { data: searchResults, isLoading: isSearchLoading } = useGetSchools(
    { search: debouncedSearch },
    { query: { enabled: debouncedSearch.length > 2 } }
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setLocation(`/buscar?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full bg-primary/5 py-24 px-4 text-center">
        <div className="container mx-auto max-w-4xl space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold text-primary tracking-tight">
            Avalie e reporte problemas das escolas do Paraná
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Uma plataforma comunitária para alunos, responsáveis, professores e instituições do ambiente escolar paranaense.
          </p>
          
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto mt-8 relative">
            <div className="relative flex items-center w-full">
              <SearchIcon className="absolute left-4 w-5 h-5 text-muted-foreground" />
              <Input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Busque pelo nome da escola..."
                className="w-full pl-12 pr-24 h-14 text-lg rounded-full border-primary/20 shadow-sm focus-visible:ring-primary focus-visible:border-primary transition-all"
              />
              <Button 
                type="submit" 
                className="absolute right-2 h-10 rounded-full px-6 bg-primary text-white hover:bg-primary/90"
              >
                Buscar
              </Button>
            </div>

            {debouncedSearch.length > 2 && searchResults && (
              <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg border border-border overflow-hidden z-50 text-left">
                {isSearchLoading ? (
                  <div className="p-4 text-muted-foreground text-center">Buscando...</div>
                ) : searchResults.length > 0 ? (
                  <ul className="max-h-60 overflow-auto">
                    {searchResults.slice(0, 5).map(school => (
                      <li key={school.id}>
                        <Link href={`/escola/${school.id}`} className="flex items-center px-4 py-3 hover:bg-muted/50 transition-colors border-b last:border-0">
                          <SchoolIcon className="w-5 h-5 text-primary mr-3" />
                          <div>
                            <div className="font-medium text-foreground">{school.name}</div>
                            <div className="text-sm text-muted-foreground">{school.city}</div>
                          </div>
                        </Link>
                      </li>
                    ))}
                    {searchResults.length > 5 && (
                      <li>
                        <Link href={`/buscar?q=${encodeURIComponent(debouncedSearch)}`} className="block px-4 py-3 text-center text-sm font-medium text-primary hover:bg-muted/50">
                          Ver todos os resultados
                        </Link>
                      </li>
                    )}
                  </ul>
                ) : (
                  <div className="p-4 text-muted-foreground text-center">Nenhuma escola encontrada</div>
                )}
              </div>
            )}
          </form>
        </div>
      </section>

      {/* Stats Section */}
      <section className="w-full py-16 px-4 bg-white border-b border-border">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard 
              icon={<SchoolIcon className="w-8 h-8 text-primary" />} 
              value={summary?.totalSchools} 
              label="Escolas" 
              loading={isSummaryLoading} 
            />
            <StatCard 
              icon={<MessageSquare className="w-8 h-8 text-primary" />} 
              value={summary?.totalReviews} 
              label="Avaliações" 
              loading={isSummaryLoading} 
            />
            <StatCard 
              icon={<AlertTriangle className="w-8 h-8 text-accent" />} 
              value={summary?.totalReports} 
              label="Problemas Reportados" 
              loading={isSummaryLoading} 
            />
            <StatCard 
              icon={<Users className="w-8 h-8 text-primary" />} 
              value={summary?.totalUsers} 
              label="Cidadãos" 
              loading={isSummaryLoading} 
            />
          </div>
        </div>
      </section>

      {/* Main Content - Two Columns */}
      <section className="w-full py-16 px-4 bg-muted/20">
        <div className="container mx-auto grid md:grid-cols-3 gap-12">
          
          {/* Top Rated Schools */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
              <Star className="text-accent w-6 h-6 fill-accent" />
              Escolas em Destaque
            </h2>
            {isSummaryLoading ? (
              <div className="space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />)}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {summary?.topRatedSchools?.map(school => (
                  <Link key={school.id} href={`/escola/${school.id}`} className="block group">
                    <div className="bg-card border border-card-border rounded-lg p-5 transition-all duration-200 group-hover:shadow-md group-hover:border-primary/30 h-full">
                      <h3 className="font-semibold text-lg text-primary line-clamp-1">{school.name}</h3>
                      <div className="flex items-center text-sm text-muted-foreground mt-2 mb-3">
                        <MapPin className="w-4 h-4 mr-1" /> {school.city}
                      </div>
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-accent fill-accent" />
                          <span className="font-medium text-foreground">{school.averageRating.toFixed(1)}</span>
                          <span className="text-xs text-muted-foreground">({school.reviewCount})</span>
                        </div>
                        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-full">
                          {school.type}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            <div className="pt-4">
              <Link href="/buscar">
                <Button variant="outline" className="w-full sm:w-auto text-primary border-primary hover:bg-primary hover:text-white">
                  Ver todas as escolas
                </Button>
              </Link>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-primary">Atividade Recente</h2>
            <div className="bg-card border border-card-border rounded-lg p-5 shadow-sm">
              {isSummaryLoading ? (
                <div className="space-y-4">
                  {[1,2,3,4].map(i => <div key={i} className="h-16 bg-muted animate-pulse rounded" />)}
                </div>
              ) : (
                <ul className="space-y-4">
                  {summary?.recentActivity?.map((activity, idx) => (
                    <li key={idx} className="flex gap-3 items-start border-b border-border/50 pb-4 last:border-0 last:pb-0">
                      <div className={`mt-1 rounded-full p-1.5 ${activity.type === 'review' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'}`}>
                        {activity.type === 'review' ? <Star className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {activity.type === 'review' ? 'Nova avaliação para' : 'Novo problema reportado em'}
                        </p>
                        <p className="text-sm font-bold text-primary">{activity.schoolName}</p>
                        <p className="text-xs text-muted-foreground mt-1">{new Date(activity.date).toLocaleDateString('pt-BR')}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Flag Section - Below Fold */}
      <section className="w-full py-12 px-4 bg-white flex justify-center opacity-80 hover:opacity-100 transition-opacity">
        <div className="text-center flex flex-col items-center">
          <img 
            src={BRAZIL_FLAG_URL} 
            alt="Bandeira do Brasil" 
            className="w-16 h-auto mb-4"
          />
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            Por um Paraná melhor
          </p>
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, value, label, loading }: { icon: React.ReactNode, value?: number, label: string, loading: boolean }) {
  return (
    <div className="flex flex-col items-center p-4">
      <div className="mb-4 p-3 bg-muted rounded-full">
        {icon}
      </div>
      {loading ? (
        <div className="h-8 w-24 bg-muted animate-pulse rounded mb-2" />
      ) : (
        <div className="text-3xl font-bold text-foreground mb-1">{value?.toLocaleString('pt-BR')}</div>
      )}
      <div className="text-sm font-medium text-muted-foreground text-center uppercase tracking-wide">{label}</div>
    </div>
  );
}
