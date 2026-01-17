import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useMods } from "@/hooks/use-mods";
import { Navbar } from "@/components/Navbar";
import { ModDialog } from "@/components/ModDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Plus, Pencil, Trash2, LogOut } from "lucide-react";
import { type Mod } from "@shared/schema";

export default function Admin() {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { toast } = useToast();
  const { data: mods, isLoading } = useMods();
  const [editingMod, setEditingMod] = useState<Mod | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const loginMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/login", { password });
    },
    onSuccess: () => {
      setIsAuthenticated(true);
      toast({ title: "Welcome back", description: "Successfully logged in as admin." });
    },
    onError: () => {
      toast({ title: "Access Denied", description: "Invalid password.", variant: "destructive" });
    }
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      setIsAuthenticated(false);
      setPassword("");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/mods/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mods"] });
      toast({ title: "Mod deleted" });
    }
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="text-center font-display uppercase tracking-widest text-primary">Admin Access</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="password"
                placeholder="Enter admin password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-background/50"
              />
              <Button 
                className="w-full font-bold uppercase" 
                onClick={() => loginMutation.mutate()}
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Login"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-display font-bold uppercase">Mod Management</h1>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => logoutMutation.mutate()}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
            <Button onClick={() => { setEditingMod(null); setIsDialogOpen(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Add Mod
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid gap-4">
            {mods?.map((mod) => (
              <Card key={mod.id} className="bg-card/50 backdrop-blur border-border/50">
                <CardContent className="flex items-center justify-between p-6">
                  <div>
                    <h3 className="font-bold text-lg">{mod.name}</h3>
                    <p className="text-sm text-muted-foreground">{mod.category}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => { setEditingMod(mod); setIsDialogOpen(true); }}>
                      <Pencil className="w-4 h-4 text-primary" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => {
                      if (confirm("Are you sure?")) deleteMutation.mutate(mod.id);
                    }}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <ModDialog 
          open={isDialogOpen} 
          onOpenChange={setIsDialogOpen}
          mod={editingMod}
        />
      </main>
    </div>
  );
}
