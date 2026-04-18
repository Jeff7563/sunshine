export interface FilterConfig<T> {
  items: T[];
  searchTerm: string;
  searchFields: (keyof T)[];
}

export const filterItems = <T extends Record<string, any>>({
  items,
  searchTerm,
  searchFields,
}: FilterConfig<T>): T[] => {
  if (!searchTerm.trim()) {
    return items;
  }

  const lowerSearchTerm = searchTerm.toLowerCase().trim();

  return items.filter((item) =>
    searchFields.some((field) => {
      const value = item[field];
      if (value === null || value === undefined) return false;
      return String(value).toLowerCase().includes(lowerSearchTerm);
    })
  );
};
