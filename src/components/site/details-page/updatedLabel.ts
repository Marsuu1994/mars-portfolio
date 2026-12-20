/** The months as the byline names them */
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * The byline's date, from a `YYYY-MM-DD` day: `Updated Dec 20, 2026`. Read
 * straight off the day, so it is the same in every time zone.
 */
export const updatedLabel = (day: string) => {
  const [year, month, date] = day.split('-').map(Number);
  return `Updated ${MONTHS[month - 1]} ${date}, ${year}`;
};
