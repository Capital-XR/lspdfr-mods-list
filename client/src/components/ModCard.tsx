import { type Mod } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Tag } from "lucide-react";
import { motion } from "framer-motion";

interface ModCardProps {
  mod: Mod;
}

export function ModCard({ mod }: ModCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="glass-card rounded-xl p-6 relative overflow-hidden group h-full flex flex-col"
    >
      {/* Accent corner */}
      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-primary/20 to-transparent -mr-8 -mt-8 rounded-full blur-xl group-hover:from-primary/40 transition-colors duration-500" />
      
      {/* Content */}
      <div className="relative z-10 flex-1">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="font-display font-bold text-lg leading-snug tracking-wide group-hover:text-primary transition-colors">
            {mod.name}
          </h3>
          {mod.isOfficial && (
            <Badge variant="outline" className="border-primary/50 text-primary shrink-0 bg-primary/5">
              OFFICIAL
            </Badge>
          )}
        </div>

        <p className="text-muted-foreground text-sm leading-relaxed mb-6 font-medium">
          {mod.description || "No description provided."}
        </p>
      </div>

      <div className="space-y-4 mt-auto relative z-10">
        {/* Tags */}
        {mod.tags && mod.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {mod.tags.map((tag) => (
              <span 
                key={tag} 
                className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded bg-secondary/50 text-secondary-foreground border border-secondary/20 font-mono uppercase"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Action Button - Updated to Solid Blue */}
        {mod.url && (
          <a
            href={mod.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wider text-sm transition-all duration-300 group/btn shadow-lg shadow-primary/20"
          >
            <span>Download</span>
            <ExternalLink className="w-4 h-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
          </a>
        )}
      </div>
    </motion.div>
  );
}
