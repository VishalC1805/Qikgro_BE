export const maskEmail = (email: string): string => {
  const [username, domain] = email.split('@');
  const maskedUsername =
    username.length > 2 ? `${username[0]}***${username.slice(-1)}` : username;
  return `${maskedUsername}@${domain}`;
};
