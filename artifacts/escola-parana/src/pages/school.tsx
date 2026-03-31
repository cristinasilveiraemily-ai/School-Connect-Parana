import React, { useState } from "react";
import { useParams } from "wouter";
import { 
  useGetSchool, 
  useGetSchoolStats, 
  useGetSchoolReviews, 
  useGetReports,
  useCreateReview,
  useCreateReport,
  getGetSchoolQueryKey,
  getGetSchoolStatsQueryKey,
  getGetSchoolReviewsQueryKey,
  getGetReportsQueryKey
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

import { MapPin, Star, AlertTriangle, MessageSquare, Info, AlertCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function SchoolDetail() {
  const { id } = useParams();
  const schoolId = parseInt(id || "0", 10);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  const { data: school, isLoading: schoolLoading } = useGetSchool(schoolId, {
    query: { enabled: !!schoolId, queryKey: getGetSchoolQueryKey(schoolId) }
  });

  const { data: stats, isLoading: statsLoading } = useGetSchoolStats(schoolId, {
    query: { enabled: !!schoolId, queryKey: getGetSchoolStatsQueryKey(schoolId) }
  });

  const { data: reviews, isLoading: reviewsLoading } = useGetSchoolReviews(schoolId, {
    query: { enabled: !!schoolId, queryKey: getGetSchoolReviewsQueryKey(schoolId) }
  });

  const { data: reports, isLoading: reportsLoading } = useGetReports({ schoolId }, {
    query: { enabled: !!schoolId, queryKey: getGetReportsQueryKey({ schoolId }) }
  });

  const createReviewMutation = useCreateReview({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSchoolReviewsQueryKey(schoolId) });
        queryClient.invalidateQueries({ queryKey: getGetSchoolStatsQueryKey(schoolId) });
        queryClient.invalidateQueries({ queryKey: getGetSchoolQueryKey(schoolId) });
        toast({ title: "Avaliação publicada", description: "Obrigado por contribuir." });
        setReviewDialogOpen(false);
      }
    }
  });

  const createReportMutation = useCreateReport({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetReportsQueryKey({ schoolId }) });
        queryClient.invalidateQueries({ queryKey: getGetSchoolStatsQueryKey(schoolId) });
        queryClient.invalidateQueries({ queryKey: getGetSchoolQueryKey(schoolId) });
        toast({ title: "Problema reportado", description: "O problema foi registrado para análise." });
        setReportDialogOpen(false);
      }
    }
  });

  const handleReviewSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createReviewMutation.mutate({
      data: {
        schoolId,
        rating: Number(fd.get("rating")),
        comment: fd.get("comment") as string
      }
    });
  };

  const handleReportSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createReportMutation.mutate({
      data: {
        schoolId,
        title: fd.get("title") as string,
        description: fd.get("description") as string,
        category: fd.get("category") as string
      }
    });
  };

  if (schoolLoading) {
    return <div className="container mx-auto p-8 animate-pulse"><div className="h-32 bg-muted rounded-lg w-full mb-8"></div></div>;
  }

  if (!school) {
    return <div className="container mx-auto p-8 text-center"><h1 className="text-2xl font-bold text-destructive">Escola não encontrada</h1></div>;
  }

  return (
    <div className="w-full bg-background flex-1 pb-16">
      {/* Header */}
      <div className="bg-primary/5 py-12 px-4 border-b border-primary/10">
        <div className="container mx-auto max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                  {school.type}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold text-primary mb-4 leading-tight">{school.name}</h1>
              <div className="flex flex-col sm:flex-row gap-4 text-muted-foreground font-medium">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  {school.address}, {school.city}
                </div>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="bg-white border border-border p-4 rounded-xl shadow-sm min-w-[120px] text-center flex flex-col items-center justify-center">
                <div className="flex items-center gap-1.5 mb-1">
                  <Star className="w-6 h-6 text-accent fill-accent" />
                  <span className="text-3xl font-bold text-primary">{school.averageRating.toFixed(1)}</span>
                </div>
                <span className="text-xs font-medium text-muted-foreground uppercase">{school.reviewCount} Avaliações</span>
              </div>
              <div className="bg-white border border-border p-4 rounded-xl shadow-sm min-w-[120px] text-center flex flex-col items-center justify-center">
                <div className="flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-6 h-6 text-destructive" />
                  <span className="text-3xl font-bold text-primary">{school.reportCount}</span>
                </div>
                <span className="text-xs font-medium text-muted-foreground uppercase">Problemas</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-5xl px-4 py-8">
        <Tabs defaultValue="reviews" className="w-full">
          <TabsList className="w-full justify-start border-b border-border rounded-none bg-transparent p-0 mb-8 gap-6">
            <TabsTrigger 
              value="reviews" 
              className="text-base rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-0 pb-3"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Avaliações
            </TabsTrigger>
            <TabsTrigger 
              value="reports"
              className="text-base rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-0 pb-3"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Problemas Reportados
            </TabsTrigger>
            <TabsTrigger 
              value="stats"
              className="text-base rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-0 pb-3"
            >
              <Info className="w-4 h-4 mr-2" />
              Estatísticas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="reviews" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Comunidade</h2>
              {user ? (
                <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-white hover:bg-primary/90 gap-2">
                      <Plus className="w-4 h-4" /> Nova Avaliação
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Avaliar Escola</DialogTitle>
                      <DialogDescription>Compartilhe sua experiência sobre o ambiente escolar.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleReviewSubmit} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Nota</Label>
                        <Select name="rating" defaultValue="5">
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione uma nota" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5">5 - Excelente</SelectItem>
                            <SelectItem value="4">4 - Muito Bom</SelectItem>
                            <SelectItem value="3">3 - Regular</SelectItem>
                            <SelectItem value="2">2 - Ruim</SelectItem>
                            <SelectItem value="1">1 - Péssimo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Comentário</Label>
                        <Textarea name="comment" placeholder="Conte mais sobre a infraestrutura, ensino, etc..." required className="min-h-[100px]" />
                      </div>
                      <Button type="submit" className="w-full bg-primary" disabled={createReviewMutation.isPending}>
                        {createReviewMutation.isPending ? "Publicando..." : "Publicar Avaliação"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              ) : (
                <Button variant="outline" disabled className="gap-2">
                  Faça login para avaliar
                </Button>
              )}
            </div>

            {reviewsLoading ? (
              <div className="space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-24 bg-muted animate-pulse rounded-lg border border-border" />)}
              </div>
            ) : reviews && reviews.length > 0 ? (
              <div className="grid gap-4">
                {reviews.map(review => (
                  <div key={review.id} className="bg-card p-5 rounded-lg border border-border shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-bold text-foreground">{review.userName}</div>
                        <div className="text-xs text-muted-foreground capitalize">{review.userRole}</div>
                      </div>
                      <div className="flex items-center gap-1 bg-primary/5 px-2 py-1 rounded">
                        <Star className="w-4 h-4 text-accent fill-accent" />
                        <span className="font-bold text-primary text-sm">{review.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm whitespace-pre-wrap">{review.comment}</p>
                    <div className="mt-4 text-xs text-muted-foreground/60">
                      {new Date(review.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-muted/20 border border-dashed rounded-lg">
                <p className="text-muted-foreground">Nenhuma avaliação ainda. Seja o primeiro!</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Problemas Reportados</h2>
              {user ? (
                <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="destructive" className="gap-2">
                      <AlertCircle className="w-4 h-4" /> Reportar Problema
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle className="text-destructive">Reportar Problema</DialogTitle>
                      <DialogDescription>
                        Informe um problema na infraestrutura, segurança ou outro aspecto da escola.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleReportSubmit} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Título do Problema</Label>
                        <Input name="title" placeholder="Ex: Teto com infiltração na sala 5" required />
                      </div>
                      <div className="space-y-2">
                        <Label>Categoria</Label>
                        <Select name="category" defaultValue="Infraestrutura">
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Infraestrutura">Infraestrutura</SelectItem>
                            <SelectItem value="Segurança">Segurança</SelectItem>
                            <SelectItem value="Limpeza">Limpeza</SelectItem>
                            <SelectItem value="Alimentação">Alimentação</SelectItem>
                            <SelectItem value="Outros">Outros</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Descrição Detalhada</Label>
                        <Textarea name="description" placeholder="Descreva o que está acontecendo..." required className="min-h-[100px]" />
                      </div>
                      <Button type="submit" variant="destructive" className="w-full" disabled={createReportMutation.isPending}>
                        {createReportMutation.isPending ? "Registrando..." : "Registrar Problema"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              ) : (
                <Button variant="outline" disabled className="gap-2">
                  Faça login para reportar
                </Button>
              )}
            </div>

            {reportsLoading ? (
              <div className="space-y-4">
                {[1,2].map(i => <div key={i} className="h-32 bg-muted animate-pulse rounded-lg border border-border" />)}
              </div>
            ) : reports && reports.length > 0 ? (
              <div className="grid gap-4">
                {reports.map(report => (
                  <div key={report.id} className="bg-card p-5 rounded-lg border border-border shadow-sm border-l-4 border-l-destructive">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg text-foreground">{report.title}</h3>
                      <span className={`text-xs px-2 py-1 rounded font-medium ${
                        report.status === 'resolvido' ? 'bg-accent/10 text-accent' : 
                        report.status === 'em_analise' ? 'bg-primary/10 text-primary' : 
                        'bg-destructive/10 text-destructive'
                      }`}>
                        {report.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mb-3 font-medium bg-muted inline-block px-2 py-0.5 rounded">
                      {report.category}
                    </div>
                    <p className="text-muted-foreground text-sm mb-4">{report.description}</p>
                    <div className="text-xs text-muted-foreground/60 flex justify-between">
                      <span>Reportado por {report.userName}</span>
                      <span>{new Date(report.createdAt).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-muted/20 border border-dashed rounded-lg">
                <p className="text-muted-foreground">Nenhum problema reportado. Ótima notícia!</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="stats">
            {statsLoading ? (
              <div className="h-64 bg-muted animate-pulse rounded-lg" />
            ) : stats ? (
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
                  <h3 className="text-lg font-bold text-primary mb-6">Distribuição de Notas</h3>
                  <div className="space-y-3">
                    {[5, 4, 3, 2, 1].map(rating => {
                      const count = stats.ratingDistribution[rating.toString()] || 0;
                      const percentage = stats.reviewCount > 0 ? (count / stats.reviewCount) * 100 : 0;
                      return (
                        <div key={rating} className="flex items-center gap-3">
                          <div className="flex items-center w-12 text-sm font-medium text-foreground">
                            {rating} <Star className="w-3 h-3 ml-1 text-accent fill-accent" />
                          </div>
                          <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <div className="w-8 text-right text-xs text-muted-foreground">{count}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
                  <h3 className="text-lg font-bold text-primary mb-4">Problemas Frequentes</h3>
                  {stats.commonIssues && stats.commonIssues.length > 0 ? (
                    <ul className="space-y-3">
                      {stats.commonIssues.map((issue, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-destructive/70" />
                          <span className="text-sm text-foreground">{issue}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">Sem dados suficientes sobre problemas frequentes.</p>
                  )}
                </div>
              </div>
            ) : null}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
