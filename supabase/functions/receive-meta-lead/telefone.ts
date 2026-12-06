/** Field name looks like a phone field. The caller must still check the value
 *  normalizes to a real phone: a form question mentioning "WhatsApp"/"celular"
 *  must not steal the phone slot (lead Christiane/Nilo Square, 05/12/2026). */
export function isPhoneFieldName(fn: string): boolean {
  const f = fn.toLowerCase();
  return f.includes("phone") || f.includes("telefone") || f.includes("cel") || f.includes("whatsapp");
}
