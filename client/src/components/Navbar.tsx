import { Link, useLocation } from "wouter";
import { Siren, Shield, LogIn, LayoutDashboard } from "lucide-react";
import { motion } from "framer-motion";

export function Navbar() {
  const [location] = useLocation();

  const isAdmin = location.startsWith("/admin");

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative">
            <motion.div 
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            >
              <Shield className="w-8 h-8 text-primary group-hover:text-primary/80 transition-colors" />
            </motion.div>
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_#ef4444]" />
            <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_#3b82f6] delay-75" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-xl tracking-wider uppercase leading-none neon-text">
              Capital <span className="text-primary">XR</span>
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-mono">
              LSPDFR Mod Index
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          {!isAdmin ? (
            <Link href="/admin" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border/50 hover:bg-card/80 hover:border-primary/50 hover:text-primary transition-all duration-300 group">
                <LogIn className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="font-mono text-sm uppercase">Admin Access</span>
            </Link>
          ) : (
            <Link href="/" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-all duration-300">
                <Siren className="w-4 h-4" />
                <span className="font-mono text-sm uppercase">Return to Public</span>
            </Link>
          )}
        </div>
      </div>
      
      {/* Decorative police line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
    </nav>
  );
}
