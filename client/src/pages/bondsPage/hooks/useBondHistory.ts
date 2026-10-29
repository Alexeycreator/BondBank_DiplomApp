import { useEffect, useMemo, useState } from "react";
import { getBondHistoriesByIsin } from "../../../entities/bond/api/bondHistoriesApi";
import { BondHistoryModel } from "../../../entities/bond/model/bond-history";
import { BondView } from "../../../entities/bond/model/bonds";
import { getMonthKey } from "../model/dateFormat";

export const useBondHistory = (selectedBond: BondView | null) => {
  const [bondHistory, setBondHistory] = useState<BondHistoryModel[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7),
  );

  useEffect(() => {
    if (!selectedBond) {
      setBondHistory([]);
      setHistoryError(null);
      setHistoryLoading(false);
      return;
    }

    let isCurrentRequest = true;
    setBondHistory([]);
    setHistoryError(null);
    setHistoryLoading(true);
    getBondHistoriesByIsin(selectedBond.isin)
      .then((history) => {
        if (isCurrentRequest) {
          setBondHistory(history);
          if (history.length > 0) {
            const latestDate = history.reduce(
              (max, item) =>
                item.recordedDate > max ? item.recordedDate : max,
              history[0].recordedDate,
            );
            setSelectedMonth(getMonthKey(latestDate));
          }
        }
      })
      .catch(() => {
        if (isCurrentRequest)
          setHistoryError("Не удалось загрузить историю");
      })
      .finally(() => {
        if (isCurrentRequest) setHistoryLoading(false);
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [selectedBond?.isin]);

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    for (const item of bondHistory) months.add(getMonthKey(item.recordedDate));
    return Array.from(months).sort();
  }, [bondHistory]);

  const currentMonthIndex = availableMonths.indexOf(selectedMonth);

  const handlePrevMonth = () => {
    if (currentMonthIndex > 0)
      setSelectedMonth(availableMonths[currentMonthIndex - 1]);
  };

  const handleNextMonth = () => {
    if (currentMonthIndex < availableMonths.length - 1)
      setSelectedMonth(availableMonths[currentMonthIndex + 1]);
  };

  return {
    bondHistory,
    historyLoading,
    historyError,
    selectedMonth,
    setSelectedMonth,
    availableMonths,
    currentMonthIndex,
    handlePrevMonth,
    handleNextMonth,
  };
};
