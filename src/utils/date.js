export const toDateValue = (timestampOrDate) => {
  if (!timestampOrDate) return null;
  if (typeof timestampOrDate?.toDate === "function") return timestampOrDate.toDate();
  return timestampOrDate instanceof Date ? timestampOrDate : new Date(timestampOrDate);
};

export const formatDateTime = (value) => {
  const date = toDateValue(value);
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};
