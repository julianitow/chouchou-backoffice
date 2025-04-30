import type { IAbility } from "@/interfaces/IAbility";
import axios from "axios";

class AbilityService {
  public token: string = "";

  private readonly path = "/home/abilities";
  private readonly basePath = (import.meta as any).env.VITE_API_URL;
  constructor() {}

  async fetchAll(): Promise<IAbility[]> {
    const url = `${this.basePath}${this.path}/all`;
    return (
      await axios.get<IAbility[]>(url, {
        headers: {
          "content-type": "application/json",
        },
      })
    ).data;
  }

  async fetch(name: string): Promise<IAbility> {
    const url = `${this.basePath}${this.path}/${name}`;
    return (
      await axios.get<IAbility>(url, {
        headers: {
          "content-type": "application/json",
        },
      })
    ).data;
  }

  async reorder(abilities: IAbility[]): Promise<void> {
    const url = `${this.basePath}${this.path}/reorder`;
    try {
      await axios.patch<IAbility[]>(url, abilities, {
        headers: {
          Authorization: `bearer ${localStorage.getItem("token")}`,
          "content-type": "application/json",
        },
      });
    } catch (err) {
      console.error(err);
    }
  }

  async update(ability: IAbility): Promise<void> {
    const url = `${this.basePath}${this.path}/edit`;
    try {
      await axios.patch<IAbility[]>(url, ability, {
        headers: {
          Authorization: `bearer ${localStorage.getItem("token")}`,
          "content-type": "application/json",
        },
      });
    } catch (err) {
      console.error(err);
    }
  }

  async create(ability: IAbility): Promise<IAbility | undefined> {
    const url = `${this.basePath}${this.path}/create`;
    try {
      return (
        await axios.post<IAbility>(url, ability, {
          headers: {
            Authorization: `bearer ${localStorage.getItem("token")}`,
            "content-type": "application/json",
          },
        })
      ).data;
    } catch (err) {
      console.error(err);
    }
  }

  async delete(id: string): Promise<void> {
    const url = `${this.basePath}${this.path}/delete/${id}`;
    try {
      await axios.delete<void>(url, {
        headers: {
          Authorization: `bearer ${localStorage.getItem("token")}`,
        },
      });
    } catch (err) {
      console.error(err);
    }
  }
}

export const _AbilityService = new AbilityService();
