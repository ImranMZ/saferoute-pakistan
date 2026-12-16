"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase";

export function useNeighborhoods(city: string) {
  return useQuery({
    queryKey: ["neighborhoods", city],
    queryFn: async () => {
      const sb = createClient();
      const { data, error } = await sb
        .from("neighborhoods")
        .select("*")
        .eq("city", city);
      if (error) throw error;
      return data || [];
    },
    enabled: Boolean(city),
    staleTime: 1000 * 60 * 5,
  });
}

export function useSchools(neighborhoodId: string | null) {
  return useQuery({
    queryKey: ["schools", neighborhoodId],
    queryFn: async () => {
      if (!neighborhoodId) return [];
      const sb = createClient();
      const { data, error } = await sb
        .from("schools")
        .select("*")
        .eq("nearest_neighborhood_id", neighborhoodId);
      if (error) throw error;
      return data || [];
    },
    enabled: Boolean(neighborhoodId),
    staleTime: 1000 * 60 * 5,
  });
}

export function useIncidents(neighborhoodId: string | null) {
  return useQuery({
    queryKey: ["incidents", neighborhoodId],
    queryFn: async () => {
      if (!neighborhoodId) return [];
      const sb = createClient();
      const { data, error } = await sb
        .from("incidents")
        .select("*")
        .eq("neighborhood_id", neighborhoodId)
        .order("occurred_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: Boolean(neighborhoodId),
    staleTime: 1000 * 60 * 5,
  });
}
