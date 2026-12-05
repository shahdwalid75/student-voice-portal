import express from "express";
import Feedback from "../models/Feedback.js";
import {requireAuth , requireAdmin} from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

// GET /api/feedback -> جلب كل السجلات مرتبة من الأحدث للأقدم مع تنقية بيانات المجهولين
router.get("/", async (req, res) => {
  try {
    const items = await Feedback.find().sort({ createdAt: -1, _id: -1 });
    const sanitized = items.map((item) => {
      const obj = item.toObject ? item.toObject() : { ...item };
      if (obj.anon) {
        obj.authorId = "";
        //obj.userId = "";
        obj.name = "";
        obj.code = "";
        obj.email = "";
        obj.level = "";
      }
      return obj;
    });
    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ error: "فشل في جلب البيانات", details: err.message });
  }
});

// POST /api/feedback -> إضافة شكوى/مقترح أو تسجيل طالب
router.post("/", requireAuth, async (req, res) => {
  try {
    const isAnon = Boolean(req.body.anon);
    const dbUser = await User.findById(req.user.id).select("name email code level role");

    if (!dbUser) {
      return res.status(401).json({ error: "المستخدم غير موجود" });
    }

    const title = String(req.body.title || "").trim();
    const body = String(req.body.body || "").trim();

    if (!title || !body) {
      return res.status(400).json({ error: "العنوان والتفاصيل مطلوبان" });
    }

    const baseData = {
      kind: "feedback",
      title,
      body,
      type: req.body.type === "مقترح" ? "مقترح" : "شكوى",
      cat: String(req.body.cat || "أخرى").trim(),
      anon: isAnon,
      status: "new",
      reply: "",
      createdAt: Date.now(),
      at: Date.now(),
    };

    const payload = isAnon
      ? {
          ...baseData,
          authorId: "",
          //userId: "",
          name: "",
          code: "",
          email: "",
          level: "",
        }
      : {
          ...baseData,
          authorId: dbUser._id.toString(),
          //userId: dbUser._id.toString(),
          name: dbUser.name || "",
          code: dbUser.code || "",
          email: dbUser.email || "",
          level: dbUser.level || "",
        };

    const created = await Feedback.create(payload);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: "فشل في حفظ البيانات", details: err.message });
  }
});


// PATCH /api/feedback/:id -> تحديث الحالة أو الرد
router.patch("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const allowedUpdates = {};
    if (typeof req.body.status === "string") {
      allowedUpdates.status = req.body.status;
    }
    if (typeof req.body.reply === "string") {
      allowedUpdates.reply = req.body.reply;
    }

    const updated = await Feedback.findByIdAndUpdate(
      req.params.id,
      { $set: allowedUpdates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "العنصر غير موجود" });
    }

    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: "فشل في تحديث البيانات", details: err.message });
  }
});

export default router;