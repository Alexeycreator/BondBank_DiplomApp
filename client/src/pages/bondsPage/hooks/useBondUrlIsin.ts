import { useEffect, useState } from "react";
import { BondView } from "../../../entities/bond/model/bonds";

export function useBondUrlIsin(
  isinFromUrl: string | null,
  bondsData: BondView[],
) {
  const [selectedBond, setSelectedBond] = useState<BondView | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [badRequest, setBadRequest] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setNotFound(false);
    setBadRequest(null);
    setSelectedBond(null);
    setIsModalOpen(false);
    if (!isinFromUrl) return;

    if (isinFromUrl.trim() === "") {
      setBadRequest("ISIN не может быть пустым или состоять из пробелов");
      return;
    }
    if (isinFromUrl.length !== 12) {
      setBadRequest(
        `ISIN должен содержать 12 символов, получено: ${isinFromUrl.length}`,
      );
      return;
    }
    const foundBond = bondsData.find(
      (bond) => bond.isin.toLowerCase() === isinFromUrl.toLowerCase(),
    );
    if (foundBond) {
      setSelectedBond(foundBond);
      setIsModalOpen(true);
    } else {
      setNotFound(true);
    }
  }, [isinFromUrl, bondsData]);

  return {
    selectedBond,
    setSelectedBond,
    notFound,
    setNotFound,
    badRequest,
    setBadRequest,
    isModalOpen,
    setIsModalOpen,
  };
}