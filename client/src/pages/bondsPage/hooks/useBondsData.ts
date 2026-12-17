import { useEffect, useState } from "react";
import { useSlowLoadWarning } from "../../../shared/hooks/useSlowLoadWarning";
import { ApiRequestError } from "../../../shared/api/client";
import { useToast } from "../../../shared/notifications/ToastContext";
import { getBondsInfo } from "../../../entities/bond/api/bondsApi";
import { BondsInfo } from "../../../entities/bond/model/bonds-info";

const BONDS_CACHE_KEY = "bonds_cache";

export const useBondsData = () => {
  const { showToast } = useToast();
  const [bondsInfo, setBondsInfo] = useState<BondsInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showSlowWarning, setShowSlowWarning] = useState(false);
  const [showEmptyWarning, setShowEmptyWarning] = useState(false);
  const { start: startSlowWarning, clear: clearSlowWarning } =
    useSlowLoadWarning();

  const fetchBondsInfo = async (isRetry = false) => {
    try {
      if (!isRetry && bondsInfo) {
        setLoading(false);
        return;
      }

      if (!isRetry) {
        const cached = sessionStorage.getItem(BONDS_CACHE_KEY);
        if (cached) {
          try {
            const data = JSON.parse(cached) as BondsInfo;
            setBondsInfo(data);
            setLoading(false);
            return;
          } catch {
            sessionStorage.removeItem(BONDS_CACHE_KEY);
          }
        }
        setLoading(true);
        setLoadError(null);
      }

      setShowEmptyWarning(false);
      setShowSlowWarning(false);
      startSlowWarning(() => setShowSlowWarning(true));

      const data = await getBondsInfo();
      setBondsInfo(data);
      sessionStorage.setItem(BONDS_CACHE_KEY, JSON.stringify(data));

      if (data.bondsByTable.length === 0) setShowEmptyWarning(true);
    } catch (err: unknown) {
      let errorMessage = "Не удалось загрузить облигации";
      if (err instanceof ApiRequestError)
        errorMessage = err.serverMessage || errorMessage;
      else if (err instanceof Error) errorMessage = err.message;
      setLoadError(errorMessage);
      if (isRetry) showToast("Ошибка", errorMessage, "danger");
    } finally {
      if (!isRetry) setLoading(false);
      clearSlowWarning();
    }
  };

  useEffect(() => {
    void fetchBondsInfo();
    return () => clearSlowWarning();
  }, []);

  const refreshAfterImport = async () => {
    sessionStorage.removeItem(BONDS_CACHE_KEY);
    await fetchBondsInfo(true);
  };

  return {
    bondsInfo,
    loading,
    loadError,
    showSlowWarning,
    setShowSlowWarning,
    showEmptyWarning,
    setShowEmptyWarning,
    fetchBondsInfo,
    refreshAfterImport,
  };
};
