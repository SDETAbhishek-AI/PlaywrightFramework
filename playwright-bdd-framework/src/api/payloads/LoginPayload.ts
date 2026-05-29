export type LoginPayload = {
  username: string;
  password: string;
};

export function buildLoginPayload(username: string, password: string): LoginPayload {
  return { username, password };
}
