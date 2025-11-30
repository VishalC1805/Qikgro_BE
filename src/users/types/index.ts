import { Exclude } from 'class-transformer';

enum Gender {
  Male = 'M',
  Female = 'F',
  Others = 'O',
}

enum Roles {
  Influencer = 'Influencer',
  Marketer = 'Marketer',
  Admin = 'Admin',
  Account_Manager = 'Account_Manager',
}
export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  user_password: string;
  dob: Date;
  contact_number: string;
  gender: Gender;
  role: Roles;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  delete_at: Date;
}

export class SerializedUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  contact_number: string;
  gender: Gender;
  dob: Date;
  role: Roles;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;

  constructor(partial: Partial<SerializedUser>) {
    Object.assign(this, partial);
  }
}

export type UpdateUserDetails = {
  first_name: string;
  last_name: string;
  gender: Gender;
  dob: Date;
  contact_number: string;
};
