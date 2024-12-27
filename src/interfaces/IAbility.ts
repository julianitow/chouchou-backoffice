import type { IFile } from "./IFile";

export interface IAbility {
  id?: string;
  name: string;
  content: string;
  image: IFile;
  imageBlob?: string;
  updatedAt?: Date;
}
