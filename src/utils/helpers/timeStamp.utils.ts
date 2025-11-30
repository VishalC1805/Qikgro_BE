// Calculate timestamps for 28 days period for instagram api
export const TimestampOneMonth = () => {
  const currentDate = new Date();
  const sinceDate = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sinceTimestamp = Math.floor(sinceDate.getTime() / 1000);
  const untilTimestamp = Math.floor(currentDate.getTime() / 1000);
  return { sinceTimestamp, untilTimestamp };
};

export const TimestampOneMonthFromGivenDate = (dateString: Date) => {
  const currentDate = new Date(dateString);
  const sinceDate = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sinceTimestamp = Math.floor(sinceDate.getTime() / 1000);
  const untilTimestamp = Math.floor(currentDate.getTime() / 1000);
  return { sinceTimestamp, untilTimestamp, sinceDate };
};

export const findDifferenceInDays = (days: number, timestamp: string) => {
  const currentDate = new Date();
  const timestampDate = new Date(timestamp);
  const differenceInMs = currentDate.getTime() - timestampDate.getTime();
  const differenceInDays = differenceInMs / (1000 * 60 * 60 * 24);
  if (differenceInDays <= days) {
    return true;
  } else {
    return false;
  }
};

export const isDateLastMonth = (dateString: string) => {
  const date = new Date(dateString);
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const providedMonth = date.getMonth();
  const providedYear = date.getFullYear();
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastYear = lastMonth === 11 ? currentYear - 1 : currentYear;
  if (providedMonth === lastMonth && providedYear === lastYear) {
    return true;
  } else {
    return false;
  }
};

/**
 * getLastDayOfLastMonth
 * this function find last date of previous month
 */
export const getLastDayOfLastMonthFromCurrentDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const previousYear = month === 0 ? year - 1 : year;
  const previousMonth = month === 0 ? 11 : month - 1;
  const lastDayOfLastMonth = new Date(previousYear, previousMonth + 1, 0);
  return lastDayOfLastMonth;
};

export const getLastDayOfLastMonth = (date: Date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const previousYear = month === 0 ? year - 1 : year;
  const previousMonth = month === 0 ? 11 : month - 1;
  const lastDayOfLastMonth = new Date(previousYear, previousMonth + 1, 0);
  return lastDayOfLastMonth;
};

export const TimestampOneMonthOfLastThreeMonths = () => {
  const currentDate = new Date();
  let lastDayOfMonth = getLastDayOfLastMonth(currentDate);
  const timeStampOfThreeMonths = [];
  for (let i = 0; i < 3; i++) {
    const timeStamps = TimestampOneMonthFromGivenDate(lastDayOfMonth);
    timeStampOfThreeMonths.push({
      sinceTimestamp: timeStamps.sinceTimestamp,
      untilTimestamp: timeStamps.untilTimestamp,
    });
    lastDayOfMonth = getLastDayOfLastMonth(timeStamps.sinceDate);
  }
  return timeStampOfThreeMonths;
};

export const formatUnixTimestampToDate = (timestamp: number): string => {
  const date = new Date(timestamp * 1000);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

export const getNextDay = (date: Date): Date => {
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);
  return nextDay;
};
export const getFifteenDaysAfterDate = (date: Date): Date => {
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 15);
  return nextDay;
};
