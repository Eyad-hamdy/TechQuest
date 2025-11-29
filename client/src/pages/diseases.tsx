import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Search, Stethoscope, AlertTriangle, Activity, Heart } from "lucide-react";
import { DISEASE_CATEGORIES } from "@/lib/constants";
import type { Disease } from "@shared/schema";

interface DiseasesData {
  diseases: Disease[];
}

export default function DiseasesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const { data, isLoading } = useQuery<DiseasesData>({
    queryKey: ["/api/diseases"],
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "chronic":
        return <Heart className="h-5 w-5 text-red-500" />;
      case "respiratory":
        return <Activity className="h-5 w-5 text-blue-500" />;
      case "digestive":
        return <Stethoscope className="h-5 w-5 text-green-500" />;
      case "neurological":
        return <AlertTriangle className="h-5 w-5 text-purple-500" />;
      case "skin":
        return <Activity className="h-5 w-5 text-orange-500" />;
      case "hormonal":
        return <Heart className="h-5 w-5 text-pink-500" />;
      default:
        return <Stethoscope className="h-5 w-5 text-primary" />;
    }
  };

  const getCategoryLabel = (category: string) => {
    return DISEASE_CATEGORIES[category as keyof typeof DISEASE_CATEGORIES]?.name || category;
  };

  const filteredDiseases = (data?.diseases || []).filter((disease) => {
    const matchesSearch = !searchTerm || 
      disease.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      disease.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || disease.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const groupedDiseases = filteredDiseases.reduce((acc, disease) => {
    const category = disease.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(disease);
    return acc;
  }, {} as Record<string, Disease[]>);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 
          className="text-2xl md:text-3xl font-bold"
          style={{ fontFamily: 'var(--font-display)' }}
          data-testid="text-diseases-title"
        >
          Disease Catalog
        </h1>
        <p className="text-muted-foreground">
          Learn about conditions analyzed by our AI system
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search diseases..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-diseases"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[200px]" data-testid="select-disease-category">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Object.keys(DISEASE_CATEGORIES).map((key) => (
                  <SelectItem key={key} value={key}>
                    {getCategoryLabel(key)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="hover-elevate">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>
              {data?.diseases?.length || 0}
            </p>
            <p className="text-sm text-muted-foreground">Total Diseases</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-red-600 dark:text-red-400" style={{ fontFamily: 'var(--font-display)' }}>
              {Object.keys(DISEASE_CATEGORIES).length}
            </p>
            <p className="text-sm text-muted-foreground">Categories</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-green-600 dark:text-green-400" style={{ fontFamily: 'var(--font-display)' }}>
              70+
            </p>
            <p className="text-sm text-muted-foreground">Symptoms Tracked</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400" style={{ fontFamily: 'var(--font-display)' }}>
              AI
            </p>
            <p className="text-sm text-muted-foreground">Powered Analysis</p>
          </CardContent>
        </Card>
      </div>

      {/* Disease List */}
      {Object.keys(groupedDiseases).length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Stethoscope className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">No Diseases Found</h3>
            <p className="text-sm text-muted-foreground">
              {searchTerm || categoryFilter 
                ? "Try adjusting your search or filters"
                : "Disease catalog is being loaded"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedDiseases).map(([category, diseases]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {getCategoryIcon(category)}
                  {getCategoryLabel(category)} Conditions
                </CardTitle>
                <CardDescription>
                  {diseases.length} condition{diseases.length !== 1 ? "s" : ""} in this category
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="multiple" className="w-full">
                  {diseases.map((disease) => (
                    <AccordionItem key={disease.id} value={disease.id}>
                      <AccordionTrigger className="hover:no-underline">
                        <div className="flex items-center gap-3 text-left">
                          <span className="font-medium">{disease.name}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-4 pt-2">
                          {disease.description && (
                            <p className="text-sm text-muted-foreground">
                              {disease.description}
                            </p>
                          )}
                          
                          {disease.associatedSymptoms && disease.associatedSymptoms.length > 0 && (
                            <div>
                              <h5 className="text-sm font-medium mb-2">Associated Symptoms</h5>
                              <div className="flex flex-wrap gap-2">
                                {disease.associatedSymptoms.map((symptom, idx) => (
                                  <Badge key={idx} variant="secondary">
                                    {symptom}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {disease.riskFactors && disease.riskFactors.length > 0 && (
                            <div>
                              <h5 className="text-sm font-medium mb-2">Risk Factors</h5>
                              <div className="flex flex-wrap gap-2">
                                {disease.riskFactors.map((factor, idx) => (
                                  <Badge key={idx} variant="outline" className="capitalize">
                                    {factor.replace(/_/g, " ")}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
