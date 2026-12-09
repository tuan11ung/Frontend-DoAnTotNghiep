function removeAccents(value: string): string {
  // NFD tách dấu khỏi chữ cái, sau đó xóa dấu; "đ" phải đổi riêng.
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').trim();
}

/** Tìm không phân biệt dấu: mọi từ trong query đều phải có trong text. */
export function matchesSearchText(text: string, query: string): boolean {
  const searchable = removeAccents(text);
  const terms = removeAccents(query).split(/\s+/);
  return terms.every((term) => searchable.includes(term));
}
