export const CLASS_PERIODS = [
  { id: 1, name: "1자습", sort_order: 1 },
  { id: 2, name: "2자습", sort_order: 2 },
] as const;

export const PLACES = [
  { id: 1, name: "4공", is_active: true }, // capacity: 30
  { id: 2, name: "10공", is_active: true }, // capacity: 40
  { id: 3, name: "지혼", is_active: true }, // capacity: 20
  { id: 4, name: "2혼", is_active: false }, // capacity: 25
] as const;

export const TIME_SLOTS = [
  { id: 1, name: "점심", sort_order: 1 },
  { id: 2, name: "혼끝", sort_order: 2 },
  { id: 3, name: "저녁", sort_order: 3 },
] as const;
