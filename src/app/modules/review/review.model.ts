import { model, Schema } from "mongoose";
import { TFeedback } from "./review.interface";

// We define a schema for the individual review document
const ReviewSchema = new Schema<TFeedback & { user: Schema.Types.ObjectId; order: Schema.Types.ObjectId }>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "user is required"],
    },
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: [true, "order is required"],
    },
    food: {
      type: Schema.Types.ObjectId,
      ref: "Food",
      required: [true, "food is required"],
    },
    feedback: {
      type: String,
      required: [true, "Feedback is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
);

export const Review = model("Review", ReviewSchema);
