export interface IArticle {
    id?: string;
    title: string;
    keywords: string[];
    author: string;
    content: string;
    image?: URL;
    createdAt?: Date;
    updatedAt?: Date;
}