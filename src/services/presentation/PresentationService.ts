import type { IPresentation } from "@/interfaces/IPresentation";
import axios from "axios";

class PresentationService {
  public token: string = "";

  private readonly path = "/home/presentation";
  private readonly basePath = (import.meta as any).env.VITE_API_URL;
  constructor() {}

  async fetch(): Promise<IPresentation> {
    const url = `${this.basePath}${this.path}/get`;
    return (
      await axios.get<IPresentation>(url, {
        headers: {
          "content-type": "application/json",
        },
      })
    ).data;
  }

  async updateOrCreate(presentation: IPresentation): Promise<void> {
    const url = `${this.basePath}${this.path}/edit`;
    try {
      await axios.put<IPresentation>(url, presentation, {
        headers: {
          Authorization: `bearer ${localStorage.getItem("token")}`,
          "content-type": "application/json",
        },
      });
    } catch (err) {
      console.error(err);
    }
  }
}

export const _PresentationService = new PresentationService();
