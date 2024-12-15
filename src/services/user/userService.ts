import type { IUser } from "@/interfaces/IUser";
import axios from "axios";

export class UserService {
  private readonly path = "/user";
  private readonly basePath = import.meta.env.VITE_API_URL;

  async login(username: string, password: string): Promise<string | undefined> {
    const url = `${this.basePath}${this.path}/login`;
    try {
      return (
        await axios.post<{ username: string; token: string }>(
          url,
          { username, password },
          {
            headers: {
              "content-type": "application/json",
            },
          }
        )
      ).data.token;
    } catch (err) {
      console.error(err);
    }
  }
}

export const _UserService = new UserService();
