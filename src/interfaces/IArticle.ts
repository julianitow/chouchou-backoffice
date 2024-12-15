import type { IFile } from "./IFile";

export interface IArticle {
  id?: string;
  title: string;
  summary: string;
  keywords: string[];
  author: string;
  content: string;
  image: IFile;
  imageBlob?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
