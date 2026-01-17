import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

const SessionStore = MemoryStore(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Setup session for admin auth
  app.use(session({
    secret: process.env.SESSION_SECRET || 'gta-mods-secret',
    resave: false,
    saveUninitialized: false,
    store: new SessionStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    }),
    cookie: { secure: app.get('env') === 'production' }
  }));

  const requireAuth = (req: any, res: any, next: any) => {
    if (req.session.isAdmin) {
      next();
    } else {
      res.status(401).json({ message: "Unauthorized" });
    }
  };

  // Auth Routes
  app.post(api.auth.login.path, (req, res) => {
    const { password } = req.body;
    if (password === "Nas030311") {
      req.session.isAdmin = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ message: "Invalid password" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.isAdmin = false;
    res.json({ success: true });
  });

  // Mods Routes
  app.get(api.mods.list.path, async (req, res) => {
    const mods = await storage.getMods();
    res.json(mods);
  });

  app.get(api.mods.get.path, async (req, res) => {
    const mod = await storage.getMod(Number(req.params.id));
    if (!mod) {
      return res.status(404).json({ message: 'Mod not found' });
    }
    res.json(mod);
  });

  // Protected Routes
  app.post(api.mods.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.mods.create.input.parse(req.body);
      const mod = await storage.createMod(input);
      res.status(201).json(mod);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.mods.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.mods.update.input.parse(req.body);
      const mod = await storage.updateMod(Number(req.params.id), input);
      res.json(mod);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(404).json({ message: "Mod not found" });
    }
  });

  app.delete(api.mods.delete.path, requireAuth, async (req, res) => {
    try {
      await storage.deleteMod(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(404).json({ message: "Mod not found" });
    }
  });

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingMods = await storage.getMods();
  if (existingMods.length > 0) return;

  const seeds = [
    // Callouts
    { name: "686 Callouts", category: "Callouts" },
    { name: "Pinx Callouts", category: "Callouts" },
    { name: "DeryllCallouts", category: "Callouts" },
    { name: "Insane Callouts", category: "Callouts" },
    { name: "Kuchera Callouts", category: "Callouts" },
    { name: "TACSIMS Active Shooter Callouts", category: "Callouts" },
    { name: "Super Callouts", category: "Callouts" },

    // Backup And Support
    { name: "Automatic Roadblocks", category: "Backup And Support" },
    { name: "Heli Assistance", category: "Backup And Support" },
    { name: "Ultimate Backup", category: "Backup And Support" },

    // Gameplay / Utility Plugins
    { name: "Policing Redifined", category: "Gameplay / Utility Plugins" },
    { name: "LSPDFR Enhanced", category: "Gameplay / Utility Plugins" },
    { name: "Callout Interface", category: "Gameplay / Utility Plugins" },
    { name: "Callout Manager", category: "Gameplay / Utility Plugins" },
    { name: "Armoury", category: "Gameplay / Utility Plugins" },
    { name: "CompuLite", category: "Gameplay / Utility Plugins" },
    { name: "Custom Pullover", category: "Gameplay / Utility Plugins" },
    { name: "Grammar Police", category: "Gameplay / Utility Plugins" },
    { name: "Radio Realism FR", category: "Gameplay / Utility Plugins" },
    { name: "Reports Plus", category: "Gameplay / Utility Plugins" },
    { name: "Restrain The Deceased", category: "Gameplay / Utility Plugins" },
    { name: "Riskier Traffic Stops", category: "Gameplay / Utility Plugins" },
    { name: "Speed Radar Lite", category: "Gameplay / Utility Plugins" },
    { name: "Stop The Ped", category: "Gameplay / Utility Plugins" },
    { name: "AxonSignal (Axon Camera LOOK ONLY)", category: "Gameplay / Utility Plugins" },
    { name: "Stow That Weapon (Back Weapon)", category: "Gameplay / Utility Plugins" },
    { name: "Clear The Way V", category: "Gameplay / Utility Plugins" },
    { name: "Cop Holster", category: "Gameplay / Utility Plugins" },
    { name: "EUP Menu", category: "Gameplay / Utility Plugins" },
    { name: "Open All Interiors (Required For TACSIMS Shootouts)", category: "Gameplay / Utility Plugins" },

    // Frameworks / Requirements
    { name: "XScanner", category: "Frameworks / Requirements" },
    { name: "Common Data Framework", category: "Frameworks / Requirements" },
    { name: "Localization", category: "Frameworks / Requirements" },
    { name: "Spotlight (Required for Heli Assistance)", category: "Frameworks / Requirements" },
    { name: "LSPD First Response (LSPDFR Deafult Plugin)", category: "Frameworks / Requirements" },
    { name: "Advanced Hook V", category: "Frameworks / Requirements" },
    { name: "Heap Adjustor", category: "Frameworks / Requirements" },
    { name: "Rage Native UI", category: "Frameworks / Requirements" },

    // Visuals / Looks
    { name: "CoreFX", category: "Visuals / Looks" },
    { name: "ELS - Emergency Lighting System", category: "Visuals / Looks" },
    { name: "Blood Of The Fallen", category: "Visuals / Looks" },
    { name: "Euphoria Ragdoll Overhaul - E.R.O", category: "Visuals / Looks" },

    // Vehicles
    { name: "[ELS] [DLC] [Reflective] LSPD (Houston Police Dept) Pack", category: "Vehicles" },

    // Weapons / Equipment
    { name: "Fluffy Mods Glock 17", category: "Weapons / Equipment" },

    // Audio
    { name: "Kifflom Replacement - ID Requests", category: "Audio" },
    { name: "Realistic Weapon Play", category: "Audio" },
  ];

  for (const mod of seeds) {
    await storage.createMod({
      name: mod.name,
      category: mod.category,
      isOfficial: true,
      tags: [],
      description: `Standard ${mod.category} mod for LSPDFR.`,
    });
  }
}
