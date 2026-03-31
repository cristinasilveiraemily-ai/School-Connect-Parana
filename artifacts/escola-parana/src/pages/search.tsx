import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SearchIcon, MapPin, Star, AlertTriangle } from "lucide-react";
import { useGetSchools, type School } from "@workspace/api-client-react";

export default function Search() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialQuery = searchParams.get("q") || "";
  
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(initialQuery);
  const [cityFilter, setCityFilter] = useState<string>("all");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: schools, isLoading } = useGetSchools({
    search: debouncedSearch || undefined,
    city: cityFilter !== "all" ? cityFilter : undefined
  });

  // Extract unique cities from all loaded schools for the filter (in a real app, this might come from a separate API)
  const uniqueCities = Array.from(new Set(schools?.map(s => s.city) || [])).sort();

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl flex flex-col flex-1">
      <div className="mb-8 space-y-6">
        <h1 className="text-3xl font-bold text-primary">Buscar Escolas</h1>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Digite o nome da escola..."
              className="pl-10 h-12 text-lg border-primary/20 focus-visible:ring-primary"
            />
          </div>
          <div className="w-full sm:w-64">
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger className="h-12 border-primary/20">
                <SelectValue placeholder="Todas as cidades" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as cidades</SelectItem>
                {uniqueCities.map(city => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
                {/* Fallbacks in case uniqueCities is empty but we want some defaults for UI */}
                {uniqueCities.length === 0 && (
                  <>
                    <SelectItem value="Curitiba">Curitiba</SelectItem>
                    <SelectItem value="Londrina">Londrina</SelectItem>
                    <SelectItem value="Maringá">Maringá</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex-1">
        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-lg border border-border" />
            ))}
          </div>
        ) : schools && schools.length > 0 ? (
          <div className="grid gap-4">
            <div className="text-sm font-medium text-muted-foreground mb-2">
              Encontradas {schools.length} escolas
            </div>
            {schools.map((school: School) => (
              <Link key={school.id} href={`/escola/${school.id}`} className="block group">
                <div className="bg-card border border-border p-6 rounded-lg hover:border-primary/40 hover:shadow-md transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <h2 className="text-xl font-bold text-primary group-hover:text-primary/80 transition-colors">
                        {school.name}
                      </h2>
                      <div className="flex items-center text-muted-foreground">
                        <MapPin className="w-4 h-4 mr-1.5" />
                        {school.city} • <span className="ml-1 text-sm bg-muted px-2 py-0.5 rounded text-foreground">{school.type}</span>
                      </div>
                    </div>
                    
                    <div className="flex sm:flex-col items-center sm:items-end gap-4 sm:gap-2">
                      <div className="flex items-center gap-1.5 bg-primary/5 px-3 py-1.5 rounded-full">
                        <Star className="w-4 h-4 text-accent fill-accent" />
                        <span className="font-bold text-primary">{school.averageRating.toFixed(1)}</span>
                        <span className="text-xs text-primary/70">({school.reviewCount})</span>
                      </div>
                      {school.reportCount > 0 && (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-destructive bg-destructive/10 px-2 py-1 rounded">
                          <AlertTriangle className="w-3 h-3" />
                          {school.reportCount} problemas
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/30 rounded-lg border border-border/50">
            <SchoolIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-foreground mb-2">Nenhuma escola encontrada</h3>
            <p className="text-muted-foreground">Tente buscar por outro nome ou mudar a cidade.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Just importing SchoolIcon here since I used it above
import { School as SchoolIcon } from "lucide-react";
