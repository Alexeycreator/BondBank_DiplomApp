export const getMonthKey = (dateStr: string) => dateStr.slice(0, 7);

export const formatMonthLabel = (monthKey: string) => {
  const [year, month] = monthKey.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("ru-RU", {
    month: "long",
    year: "numeric",
  });
};
