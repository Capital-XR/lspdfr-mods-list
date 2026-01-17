import { useState, useMemo } from "react";
import { useMods } from "@/hooks/use-mods";
import { Navbar } from "@/components/Navbar";
import { ModCard } from "@/components/ModCard";
import { Input } from "@/components/ui/input";
import { categories } from "@shared/schema";
import { Search, Loader2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { data: mods, isLoading, isError } = useMods();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // Filter mods based on search and selected category
  const filteredMods = useMemo(() => {
    if (!mods) return [];
    
    return mods.filter(mod => {
      const matchesSearch = 
        mod.name.toLowerCase().includes(search.toLowerCase()) || 
        mod.description?.toLowerCase().includes(search.toLowerCase()) ||
        mod.tags?.some(tag => tag.toLowerCase().includes(search.toLowerCase()));
      
      const matchesCategory = activeCategory ? mod.category === activeCategory : true;
      
      return matchesSearch && matchesCategory;
    });
  }, [mods, search, activeCategory]);

  // Group filtered mods by category for display
  const groupedMods = useMemo(() => {
    const groups: Record<string, typeof filteredMods> = {};
    
    categories.forEach(cat => {
      const categoryMods = filteredMods.filter(mod => mod.category === cat);
      if (categoryMods.length > 0) {
        groups[cat] = categoryMods;
      }
    });
    
    return groups;
  }, [filteredMods]);

  if (isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <h2 className="text-xl font-bold">Failed to load mods</h2>
        <p className="text-muted-foreground">Please try refreshing the page.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/10 via-background to-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 md:py-12">
        {/* Hero Section */}
        <section className="mb-12 text-center space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50"
          >
            Capital XR's <span className="text-primary neon-text">Mod List</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground max-w-2xl mx-auto text-lg font-medium"
          >
            Curated collection of essential plugins, callouts, and utilities for the ultimate police roleplay experience.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-4"
          >
            <a 
              href="https://discord.gg/jBKpBAzmaX" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5865F2]/10 border border-[#5865F2]/20 text-[#5865F2] hover:bg-[#5865F2]/20 transition-all font-mono text-xs uppercase tracking-wider"
            >
              Discord
            </a>
            <a 
              href="https://www.youtube.com/@Capital_XR" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF0000]/10 border border-[#FF0000]/20 text-[#FF0000] hover:bg-[#FF0000]/20 transition-all font-mono text-xs uppercase tracking-wider"
            >
              YouTube
            </a>
          </motion.div>
        </section>

        {/* Search & Filter */}
        <div className="sticky top-20 z-40 bg-background/95 backdrop-blur py-4 mb-8 border-b border-border/50">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Bar */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search mods, tags..."
                className="pl-10 bg-card/50 border-border/50 focus:border-primary/50 focus:ring-primary/20 h-12 text-base rounded-xl"
              />
            </div>

            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
              <button
                onClick={() => setActiveCategory(null)}
                className={`
                  px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-all
                  ${activeCategory === null 
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' 
                    : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/50'}
                `}
              >
                All
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                  className={`
                    px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-all
                    ${activeCategory === cat 
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' 
                      : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/50'}
                  `}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-16">
            {Object.keys(groupedMods).length === 0 ? (
              <div className="text-center py-20 bg-card/30 rounded-2xl border border-dashed border-border">
                <p className="text-muted-foreground text-lg">No mods found matching your criteria.</p>
              </div>
            ) : (
              categories.map((category) => {
                const categoryMods = groupedMods[category];
                if (!categoryMods) return null;

                return (
                  <section key={category} id={category.toLowerCase().replace(/\s/g, '-')}>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="h-8 w-1 bg-primary rounded-full shadow-[0_0_10px_var(--primary)]" />
                      <h2 className="text-2xl md:text-3xl font-display font-bold uppercase tracking-wide">
                        {category}
                      </h2>
                      <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent" />
                      <span className="text-sm font-mono text-muted-foreground bg-card px-3 py-1 rounded-md border border-border/50">
                        {categoryMods.length} ITEMS
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      <AnimatePresence>
                        {categoryMods.map((mod) => (
                          <ModCard key={mod.id} mod={mod} />
                        ))}
                      </AnimatePresence>
                    </div>
                  </section>
                );
              })
            )}
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="border-t border-border/40 mt-20 py-12 bg-card/30">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest">
            Made for the LSPDFR Community
          </p>
        </div>
      </footer>
    </div>
  );
}
