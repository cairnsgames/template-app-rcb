import { format } from "date-fns";

type DateInput = string | Date;

export const formatDate = (dateString: DateInput) => {
  return format(new Date(dateString), "yyyy-MM-dd");
};

export const formatStartEndTime = (startTime: DateInput, endTime: DateInput) => {
  const start = format(new Date(startTime), "HH:mm");
  const end = format(new Date(endTime), "HH:mm");
  return `${start} - ${end}`;
};

/** Local time in the format `<input type="datetime-local">` expects. */
export const toDateTimeInputValue = (date: Date) => format(date, "yyyy-MM-dd'T'HH:mm");

/** Local date in the format `<input type="date">` expects. */
export const toDateInputValue = (date: Date) => format(date, "yyyy-MM-dd");
