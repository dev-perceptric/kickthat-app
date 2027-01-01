import { useMemo } from 'react';

import { wearing, type WearId } from '@/data/wardrobe';
import { useApp } from '@/store/app';

/** What the pet has on. Uses the saved list, so something once earned stays, whatever happens to the counts. */
export const useOutfit = (): WearId[] => {
  const outfit = useApp((s) => s.outfit);
  const wardrobe = useApp((s) => s.wardrobe);
  return useMemo(() => wearing(outfit, wardrobe), [outfit, wardrobe]);
};
