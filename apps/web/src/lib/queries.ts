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
