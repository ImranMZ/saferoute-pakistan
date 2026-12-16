"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase";

function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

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

export function useSearchNeighborhoods(city: string, query: string) {
  const q = useDebounce(query, 300);
  return useQuery({
    queryKey: ["search", city, q],
    queryFn: async () => {
      if (!q || q.length < 2) return [];
      const sb = createClient();
      const { data, error } = await sb
        .from("neighborhoods")
        .select("*")
        .eq("city", city)
        .ilike("neighbourhood_name", `%${q}%`)
        .limit(8);
      if (error) throw error;
      return data || [];
    },
    enabled: Boolean(city) && q.length >= 2,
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

export function useSchoolsByCity(city: string) {
  return useQuery({
    queryKey: ["schools-by-city", city],
    queryFn: async () => {
      if (!city) return [];
      const sb = createClient();
      const { data, error } = await sb
        .from("schools")
        .select("*")
        .eq("city", city)
        .limit(100);
      if (error) throw error;
      return data || [];
    },
    enabled: Boolean(city),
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
