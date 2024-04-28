import type { IArticle } from "@/interfaces/IArticle";
import axios from 'axios';

class ArticleService {

    private readonly path = '/article';
    private readonly basePath = import.meta.env.VITE_API_URL;
    constructor() {

    }

    async fetchAll(): Promise<IArticle[]> {
        const url = `${this.basePath}${this.path}/all`;
        try {
            return (await axios.get<IArticle[]>(url, {
                headers: {
                    'content-type': 'application/json',
                  },
            })).data;
        } catch(err) {
            console.error(err);
            return []
        }
    }
}

export const _ArticleService = new ArticleService();