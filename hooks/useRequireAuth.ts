import { useRouter, usePathname } from "next/navigation";
import { useSessionQuery } from "@/services/queries/useSessionQuery";

/**
 * A hook that returns a wrapper function for event handlers.
 * If the user is logged in, it executes the provided callback.
 * If the user is not logged in, it redirects to the login page
 * with the current path + query string as the redirect destination.
 */
export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isLoading } = useSessionQuery();

  const requireAuth = <Args extends unknown[], R>(
    callback: (...args: Args) => R,
  ) => {
    return (...args: Args): R | undefined => {
      if (isLoading) return undefined; // Prevent action while checking auth status
      if (!session?.authenticated) {
        const currentUrl =
          typeof window !== "undefined"
            ? `${window.location.pathname}${window.location.search}`
            : pathname;
        router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
        return undefined;
      }
      return callback(...args);
    };
  };

  return requireAuth;
}
