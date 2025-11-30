export const FindAverageScoreBoundaries = (totalNumbers: number) => {
  const numGroups = 6;
  const totalNumbersPerGroup = totalNumbers / numGroups;
  const groupBoundaries = [];
  let start = 0;
  for (let i = 1; i <= numGroups; i++) {
    let end = parseFloat((i * totalNumbersPerGroup).toFixed(2));
    if (end % 1 !== 0) {
      end = Math.ceil(end);
    }
    groupBoundaries.push({ start, end });
    start = end;
  }

  return groupBoundaries;
};
