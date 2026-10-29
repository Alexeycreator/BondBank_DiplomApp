import { useState } from "react";
import { ApiRequestError } from "../../../shared/api/client";
import { getBondsByFilter } from "../../../entities/bond/api/bondsApi";
import { BondView } from "../../../entities/bond/model/bonds";
import { BondsInfo } from "../../../entities/bond/model/bonds-info";
import { mapBondsInfoToViews } from "../../../entities/bond/model/bond-mappers";

export const useBondSearch = (bondsInfo: BondsInfo | null) => {
  const [serverBonds, setServerBonds] = useState<BondView[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const searchBonds = async (type: string, isin: string) => {
    if (!type && !isin) {
      setServerBonds([]);
      setSearchError(null);
      return;
    }

    try {
      setIsSearching(true);
      setSearchError(null);
      const filteredDtos = await getBondsByFilter(
        type || undefined,
        isin || undefined,
      );
      const filteredBondsInfo: BondsInfo = {
        bondsByTable: filteredDtos,
        typeBondsByFilter: [],
        currencyRates: bondsInfo?.currencyRates || [],
      };
      setServerBonds(mapBondsInfoToViews(filteredBondsInfo));
    } catch (error: unknown) {
      if (error instanceof ApiRequestError)
        setSearchError(error.serverMessage || "Ошибка валидации данных");
      else setSearchError("Ошибка при поиске облигаций");
      setServerBonds([]);
    } finally {
      setIsSearching(false);
    }
  };

  const resetSearchResults = () => {
    setServerBonds([]);
    setSearchError(null);
  };

  const clearServerBonds = () => {
    setServerBonds([]);
  };

  return {
    serverBonds,
    isSearching,
    searchError,
    searchBonds,
    resetSearchResults,
    clearServerBonds,
  };
};
