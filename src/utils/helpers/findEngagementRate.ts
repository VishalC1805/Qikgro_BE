export const findEngagementRateForDailyInsights = (
  { impressions, reach, follower_count, profile_views },
  followersCount,
) => {
  const totalInteractions = impressions + follower_count + profile_views;
  const engagementRate = (totalInteractions / (followersCount + reach)) * 100;
  return engagementRate;
};

export const findMonthlyEngagementRate = (
  impressions: number,
  total_interactions: number,
) => {
  return (total_interactions / impressions) * 100;
};
