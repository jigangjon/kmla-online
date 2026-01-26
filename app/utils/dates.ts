export const DAY_NAMES_OF_WEEK_BY_LANGUAGES = {
  English: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ],
  Korean: [
    "월요일",
    "화요일",
    "수요일",
    "목요일",
    "금요일",
    "토요일",
    "일요일",
  ],
} as const;
export type DayNameOfWeek =
  (typeof DAY_NAMES_OF_WEEK_BY_LANGUAGES)[Language][number];

export const MONTH_NAMES_BY_LANGUAGES = {
  English: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  Korean: [
    "1월",
    "2월",
    "3월",
    "4월",
    "5월",
    "6월",
    "7월",
    "8월",
    "9월",
    "10월",
    "11월",
    "12월",
  ],
} as const;
export type MonthName = (typeof MONTH_NAMES_BY_LANGUAGES)[Language][number];

export const languages = ["English", "Korean"] as const;
export type Language = (typeof languages)[number];

export function getDayIndexFromName(
  dayName: DayNameOfWeek,
  language: Language = "English",
) {
  return (
    DAY_NAMES_OF_WEEK_BY_LANGUAGES[language] as readonly DayNameOfWeek[]
  ).indexOf(dayName);
}

export function getDayNameFromIndex(
  index: number,
  language: Language = "English",
) {
  return DAY_NAMES_OF_WEEK_BY_LANGUAGES[language][index];
}

export function getMonthNameFromIndex(
  index: number,
  language: Language = "English",
) {
  return MONTH_NAMES_BY_LANGUAGES[language][index];
}

export function getMonthIndexFromName(
  monthName: MonthName,
  language: Language = "English",
) {
  return (MONTH_NAMES_BY_LANGUAGES[language] as readonly MonthName[]).indexOf(
    monthName,
  );
}

export function isSameDate(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getDaysOfWeek(startDay = 0) {
  const dayIndexesOfWeek = Array.from(
    { length: 7 },
    (_, i) => (startDay + i) % 7,
  );
  return dayIndexesOfWeek;
}

export function getWeekFromDate(date: Date, startDay: number) {
  const currentDay = date.getDay();
  const days = [];
  const offset = (currentDay - startDay + 7) % 7;
  for (let i = 0; i < 7; i++) {
    const weekDate = new Date(date);
    weekDate.setDate(date.getDate() - offset + i);
    days.push(weekDate);
  }
  return days;
}

export function getDatesFromMonthOfDate(date: Date) {
  const dateIter = new Date(date.getFullYear(), date.getMonth(), 1);
  const dates = [];
  while (dateIter.getMonth() === date.getMonth()) {
    dates.push(new Date(dateIter));
    dateIter.setDate(dateIter.getDate() + 1);
  }
  return dates;
}

export function getDatesFromWeeksInMonthOfDate(date: Date, startDay: number) {
  const monthStartDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    1,
  ).getDay();
  const days = [];
  const startOffset = (monthStartDay - startDay + 7) % 7;
  for (let i = 0; i < startOffset; i++) {
    const prevDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      1 - startOffset + i,
    );
    days.push(prevDate);
  }

  const monthDates = getDatesFromMonthOfDate(date);
  days.push(...monthDates);

  const monthEndDay = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDay();
  const endOffset = (monthEndDay - startDay + 7) % 7;
  for (let i = endOffset + 1; i < 7; i++) {
    const nextDate = new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      0 - endOffset + i,
    );
    days.push(nextDate);
  }

  return days;
}

export function localYYYYMMDD(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
