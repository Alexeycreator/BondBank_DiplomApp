import { useCallback, useMemo, useState, type UIEvent } from "react";

interface UseTableVirtualizationOptions {
  rowCount: number;
  rowHeight: number;
  viewportHeight: number;
  overscan?: number;
}

export function useTableVirtualization({
  rowCount,
  rowHeight,
  viewportHeight,
  overscan = 6,
}: UseTableVirtualizationOptions) {
  const [scrollTop, setScrollTop] = useState(0);

  const onScroll = useCallback((event: UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  }, []);

  const { startIndex, endIndex, offsetY, totalHeight } = useMemo(() => {
    if (rowCount === 0) {
      return { startIndex: 0, endIndex: 0, offsetY: 0, totalHeight: 0 };
    }
    const visible = Math.ceil(viewportHeight / rowHeight) + overscan;
    const start = Math.max(0, Math.floor(scrollTop / rowHeight) - Math.floor(overscan / 2));
    const end = Math.min(rowCount, start + visible);
    return {
      startIndex: start,
      endIndex: end,
      offsetY: start * rowHeight,
      totalHeight: rowCount * rowHeight,
    };
  }, [rowCount, rowHeight, viewportHeight, overscan, scrollTop]);

  return { startIndex, endIndex, offsetY, totalHeight, onScroll };
}