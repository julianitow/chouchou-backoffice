import type { IArticle } from "@/interfaces/IArticle";
import axios from "axios";

class ArticleService {
  public token: string = "";

  private readonly path = "/article";
  private readonly basePath = import.meta.env.VITE_API_URL;
  constructor() {}

  async update(article: IArticle): Promise<void> {
    const url = `${this.basePath}${this.path}/edit`;
    try {
      await axios.patch<IArticle[]>(url, article, {
        headers: {
          Authorization: `bearer ${localStorage.getItem("token")}`,
          "content-type": "application/json",
        },
      });
    } catch (err) {
      console.error(err);
    }
  }

  async create(article: IArticle): Promise<IArticle | undefined> {
    const url = `${this.basePath}${this.path}/create`;
    try {
      return (
        await axios.post<IArticle>(url, article, {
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

  async fetchAll(): Promise<IArticle[]> {
    const url = `${this.basePath}${this.path}/all`;
    try {
      return (
        await axios.get<IArticle[]>(url, {
          headers: {
            "content-type": "application/json",
          },
        })
      ).data;
    } catch (err) {
      console.error(err);
      return [];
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

export const _ArticleService = new ArticleService();
