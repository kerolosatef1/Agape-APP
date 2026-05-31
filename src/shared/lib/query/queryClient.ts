import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
      staleTime: 60 * 1000, // 1 minute
      gcTime: 5 * 60 * 1000, // 5 minutes
    },
    mutations: {
      retry: false,
    },
  },
});

// Query keys — centralized to avoid typos
export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
    organizations: ["auth", "organizations"] as const,
  },
  members: {
    all: ["members"] as const,
    byId: (id: string) => ["members", id] as const,
    search: (query: string) => ["members", "search", query] as const,
  },
  verse: {
    daily: ["verse", "daily"] as const,
  },
} as const;
