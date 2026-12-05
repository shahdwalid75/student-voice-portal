import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ["feedback", "registration"],
      default: "feedback",
    },
    title: { type: String, trim: true, default: "" },
    body: { type: String, trim: true, default: "" },
    type: { type: String, trim: true, default: "شكوى" },
    cat: { type: String, trim: true, default: "أخرى" },
    anon: { type: Boolean, default: true },
    authorId: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["new", "review", "progress", "done"],
      default: "new",
    },
    reply: { type: String, trim: true, default: "" },
    createdAt: { type: Number, default: () => Date.now() },

    //userId: { type: String, trim: true, default: "" },
    name: { type: String, trim: true, default: "" },
    code: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, default: "" },
    level: { type: String, trim: true, default: "" },
    at: { type: Number },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

export default mongoose.model("Feedback", feedbackSchema);