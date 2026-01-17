import { useState } from "react";
import { useLocation } from "wouter";
import { useMods, useDeleteMod, useLogout } from "@/hooks/use-mods";
import { Navbar } from "@/components/Navbar";
import { ModDialog } from "@/components/ModDialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Pencil, 
  Trash2, 
  LogOut, 
  Loader2,
  AlertTriangle
} from "lucide-react";
import { type Mod } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: mods, isLoading, isError } = useMods();
  const deleteMod = useDeleteMod();
  const logout = useLogout();
  
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMod, setEditingMod] = useState<Mod | undefined>(undefined);
  const [modToDelete, setModToDelete] = useState<Mod | null>(null);

  const filteredMods = mods?.filter(mod => 
    mod.name.toLowerCase().includes(search.toLowerCase()) || 
    mod.category.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const handleEdit = (mod: Mod) => {
    setEditingMod(mod);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingMod(undefined);
    setIsDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!modToDelete) return;
    
    try {
      await deleteMod.mutateAsync(modToDelete.id);
      toast({ title: "Mod Deleted", description: `${modToDelete.name} has been removed.` });
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "Error", 
        description: "Failed to delete mod." 
      });
    } finally {
      setModToDelete(null);
    }
  };

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      setLocation("/admin");
    } catch (error) {
      console.error(error);
    }
  };

  if (isError) {
    // Basic protection - if unauthorized, redirect
    setLocation("/admin");
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold uppercase tracking-wide">
              Command <span className="text-primary">Center</span>
            </h1>
            <p className="text-muted-foreground mt-1">Manage database entries and configurations.</p>
          </div>

          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="border-destructive/50 text-destructive hover:bg-destructive/10 uppercase font-bold tracking-wider text-xs"
            >
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
            <Button 
              onClick={handleCreate}
              className="bg-primary hover:bg-primary/90 text-primary-foreground uppercase font-bold tracking-wider text-xs shadow-lg shadow-primary/20"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Mod
            </Button>
          </div>
        </div>

        <div className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-xl">
          {/* Toolbar */}
          <div className="p-4 border-b border-border/50 bg-card/50">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search database..."
                className="pl-9 bg-background/50 border-input"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead className="w-[300px] uppercase text-xs font-bold tracking-wider text-muted-foreground">Name</TableHead>
                    <TableHead className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Category</TableHead>
                    <TableHead className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Status</TableHead>
                    <TableHead className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Tags</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMods.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                        No entries found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredMods.map((mod) => (
                      <TableRow key={mod.id} className="group hover:bg-muted/30 transition-colors">
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span className="font-display font-bold text-base">{mod.name}</span>
                            {mod.url && (
                              <a href={mod.url} target="_blank" className="text-xs text-muted-foreground hover:text-primary truncate max-w-[200px]">
                                {mod.url}
                              </a>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-background/50 font-normal">
                            {mod.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {mod.isOfficial && (
                            <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-primary/20">
                              Official
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {mod.tags?.slice(0, 3).map(tag => (
                              <span key={tag} className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">
                                {tag}
                              </span>
                            ))}
                            {mod.tags && mod.tags.length > 3 && (
                              <span className="text-[10px] text-muted-foreground">+{mod.tags.length - 3}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="sr-only">Open menu</span>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(mod)}>
                                <Pencil className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => setModToDelete(mod)}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </main>

      <ModDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        mod={editingMod} 
      />

      <AlertDialog open={!!modToDelete} onOpenChange={(open) => !open && setModToDelete(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Confirm Deletion
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <span className="font-bold text-foreground">{modToDelete?.name}</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMod.isPending ? "Deleting..." : "Delete Mod"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
