import { Role } from "./role";

export interface User {
  id: number;
  username: string;
  email: string;
  accessToken: string;
  /** Missing from a user saved in the storage by an older version of the application */
  roles?: Role[];
}
