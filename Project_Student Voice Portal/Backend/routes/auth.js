import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// إنشاء حساب طالب جديد (دائماً role: "student")
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, code,level} = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: "الاسم مطلوب" });
    }
    if (!email || !email.includes("@")) {
      return res.status(400).json({ message: "بريد إلكتروني غير صالح" });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "هذا البريد الإلكتروني مسجل بالفعل" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      code: (code || "").trim(),
      level:(level||"").trim(),
      passwordHash,
      role: "student", // لا يُسمح بتعيين admin من التسجيل العام
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        code: user.code,
        level:user.level,
        role: user.role,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "حدث خطأ أثناء إنشاء الحساب" });
  }
});

// تسجيل الدخول (لطالب أو أدمن مسجل في قاعدة البيانات)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "أدخل البريد الإلكتروني وكلمة المرور" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "بيانات الدخول غير صحيحة" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "بيانات الدخول غير صحيحة" });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        code: user.code,
        role: user.role,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "حدث خطأ أثناء تسجيل الدخول" });
  }
});

export default router;