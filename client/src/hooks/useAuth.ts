// from javascript_log_in_with_replit blueprint
import { useQuery } from "@tanstack/react-query";

interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  avatar?: string
}

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
    error
  };
}