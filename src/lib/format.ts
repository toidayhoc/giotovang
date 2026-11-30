// "2027-03-05" -> "05/03/2027". Không qua Date để tránh lệch múi giờ.
export const formatDate = (date: string) => date.slice(0, 10).split('-').reverse().join('/');

export const formatRange = (start: string, end?: string) =>
  end && end !== start ? `${formatDate(start)} – ${formatDate(end)}` : formatDate(start);

// Ngày theo giờ Việt Nam của một mốc thời gian đầy đủ.
export const vnDate = (iso: string) =>
  formatDate(new Date(Date.parse(iso) + 7 * 3600_000).toISOString());
