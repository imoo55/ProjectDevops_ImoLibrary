export interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  language: string;
  description?: string;
  coverImageUrl?: string;
  isOwned: boolean;
  status: "tbr" | "read";
  rating?: number;
  review?: string;
}
