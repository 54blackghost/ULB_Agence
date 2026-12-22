import { useEffect, useState } from "react";
import type { MediaSource } from "./media";
import { supabase } from "./supabase";

export interface ProjectMedia extends MediaSource {
  id: string;
  caption: string;
  position: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  client_name: string;
  project_url: string | null;
  featured: boolean;
  published: boolean;
  position: number;
  project_media: ProjectMedia[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  owner: "ulb" | "client";
  client_name: string;
  price: string;
  product_url: string | null;
  cover_url: string | null;
  featured: boolean;
  published: boolean;
  position: number;
}

export async function fetchProjects(): Promise<Project[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("projects")
    .select("*, project_media(*)")
    .order("position")
    .order("created_at", { ascending: false })
    .order("position", { referencedTable: "project_media" });
  if (error) throw error;
  return data;
}

export async function fetchProducts(): Promise<Product[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("position")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

type Status = "loading" | "ready" | "error";

/** `load` must be a stable function (declared at module level). */
export function useContent<T extends { published: boolean }>(load: () => Promise<T[]>) {
  const [state, setState] = useState<{ status: Status; items: T[] }>({ status: "loading", items: [] });
  useEffect(() => {
    let active = true;
    load().then(
      // A signed-in admin also receives drafts; public pages never show them.
      (items) => active && setState({ status: "ready", items: items.filter((i) => i.published) }),
      (error) => {
        console.error(error);
        if (active) setState({ status: "error", items: [] });
      },
    );
    return () => {
      active = false;
    };
  }, [load]);
  return state;
}
