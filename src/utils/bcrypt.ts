import * as bcrypt from 'bcryptjs';

export const encodedPassword = (influencer_raw_password: string) => {
  const saltRoundsString = process.env.SALT_WORK_FACTOR;
  let saltRounds: number;

  if (saltRoundsString && !isNaN(Number(saltRoundsString))) {
    saltRounds = Number(saltRoundsString);
  }
  const salt = bcrypt.genSaltSync(saltRounds);
  return bcrypt.hashSync(influencer_raw_password, salt);
};

export const comparePasswords = (
  influencer_raw_password: string,
  hashPassword: string,
) => {
  return bcrypt.compareSync(influencer_raw_password, hashPassword);
};
