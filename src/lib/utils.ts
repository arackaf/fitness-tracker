import { format } from "date-fns";

export const formatDateForPg = (val: Date) => {
  return format(val, "yyyy-MM-dd'T'HH:mm:ss");
};
export { cn } from "cn";
