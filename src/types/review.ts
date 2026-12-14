export interface LocalReview {
  id: string;
  productId: number;
  userId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

export type ReviewSort = "recent" | "highest" | "lowest" | "helpful";

export interface DisplayReview {
  key: string;
  source: "catalogue" | "customer";
  localId?: string;
  ownerId?: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
  helpful: number;
  notHelpful: number;
}
