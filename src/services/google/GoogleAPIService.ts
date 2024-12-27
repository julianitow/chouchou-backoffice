import type { IGoogleStatRow } from "@/interfaces/IGoogleStatRow";
import axios from "axios";

class GoogleAPIService {
  public token: string = "";

  private readonly path = "/google";
  private readonly basePath = import.meta.env.VITE_API_URL;
  constructor() {}

  async fetchQueriesStats(from: Date, to: Date): Promise<IGoogleStatRow[]> {
    const _from = from.toISOString().split("T")[0];
    const _to = to.toISOString().split("T")[0];
    const url = `${this.basePath}${this.path}/queries?from=${_from}&to=${_to}`;
    try {
      return (
        await axios.get<IGoogleStatRow[]>(url, {
          headers: {
            Authorization: `bearer ${localStorage.getItem("token")}`,
            "content-type": "application/json",
          },
        })
      ).data;
    } catch (err) {
      console.error(err);
      return [];
    }
  }
}

export const _GoogleAPIService = new GoogleAPIService();
