'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

/**
 * Handles client-side routing for paths that aren't statically generated.
 * Specifically handles:
 * - /yoga/routines/[uuid] -> /yoga/routines/view?id=[uuid]
 * - /yoga/routines/edit/[uuid] -> /yoga/routines/create?edit=[uuid]
 * for static export compatibility.
 */
export default function RouteHandler() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Handle /yoga/routines/edit/[id] paths - redirect to create page with edit param
    const editMatch = pathname.match(/^\/yoga\/routines\/edit\/([a-f0-9-]{36})\/?$/i);
    if (editMatch) {
      const routineId = editMatch[1];
      router.replace(`/yoga/routines/create?edit=${routineId}`);
      return;
    }

    // Handle /yoga/routines/[id] paths - redirect to view page
    const routineMatch = pathname.match(/^\/yoga\/routines\/([a-f0-9-]{36})\/?$/i);
    if (routineMatch) {
      const routineId = routineMatch[1];
      router.replace(`/yoga/routines/view?id=${routineId}`);
    }
  }, [pathname, router]);

  return null;
}
