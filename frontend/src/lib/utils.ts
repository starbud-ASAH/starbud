export function rp(n: number | string): string {
  return "Rp " + (+n).toLocaleString("id-ID");
}

export function waHref(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0") ? "62" + digits.slice(1) : digits;
  return `https://wa.me/${normalized || "6281258901989"}`;
}
