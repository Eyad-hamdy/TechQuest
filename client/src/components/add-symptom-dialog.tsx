import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SYMPTOM_CATEGORIES, getAllSymptoms } from "@/lib/constants";

const addSymptomSchema = z.object({
  symptomName: z.string().min(1, "Please select a symptom"),
  severity: z.number().min(1).max(10),
  notes: z.string().optional(),
});

type AddSymptomForm = z.infer<typeof addSymptomSchema>;

interface AddSymptomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AddSymptomForm) => Promise<void>;
  isSubmitting?: boolean;
}

export function AddSymptomDialog({ 
  open, 
  onOpenChange, 
  onSubmit,
  isSubmitting 
}: AddSymptomDialogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");

  const form = useForm<AddSymptomForm>({
    resolver: zodResolver(addSymptomSchema),
    defaultValues: {
      symptomName: "",
      severity: 5,
      notes: "",
    },
  });

  const allSymptoms = getAllSymptoms();
  
  const filteredSymptoms = allSymptoms.filter(s => {
    const matchesCategory = !selectedCategory || s.category === selectedCategory;
    const matchesSearch = !searchTerm || 
      s.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSubmit = async (data: AddSymptomForm) => {
    await onSubmit(data);
    form.reset();
    setSelectedCategory("");
    setSearchTerm("");
  };

  const severity = form.watch("severity");

  const getSeverityLabel = (value: number) => {
    if (value <= 2) return "Very Mild";
    if (value <= 4) return "Mild";
    if (value <= 6) return "Moderate";
    if (value <= 8) return "Severe";
    return "Very Severe";
  };

  const getSeverityColor = (value: number) => {
    if (value <= 3) return "text-green-600 dark:text-green-400";
    if (value <= 6) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle style={{ fontFamily: 'var(--font-display)' }}>
            Log New Symptom
          </DialogTitle>
          <DialogDescription>
            Record your current symptoms to track your health over time.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Filter by Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger data-testid="select-category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {Object.entries(SYMPTOM_CATEGORIES).map(([key, cat]) => (
                    <SelectItem key={key} value={key}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Search */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Search Symptoms</label>
              <Input
                placeholder="Type to search symptoms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search-symptoms"
              />
            </div>

            {/* Symptom Selection */}
            <FormField
              control={form.control}
              name="symptomName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Symptom</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-symptom">
                        <SelectValue placeholder="Choose a symptom" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[200px]">
                      {filteredSymptoms.map((symptom) => (
                        <SelectItem key={symptom.name} value={symptom.name}>
                          {symptom.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Severity Slider */}
            <FormField
              control={form.control}
              name="severity"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Severity</FormLabel>
                    <span className={`text-sm font-medium ${getSeverityColor(severity)}`}>
                      {severity}/10 - {getSeverityLabel(severity)}
                    </span>
                  </div>
                  <FormControl>
                    <Slider
                      min={1}
                      max={10}
                      step={1}
                      value={[field.value]}
                      onValueChange={(value) => field.onChange(value[0])}
                      className="py-4"
                      data-testid="slider-severity"
                    />
                  </FormControl>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Mild</span>
                    <span>Severe</span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Notes */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add any additional details about this symptom..."
                      className="resize-none"
                      {...field}
                      data-testid="textarea-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                data-testid="button-submit-symptom"
              >
                {isSubmitting ? "Saving..." : "Log Symptom"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
