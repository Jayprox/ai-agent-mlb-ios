export type User = {
  userId: string;
  username: string;
  isPremium?: boolean;
};

export type LoginResponse = {
  token: string;
  userId: string;
  username: string;
};
