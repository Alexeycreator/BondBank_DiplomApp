import {
  BondView,
  LseSpecificData,
  MeSpecificData,
  SgSpecificData,
  WbSpecificData,
} from "../../../entities/bond/model/bonds";
import {
  BOND_TYPE_LABELS,
  formatBondDateTime,
  formatBondNumber,
} from "../../../entities/bond/model/bond-mappers";
import { BondDetailRow } from "../../../entities/bond/ui/BondDetailsCard";

export const getBondDetailRows = (
  bond: BondView | null,
  formatPrice: (bond: BondView) => string,
): BondDetailRow[] => {
  if (!bond) return [];

  const rows: BondDetailRow[] = [
    { label: "ISIN", value: bond.isin },
    { label: "Тип", value: BOND_TYPE_LABELS[bond.type] },
    { label: "Цена", value: formatPrice(bond), isHighlight: true },
  ];
  if (bond.yield !== null)
    rows.push({ label: "Доходность", value: `${bond.yield}%` });
  if (bond.maturity)
    rows.push({ label: "Дата погашения", value: bond.maturity });
  rows.push(
    { label: "Валюта", value: bond.currency },
    { label: "Курс валюты", value: bond.currencyRate },
    { label: "Дата курса", value: bond.currencyRateDate },
    { label: "Обновлено", value: formatBondDateTime(bond.updatedAt) },
  );

  const specificData = bond.specificData;
  if (specificData) {
    if (bond.type === "lse") {
      const data = specificData as LseSpecificData;
      rows.push(
        { label: "Сектор", value: data.sector },
        { label: "Символ", value: data.symbol },
        {
          label: "В листинге",
          value: formatBondNumber(data.listedQuantity ?? 0),
        },
        { label: "Номинал", value: formatBondNumber(data.nominalValue ?? 0) },
        { label: "Дата листинга", value: data.listingDate },
        { label: "Дата делистинга", value: data.delistingDate ?? "—" },
      );
    } else if (bond.type === "wb") {
      const data = specificData as WbSpecificData;
      rows.push(
        { label: "Последняя цена", value: data.last },
        { label: "Изменение", value: data.chg },
        { label: "Дата", value: formatBondDateTime(data.date) },
        { label: "Bid", value: data.bid },
        { label: "Ask", value: data.ask },
        { label: "Погашение", value: data.maturity },
        { label: "Статус", value: data.status },
      );
    } else if (bond.type === "sg") {
      const data = specificData as SgSpecificData;
      rows.push(
        { label: "Valor ID", value: data.valorId },
        { label: "Валюта торгов", value: data.tradingBaseCurrency },
        { label: "Купон", value: `${data.couponRate}%` },
        { label: "Погашение", value: data.maturityDate },
        { label: "Цена закрытия", value: data.closingPrice },
        { label: "Изм. за день", value: data.closingPerfomance },
        { label: "Bid", value: data.bidPrice },
        { label: "Ask", value: data.askPrice },
        { label: "Время торгов", value: data.marketTime },
        { label: "Дата торгов", value: data.marketDate },
        { label: "Эмитент", value: data.issuerNameFull },
        { label: "Продуктовая линия", value: data.productLine },
        { label: "Сектор (код)", value: data.industrySectorCode },
        { label: "Тип бумаги", value: data.secTypeCode },
        {
          label: "Объём выпуска",
          value: formatBondNumber(data.amountInIssue ?? 0),
        },
        { label: "Доходность к погашению", value: `${data.yieldToWorst}%` },
      );
    } else if (bond.type === "me") {
      const data = specificData as MeSpecificData;
      rows.push(
        { label: "Тип бумаги", value: data.securityType },
        { label: "Sec ID", value: data.secId },
        { label: "Краткое имя", value: data.shortName },
        { label: "Рег. номер", value: data.regNumber },
        { label: "Торгуется", value: data.isTraded ? "Да" : "Нет" },
        { label: "Режим торгов", value: data.primaryBoardId },
        { label: "Рынок", value: data.market },
        { label: "Движок", value: data.engine },
        {
          label: "Номинал",
          value: `${formatBondNumber(data.faceValue)} ${data.faceUnit}`,
        },
      );
    }
  }

  return rows;
};
