import "dotenv/config";

export const usePostgres = process.env.STORAGE === "postgres";
if (
  process.env.STORAGE &&
  !["memory", "postgres"].includes(process.env.STORAGE)
) {
  throw new Error("STORAGE must be memory or postgres");
}
const data = usePostgres ? null : await import("./memory.js");
export const categories =
  data?.categories ?? (await import("./categoryModel.js"));
export const expenses = data?.expenses ?? (await import("./expenseModel.js"));
