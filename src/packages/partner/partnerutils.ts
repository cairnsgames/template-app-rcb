import { PartnerEventItem } from "./partner.types";

/** Filters partner events/classes: hides past items unless `showOld`, and matches `search` against text fields. */
export const filterPartnerEvents = (items: PartnerEventItem[], search: string, showOld: boolean): PartnerEventItem[] => {
  const q = (search || "").trim().toLowerCase();
  const now = new Date();
  let list = Array.isArray(items) ? items.slice() : [];

  if (!showOld) {
    list = list.filter((item) => {
      const dt = item?.start_time ?? item?.start_date ?? item?.date;
      if (!dt) return true; // keep if no date provided
      const d = new Date(dt);
      if (isNaN(d.getTime())) return true;
      return d > now;
    });
  }

  if (q) {
    list = list.filter((item) => {
      const keywords = Array.isArray(item?.keywords) ? item.keywords.join(" ") : item?.keywords;
      const hay = [item?.title, item?.name, item?.description, item?.body, keywords]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  return list;
};
