import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertModSchema, categories, type InsertMod, type Mod } from "@shared/schema";
import { useCreateMod, useUpdateMod } from "@/hooks/use-mods";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, Edit } from "lucide-react";
import { z } from "zod";

// Extend schema for form handling (tags as string)
const formSchema = insertModSchema.extend({
  tagsString: z.string().optional(),
}).omit({ tags: true });

type FormValues = z.infer<typeof formSchema>;

interface ModDialogProps {
  mod?: Mod;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ModDialog({ mod, open, onOpenChange }: ModDialogProps) {
  const isEditing = !!mod;
  const createMod = useCreateMod();
  const updateMod = useUpdateMod();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      category: categories[0],
      description: "",
      url: "",
      isOfficial: false,
      tagsString: "",
    },
  });

  useEffect(() => {
    if (mod) {
      form.reset({
        name: mod.name,
        category: mod.category as any,
        description: mod.description || "",
        url: mod.url || "",
        isOfficial: mod.isOfficial || false,
        tagsString: mod.tags?.join(", ") || "",
      });
    } else {
      form.reset({
        name: "",
        category: categories[0],
        description: "",
        url: "",
        isOfficial: false,
        tagsString: "",
      });
    }
  }, [mod, form, open]);

  const onSubmit = async (data: FormValues) => {
    // Process tags string back to array
    const tags = data.tagsString
      ? data.tagsString.split(",").map((t) => t.trim()).filter((t) => t.length > 0)
      : [];

    const payload: InsertMod = {
      name: data.name,
      category: data.category,
      description: data.description,
      url: data.url,
      isOfficial: data.isOfficial,
      tags,
    };

    try {
      if (isEditing) {
        await updateMod.mutateAsync({ id: mod.id, ...payload });
      } else {
        await createMod.mutateAsync(payload);
      }
      onOpenChange(false);
    } catch (error) {
      console.error(error);
    }
  };

  const isPending = createMod.isPending || updateMod.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl bg-card border-border/50">
        <DialogHeader>
          <DialogTitle className="font-display tracking-wide uppercase text-xl">
            {isEditing ? "Edit Mod" : "Add New Mod"}
          </DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Mod Name" className="bg-background/50 border-input font-mono" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background/50 border-input font-mono">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isOfficial"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-input p-4 bg-background/50 mt-auto">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">
                        Official Mod?
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Brief description of what this mod does..." 
                      className="bg-background/50 border-input font-medium min-h-[100px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Link (Optional)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://..." className="bg-background/50 border-input font-mono" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="tagsString"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Tags</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Separate with commas (e.g. Police, ELS, Weapon)" className="bg-background/50 border-input font-mono" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90 min-w-[120px]"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  isEditing ? "Update Mod" : "Create Mod"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
