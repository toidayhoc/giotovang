export const TEMPLE_KINDS = [
  { value: 'nha-tho', title: 'Nhà thờ Tổ' },
  { value: 'hoi-quan', title: 'Hội quán' },
  { value: 'dinh', title: 'Đình' },
  { value: 'den', title: 'Đền' },
  { value: 'mieu', title: 'Miếu' },
  { value: 'lang', title: 'Lăng và nhà thờ' },
];

export const kindTitle = (value) => TEMPLE_KINDS.find((k) => k.value === value)?.title ?? 'Nơi thờ Tổ';
