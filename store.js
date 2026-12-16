// مخزن بيانات منصة B_X_D
const BXDStore = (() => {
  const STORAGE_KEY = "bxd_platform_v2";

  // بيانات دخول الأدمن الخاصة بك
  const ADMIN_CREDENTIALS = {
    username: "bxd_a7med",
    password: "bxd2872009"
  };
  // B_X_D synced

  const DEFAULT_DATA = {
    adminLoggedIn: false,
    currentUserId: null,
    users: [
      {
        id: "u_101",
        name: "كريم محمود",
        email: "kareem@example.com",
        rank: "Member",
        progress: 30,
        unlockedCourses: ["c_1"],
        unlockedFiles: []
      },
      {
        id: "u_102",
        name: "سارة حسن",
        email: "sara@example.com",
        rank: "VIP",
        progress: 70,
        unlockedCourses: ["c_1", "c_2"],
        unlockedFiles: ["f_1"]
      }
    ],
    courses: [
      {
        id: "c_1",
        title: "أساسيات أمن تطبيقات الويب (Web AppSec)",
        desc: "فهم ثغرات الويب الشائعة وكيفية تأمين الكود وقواعد البيانات عملياً.",
        price: 150,
        url: "#"
      },
      {
        id: "c_2",
        title: "تطوير الويب ونشر المشاريع على Cloudflare",
        desc: "بناء مواقع سريعة وآمنة وربطها بالـ Git والنشر السحابي.",
        price: 200,
        url: "#"
      }
    ],
    files: [
      {
        id: "f_1",
        title: "Secure Coding Checklist PDF",
        fileType: "ملف مرجعي",
        desc: "قائمة مراجعة عملية لتأمين المدخلات والجلسات قبل النشر.",
        price: 50,
        url: "#"
      },
      {
        id: "f_2",
        title: "HTTP Headers Audit Script",
        fileType: "أداة / ملف",
        desc: "ملف فحص رؤوس الأمان ورصد الثغرات الناقصة في الترويسات.",
        price: 80,
        url: "#"
      }
    ]
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        save(DEFAULT_DATA);
        return structuredClone(DEFAULT_DATA);
      }
      return { ...structuredClone(DEFAULT_DATA), ...JSON.parse(raw) };
    } catch {
      return structuredClone(DEFAULT_DATA);
    }
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  // --- دخول وخروج الأدمن ---
  function loginAdmin(username, password) {
    const u = (username || "").trim();
    const p = password || "";
    if (u === ADMIN_CREDENTIALS.username && p === ADMIN_CREDENTIALS.password) {
      const data = load();
      data.adminLoggedIn = true;
      save(data);
      return { ok: true };
    }
    return { ok: false, error: "اسم المستخدم أو كلمة المرور الخاصة بالأدمن غير صحيحة." };
  }

  function logoutAdmin() {
    const data = load();
    data.adminLoggedIn = false;
    save(data);
  }

  function isAdminLoggedIn() {
    return Boolean(load().adminLoggedIn);
  }

  // --- حسابات اليوزرز ---
  function registerUser(name, email) {
    const cleanName = (name || "").trim();
    const cleanEmail = (email || "").trim().toLowerCase();
    if (!cleanName || !cleanEmail) {
      return { ok: false, error: "من فضلك اكتب الاسم والبريد الإلكتروني." };
    }

    const data = load();
    let existing = data.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!existing) {
      existing = {
        id: "u_" + Date.now().toString(36),
        name: cleanName,
        email: cleanEmail,
        rank: "Member",
        progress: 10,
        unlockedCourses: [],
        unlockedFiles: []
      };
      data.users.push(existing);
    } else {
      existing.name = cleanName;
    }

    data.currentUserId = existing.id;
    save(data);
    return { ok: true, user: existing };
  }

  function getCurrentUser() {
    const data = load();
    if (!data.currentUserId) return null;
    return data.users.find((u) => u.id === data.currentUserId) || null;
  }

  function logoutUser() {
    const data = load();
    data.currentUserId = null;
    save(data);
  }

  // --- الكورسات والملفات والشراء والتقدم ---
  function getCourses() {
    return load().courses;
  }

  function getFiles() {
    return load().files;
  }

  function addCourse({ title, desc, price, url }) {
    const data = load();
    const item = {
      id: "c_" + Date.now().toString(36),
      title: title.trim(),
      desc: desc.trim(),
      price: Math.max(0, Number(price) || 0),
      url: (url || "#").trim()
    };
    data.courses.push(item);
    save(data);
    return item;
  }

  function deleteCourse(courseId) {
    const data = load();
    data.courses = data.courses.filter((c) => c.id !== courseId);
    save(data);
  }

  function addFile({ title, fileType, desc, price, url }) {
    const data = load();
    const item = {
      id: "f_" + Date.now().toString(36),
      title: title.trim(),
      fileType: (fileType || "ملف").trim(),
      desc: desc.trim(),
      price: Math.max(0, Number(price) || 0),
      url: (url || "#").trim()
    };
    data.files.push(item);
    save(data);
    return item;
  }

  function deleteFile(fileId) {
    const data = load();
    data.files = data.files.filter((f) => f.id !== fileId);
    save(data);
  }

  function unlockItemForCurrentUser(kind, itemId) {
    const data = load();
    const user = data.users.find((u) => u.id === data.currentUserId);
    if (!user) return { ok: false, needAccount: true };

    if (kind === "course") {
      if (!user.unlockedCourses.includes(itemId)) {
        user.unlockedCourses.push(itemId);
        user.progress = Math.min(100, user.progress + 20);
      }
    } else if (kind === "file") {
      if (!user.unlockedFiles.includes(itemId)) {
        user.unlockedFiles.push(itemId);
        user.progress = Math.min(100, user.progress + 10);
      }
    }
    save(data);
    return { ok: true, user };
  }

  // --- إدارة اليوزرز والرتب والتقدم من الأدمن ---
  function getUsers() {
    return load().users;
  }

  function updateUserByAdmin(userId, { rank, progress }) {
    const data = load();
    const user = data.users.find((u) => u.id === userId);
    if (!user) return;
    if (rank) user.rank = rank;
    if (typeof progress === "number" && !Number.isNaN(progress)) {
      user.progress = Math.max(0, Math.min(100, progress));
    }
    save(data);
  }

  return {
    loginAdmin,
    logoutAdmin,
    isAdminLoggedIn,
    registerUser,
    getCurrentUser,
    logoutUser,
    getCourses,
    getFiles,
    addCourse,
    deleteCourse,
    addFile,
    deleteFile,
    unlockItemForCurrentUser,
    getUsers,
    updateUserByAdmin
  };
})();