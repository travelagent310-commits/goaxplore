export type PublicReview = {
  id: string;
  package_slug: string;
  customer_name: string;
  rating: number;
  review_text: string;
  customer_photo_url: string | null;
  verified_booking: boolean;
  created_at: string;
};

export type ReviewModerationItem = PublicReview & {
  status: "pending" | "approved" | "rejected";
};
