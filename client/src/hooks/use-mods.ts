import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type errorSchemas } from "@shared/routes";
import { type InsertMod, type Mod } from "@shared/schema";
import { z } from "zod";

// ============================================
// MODS HOOKS
// ============================================

export function useMods() {
  return useQuery({
    queryKey: [api.mods.list.path],
    queryFn: async () => {
      const res = await fetch(api.mods.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch mods");
      return api.mods.list.responses[200].parse(await res.json());
    },
  });
}

export function useMod(id: number) {
  return useQuery({
    queryKey: [api.mods.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.mods.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch mod");
      return api.mods.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateMod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertMod) => {
      const validated = api.mods.create.input.parse(data);
      const res = await fetch(api.mods.create.path, {
        method: api.mods.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.mods.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to create mod");
      }
      return api.mods.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.mods.list.path] }),
  });
}

export function useUpdateMod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertMod>) => {
      const validated = api.mods.update.input.parse(updates);
      const url = buildUrl(api.mods.update.path, { id });
      const res = await fetch(url, {
        method: api.mods.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.mods.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        if (res.status === 404) throw new Error("Mod not found");
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to update mod");
      }
      return api.mods.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.mods.list.path] }),
  });
}

export function useDeleteMod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.mods.delete.path, { id });
      const res = await fetch(url, { method: api.mods.delete.method, credentials: "include" });
      if (res.status === 404) throw new Error("Mod not found");
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to delete mod");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.mods.list.path] }),
  });
}

// ============================================
// AUTH HOOKS
// ============================================

export function useLogin() {
  return useMutation({
    mutationFn: async (password: string) => {
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid password");
        throw new Error("Login failed");
      }
      return api.auth.login.responses[200].parse(await res.json());
    },
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.auth.logout.path, {
        method: api.auth.logout.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Logout failed");
      return api.auth.logout.responses[200].parse(await res.json());
    },
  });
}
