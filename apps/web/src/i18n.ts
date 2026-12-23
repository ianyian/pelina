import { createContext, useContext } from "react";

export type Lang = "en" | "zh" | "ms" | "ta" | "de" | "hu" | "es";

export const LANGUAGES: { id: Lang; label: string; native: string }[] = [
  { id: "en", label: "English",  native: "English"        },
  { id: "zh", label: "Chinese",  native: "中文"            },
  { id: "ms", label: "Malay",    native: "Bahasa Melayu"  },
  { id: "ta", label: "Tamil",    native: "தமிழ்"           },
  { id: "de", label: "German",   native: "Deutsch"        },
  { id: "hu", label: "Hungarian",native: "Magyar"         },
  { id: "es", label: "Spanish",  native: "Español"        },
];

type Strings = {
  // Auth
  welcomeBack: string; createAccount: string;
  signInSubtitle: string; registerSubtitle: string;
  email: string; password: string; passwordPlaceholder: string;
  continue: string; pleaseWait: string;
  noAccount: string; signUpFree: string;
  haveAccount: string; signIn: string; forgotPassword: string;
  // Sign in by scanning with the phone app
  or: string; googleJoin: string; googleFailed: string;
  qrTitle: string; qrHint: string; qrScanned: string; qrDeclined: string;
  qrExpired: string; qrNew: string; qrUsePassword: string;
  // Forgot / reset
  resetPassword: string; resetPasswordSubtitle: string;
  sendResetLink: string; sending: string;
  checkInbox: string; resetLinkSent: string; resetLinkSent2: string;
  devModeLink: string; backToSignIn: string;
  setNewPassword: string; setNewPasswordSubtitle: string;
  newPassword: string; confirmPassword: string;
  saving: string; passwordUpdated: string; redirectingToSignIn: string;
  // Change password
  changePassword: string; currentPassword: string; confirmNewPassword: string;
  passwordMinLength: string; passwordsNoMatch: string;
  close: string; updatePassword: string;
  // Profile
  appearance: string; fontSize: string; signOut: string; language: string;
  // Sidebar
  home: string; search: string; newPage: string; trash: string; documentHub: string;
  // Editor
  untitled: string; category: string; editorPlaceholder: string; addIcon: string;
  // Status
  saving2: string; saved: string; saveError: string;
  conflictCopy: string; conflictKept: string;
  // Search
  searchPlaceholder: string; noResults: string;
  // Publish
  publish: string; unpublish: string; published: string; notPublished: string;
  copyLink: string; copied: string; shareLink: string;
  history: string; publishToWeb: string; anyoneWithLink: string;
  openInBrowser: string; publishPage: string; sharePublicly: string;
  // Attachments
  uploadDocument: string; noDocuments: string; download: string;
  // Trash / revisions
  emptyTrash: string; restore: string;
  revisions: string; noRevisions: string; pageHistory: string; loading: string;
  // Tags
  addCategory: string;
  // Errors
  err413: string; err401: string; errInvalidCredentials: string; err403: string;
  err404: string; err500: string; errNetwork: string; errImageTooLarge: string;
  errRateLimited: string;
  // Misc
  open: string; cancel: string; remove: string;
  removeIcon: string; searchEmoji: string; delete: string;
  // Sidebar (todo + starred)
  allPages: string; todo: string; starred: string; star: string; unstar: string;
  // Document Hub grid
  colTitle: string; colTag: string; allDocs: string; searchDocs: string;
  prev: string; next: string; pageIndicator: string; pagesTotal: string;
  // Landing "getting started" card
  tabPage: string; tabGuide: string; log: string; contributionChart: string;
  // Profile analytics drawer (KPI value labels stay untranslated on purpose)
  myActivity: string; activityHeatmapTitle: string; activityHeatmapSubtitle: string;
  profileAnalytics: string; timeRange: string; daysView: string; todayIncluded: string;
  activityByDay: string; daysLabel14: string; today: string;
  topInteractions: string; recentActivities: string; graphical: string; listView: string;
  transactionMonitor: string;
  funAnimals: string; funSparkles: string; funCombo: string; funSpeed: string;
  funTitle: string; funWeather: string; themeLight: string; themeDark: string; funFish: string; funCrab: string; funSquid: string;
  funCrowd: string; funSingle: string; funFew: string; funMany: string;
  funSingleHint: string; funFewHint: string; funManyHint: string;
  funSlow: string; funMedium: string; funFast: string; funTypingEffects: string;
};

export const T: Record<Lang, Strings> = {
  en: {
    welcomeBack: "Welcome back", createAccount: "Create account",
    signInSubtitle: "Sign in to your workspace", registerSubtitle: "Get started for free",
    email: "Email", password: "Password", passwordPlaceholder: "Min 8 characters",
    continue: "Continue", pleaseWait: "Please wait...",
    noAccount: "No account?", signUpFree: "Sign up free",
    haveAccount: "Have an account?", signIn: "Sign in", forgotPassword: "Forgot password?",
    or: "or",
    googleJoin: "This email already has an account. Enter its password once to connect Google. After that you can use Google.",
    googleFailed: "Google sign-in did not work. Please try again.",
    qrTitle: "Sign in with your phone",
    qrHint: "In the Pelina phone app, open Me, then “Scan to sign in on the web”.",
    qrScanned: "Scanned. Confirm on your phone.",
    qrDeclined: "Declined on the phone.",
    qrExpired: "This code has expired.",
    qrNew: "New code",
    qrUsePassword: "Use email and password",
    resetPassword: "Reset password",
    resetPasswordSubtitle: "Enter your email and we'll send you a reset link",
    sendResetLink: "Send reset link", sending: "Sending...",
    checkInbox: "Check your inbox",
    resetLinkSent: "If an account exists for", resetLinkSent2: "a reset link has been sent.",
    devModeLink: "Dev mode — use this link:", backToSignIn: "Back to sign in",
    setNewPassword: "Set new password",
    setNewPasswordSubtitle: "Choose a strong password for your account",
    newPassword: "New password", confirmPassword: "Confirm password",
    saving: "Saving...", passwordUpdated: "Password updated!",
    redirectingToSignIn: "Redirecting you to sign in…",
    changePassword: "Change password", currentPassword: "Current password",
    confirmNewPassword: "Confirm new password",
    passwordMinLength: "New password must be at least 8 characters",
    passwordsNoMatch: "Passwords do not match",
    close: "Close", updatePassword: "Update password",
    appearance: "Appearance", fontSize: "Font size", signOut: "Sign out", language: "Language",
    search: "Search", newPage: "New page", home: "Home", trash: "Trash", documentHub: "Document Hub",
    untitled: "Untitled", category: "Category",
    editorPlaceholder: "Type '/' for commands or start writing...",
    addIcon: "Add icon",
    saving2: "Saving", saved: "Saved", saveError: "Error saving",
    conflictCopy: "(from this browser)", conflictKept: "This page was changed on another device too. What you wrote here is kept in a page of its own.",
    searchPlaceholder: "Search pages...", noResults: "No results",
    publish: "Publish", unpublish: "Unpublish", published: "Published",
    notPublished: "Not published", copyLink: "Copy link", copied: "Copied!", shareLink: "Share link",
    history: "History", publishToWeb: "Publish to web", anyoneWithLink: "Anyone with this link can view this page.",
    openInBrowser: "Open in browser", publishPage: "Publish page", sharePublicly: "Share this page publicly. Anyone with the link can view it.",
    uploadDocument: "Upload document", noDocuments: "No documents yet",
    download: "Download", delete: "Delete",
    emptyTrash: "Trash is empty", restore: "Restore",
    revisions: "Revisions", noRevisions: "No revisions yet", pageHistory: "Page history", loading: "Loading...",
    addCategory: "Add category",
    err413: "Content too large. If you pasted an image, try using a smaller one.",
    err401: "Session expired. Please sign in again.",
    errInvalidCredentials: "Invalid email or password.",
    err403: "Permission denied.", err404: "Not found.",
    err500: "Server error. Please try again.",
    errNetwork: "Cannot connect to server. Check your connection.",
    errImageTooLarge: "Image is too large. Maximum size is 25 MB.",
    errRateLimited: "Too many attempts. Please try again in {s} seconds.",
    open: "Open", cancel: "Cancel", remove: "Remove",
    removeIcon: "Remove icon", searchEmoji: "Search emoji...",
    allPages: "Pages", todo: "To-do", starred: "Starred", star: "Star", unstar: "Unstar",
    colTitle: "Title", colTag: "Tag", allDocs: "All docs", searchDocs: "Search documents by name…",
    prev: "Prev", next: "Next", pageIndicator: "Page {n} of {total}", pagesTotal: "{n} pages total",
    tabPage: "Page", tabGuide: "Guide", log: "Log", contributionChart: "Contribution chart",
    myActivity: "My activity", activityHeatmapTitle: "Your activity heatmap", activityHeatmapSubtitle: "How you are using the app",
    profileAnalytics: "Profile analytics", timeRange: "Time range", daysView: "14d view", todayIncluded: "today included",
    activityByDay: "Activity by day", daysLabel14: "14 days", today: "today",
    topInteractions: "Top interactions", recentActivities: "Recent activities", graphical: "Graphical", listView: "List", transactionMonitor: "Transaction monitor", funAnimals: "Animals", funSparkles: "Typing sparkles", funCombo: "Typing combo", funSpeed: "Animal speed",
    funWeather: "Weather of the month", themeLight: "Light", themeDark: "Dark", funTitle: "Fun & animation", funFish: "Fish", funCrab: "Crab", funSquid: "Squid", funCrowd: "Crowd size", funSingle: "Single", funFew: "Few", funMany: "Many", funSingleHint: "one big roamer", funFewHint: "a small shoal", funManyHint: "a whole migration", funSlow: "Slow", funMedium: "Medium", funFast: "Fast", funTypingEffects: "Typing effects",
  },
  zh: {
    welcomeBack: "欢迎回来", createAccount: "创建账户",
    signInSubtitle: "登录您的工作区", registerSubtitle: "免费开始使用",
    email: "邮箱", password: "密码", passwordPlaceholder: "最少8个字符",
    continue: "继续", pleaseWait: "请稍候...",
    noAccount: "没有账户？", signUpFree: "免费注册",
    haveAccount: "已有账户？", signIn: "登录", forgotPassword: "忘记密码？",
    or: "或",
    googleJoin: "这个邮箱已经有账号。请输入一次密码，把谷歌连上，以后就能直接用谷歌登录。",
    googleFailed: "谷歌登录没有成功，请再试一次。",
    qrTitle: "用手机扫码登录",
    qrHint: "打开手机上的 Pelina，点“我的”，再点“扫码登录网页”。",
    qrScanned: "已扫描，请在手机上确认。",
    qrDeclined: "手机上按了取消。",
    qrExpired: "二维码过期了。",
    qrNew: "换一个新的",
    qrUsePassword: "用邮箱和密码登录",
    resetPassword: "重置密码", resetPasswordSubtitle: "输入您的邮箱，我们将发送重置链接",
    sendResetLink: "发送重置链接", sending: "发送中...",
    checkInbox: "请查收邮件",
    resetLinkSent: "如果账户存在", resetLinkSent2: "重置链接已发送。",
    devModeLink: "开发模式 — 使用此链接：", backToSignIn: "返回登录",
    setNewPassword: "设置新密码", setNewPasswordSubtitle: "为您的账户设置一个强密码",
    newPassword: "新密码", confirmPassword: "确认密码",
    saving: "保存中...", passwordUpdated: "密码已更新！",
    redirectingToSignIn: "正在跳转到登录页面…",
    changePassword: "修改密码", currentPassword: "当前密码",
    confirmNewPassword: "确认新密码",
    passwordMinLength: "新密码至少需要8个字符",
    passwordsNoMatch: "两次密码不一致",
    close: "关闭", updatePassword: "更新密码",
    appearance: "外观", fontSize: "字体大小", signOut: "退出登录", language: "语言",
    search: "搜索", newPage: "新建页面", home: "主页", trash: "回收站", documentHub: "文档中心",
    untitled: "无标题", category: "分类",
    editorPlaceholder: "输入 '/' 使用命令或开始写作...",
    addIcon: "添加图标",
    saving2: "保存中", saved: "已保存", saveError: "保存出错",
    conflictCopy: "（网页写的）", conflictKept: "这页在别的设备上也改过。你在这里写的已经另存成一页。",
    searchPlaceholder: "搜索页面...", noResults: "无结果",
    publish: "发布", unpublish: "取消发布", published: "已发布",
    notPublished: "未发布", copyLink: "复制链接", copied: "已复制！", shareLink: "分享链接",
    history: "历史记录", publishToWeb: "发布到网络", anyoneWithLink: "任何拥有此链接的人都可以查看此页面。",
    openInBrowser: "在浏览器中打开", publishPage: "发布页面", sharePublicly: "公开分享此页面。任何拥有链接的人都可以查看。",
    uploadDocument: "上传文档", noDocuments: "暂无文档",
    download: "下载", delete: "删除",
    emptyTrash: "回收站为空", restore: "恢复",
    revisions: "历史版本", noRevisions: "暂无历史版本", pageHistory: "页面历史", loading: "加载中...",
    addCategory: "添加分类",
    err413: "内容过大。如果您粘贴了图片，请尝试使用较小的图片。",
    err401: "会话已过期，请重新登录。",
    errInvalidCredentials: "邮箱或密码错误。",
    err403: "权限不足。", err404: "未找到。",
    err500: "服务器错误，请重试。",
    errNetwork: "无法连接到服务器，请检查网络连接。",
    errImageTooLarge: "图片过大。最大为 25 MB。",
    errRateLimited: "尝试次数过多，请在 {s} 秒后重试。",
    open: "打开", cancel: "取消", remove: "移除",
    removeIcon: "移除图标", searchEmoji: "搜索表情...",
    allPages: "页面", todo: "待办", starred: "收藏", star: "收藏", unstar: "取消收藏",
    colTitle: "标题", colTag: "标签", allDocs: "全部文档", searchDocs: "按名称搜索文档…",
    prev: "上一页", next: "下一页", pageIndicator: "第 {n} 页，共 {total} 页", pagesTotal: "共 {n} 个页面",
    tabPage: "页面", tabGuide: "指南", log: "日志", contributionChart: "贡献图",
    myActivity: "我的活动", activityHeatmapTitle: "你的活动热图", activityHeatmapSubtitle: "你的应用使用情况",
    profileAnalytics: "个人分析", timeRange: "时间范围", daysView: "14天视图", todayIncluded: "包含今天",
    activityByDay: "每日活动", daysLabel14: "14 天", today: "今天",
    topInteractions: "热门互动", recentActivities: "近期活动", graphical: "图表", listView: "列表", transactionMonitor: "交易监视器", funAnimals: "动物", funSparkles: "打字火花", funCombo: "打字连击", funSpeed: "动物速度",
    funWeather: "每月天气", themeLight: "浅色", themeDark: "深色", funTitle: "趣味动画", funFish: "鱼", funCrab: "螃蟹", funSquid: "鱿鱼", funCrowd: "数量", funSingle: "单个", funFew: "少量", funMany: "许多", funSingleHint: "一只大的", funFewHint: "小群", funManyHint: "整群迁徙", funSlow: "慢", funMedium: "中", funFast: "快", funTypingEffects: "打字特效",
  },
  ms: {
    welcomeBack: "Selamat kembali", createAccount: "Buat akaun",
    signInSubtitle: "Log masuk ke ruang kerja anda", registerSubtitle: "Mulakan secara percuma",
    email: "E-mel", password: "Kata laluan", passwordPlaceholder: "Minimum 8 aksara",
    continue: "Teruskan", pleaseWait: "Sila tunggu...",
    noAccount: "Tiada akaun?", signUpFree: "Daftar percuma",
    haveAccount: "Sudah ada akaun?", signIn: "Log masuk", forgotPassword: "Lupa kata laluan?",
    or: "atau",
    googleJoin: "E-mel ini sudah ada akaun. Masukkan kata laluannya sekali untuk menyambung Google. Selepas itu anda boleh guna Google.",
    googleFailed: "Log masuk Google tidak berjaya. Sila cuba lagi.",
    qrTitle: "Log masuk dengan telefon",
    qrHint: "Dalam aplikasi Pelina, buka Saya, kemudian “Imbas untuk log masuk di web”.",
    qrScanned: "Sudah diimbas. Sahkan di telefon.",
    qrDeclined: "Ditolak di telefon.",
    qrExpired: "Kod ini telah tamat tempoh.",
    qrNew: "Kod baharu",
    qrUsePassword: "Guna e-mel dan kata laluan",
    resetPassword: "Set semula kata laluan",
    resetPasswordSubtitle: "Masukkan e-mel anda dan kami akan hantar pautan reset",
    sendResetLink: "Hantar pautan reset", sending: "Menghantar...",
    checkInbox: "Semak peti masuk anda",
    resetLinkSent: "Jika akaun wujud untuk", resetLinkSent2: "pautan reset telah dihantar.",
    devModeLink: "Mod pembangun — gunakan pautan ini:", backToSignIn: "Kembali ke log masuk",
    setNewPassword: "Tetapkan kata laluan baharu",
    setNewPasswordSubtitle: "Pilih kata laluan yang kukuh untuk akaun anda",
    newPassword: "Kata laluan baharu", confirmPassword: "Sahkan kata laluan",
    saving: "Menyimpan...", passwordUpdated: "Kata laluan dikemas kini!",
    redirectingToSignIn: "Mengalihkan ke log masuk…",
    changePassword: "Tukar kata laluan", currentPassword: "Kata laluan semasa",
    confirmNewPassword: "Sahkan kata laluan baharu",
    passwordMinLength: "Kata laluan baharu mestilah sekurang-kurangnya 8 aksara",
    passwordsNoMatch: "Kata laluan tidak sepadan",
    close: "Tutup", updatePassword: "Kemas kini kata laluan",
    appearance: "Penampilan", fontSize: "Saiz fon", signOut: "Log keluar", language: "Bahasa",
    search: "Cari", newPage: "Halaman baharu", home: "Laman utama", trash: "Tong sampah", documentHub: "Pusat Dokumen",
    untitled: "Tanpa tajuk", category: "Kategori",
    editorPlaceholder: "Taip '/' untuk arahan atau mula menulis...",
    addIcon: "Tambah ikon",
    saving2: "Menyimpan", saved: "Disimpan", saveError: "Ralat menyimpan",
    conflictCopy: "(dari pelayar ini)", conflictKept: "Halaman ini turut diubah pada peranti lain. Tulisan anda di sini disimpan sebagai halaman tersendiri.",
    searchPlaceholder: "Cari halaman...", noResults: "Tiada hasil",
    publish: "Terbit", unpublish: "Batal terbit", published: "Diterbitkan",
    notPublished: "Belum diterbitkan", copyLink: "Salin pautan", copied: "Disalin!", shareLink: "Kongsi pautan",
    history: "Sejarah", publishToWeb: "Terbit ke web", anyoneWithLink: "Sesiapa yang mempunyai pautan ini boleh melihat halaman ini.",
    openInBrowser: "Buka dalam pelayar", publishPage: "Terbit halaman", sharePublicly: "Kongsi halaman ini secara awam. Sesiapa yang mempunyai pautan boleh melihatnya.",
    uploadDocument: "Muat naik dokumen", noDocuments: "Tiada dokumen lagi",
    download: "Muat turun", delete: "Padam",
    emptyTrash: "Tong sampah kosong", restore: "Pulihkan",
    revisions: "Semakan", noRevisions: "Tiada semakan lagi", pageHistory: "Sejarah halaman", loading: "Memuatkan...",
    addCategory: "Tambah kategori",
    err413: "Kandungan terlalu besar. Jika anda menampal imej, cuba gunakan imej yang lebih kecil.",
    err401: "Sesi tamat tempoh. Sila log masuk semula.",
    errInvalidCredentials: "E-mel atau kata laluan tidak sah.",
    err403: "Kebenaran ditolak.", err404: "Tidak ditemui.",
    err500: "Ralat pelayan. Sila cuba lagi.",
    errNetwork: "Tidak dapat menyambung ke pelayan. Semak sambungan anda.",
    errImageTooLarge: "Imej terlalu besar. Saiz maksimum ialah 25 MB.",
    errRateLimited: "Terlalu banyak percubaan. Sila cuba lagi dalam {s} saat.",
    open: "Buka", cancel: "Batal", remove: "Buang",
    removeIcon: "Buang ikon", searchEmoji: "Cari emoji...",
    allPages: "Halaman", todo: "Senarai tugas", starred: "Berbintang", star: "Bintang", unstar: "Nyahbintang",
    colTitle: "Tajuk", colTag: "Tag", allDocs: "Semua dokumen", searchDocs: "Cari dokumen mengikut nama…",
    prev: "Sebelum", next: "Seterusnya", pageIndicator: "Halaman {n} daripada {total}", pagesTotal: "{n} halaman keseluruhan",
    tabPage: "Halaman", tabGuide: "Panduan", log: "Log", contributionChart: "Carta sumbangan",
    myActivity: "Aktiviti saya", activityHeatmapTitle: "Peta haba aktiviti anda", activityHeatmapSubtitle: "Cara anda menggunakan apl",
    profileAnalytics: "Analitik profil", timeRange: "Julat masa", daysView: "Paparan 14h", todayIncluded: "termasuk hari ini",
    activityByDay: "Aktiviti mengikut hari", daysLabel14: "14 hari", today: "hari ini",
    topInteractions: "Interaksi teratas", recentActivities: "Aktiviti terkini", graphical: "Grafik", listView: "Senarai", transactionMonitor: "Pemantau transaksi", funAnimals: "Haiwan", funSparkles: "Percikan menaip", funCombo: "Kombo menaip", funSpeed: "Kelajuan haiwan",
    funWeather: "Cuaca bulanan", themeLight: "Cerah", themeDark: "Gelap", funTitle: "Keseronokan & animasi", funFish: "Ikan", funCrab: "Ketam", funSquid: "Sotong", funCrowd: "Bilangan", funSingle: "Satu", funFew: "Sedikit", funMany: "Banyak", funSingleHint: "seekor besar", funFewHint: "kumpulan kecil", funManyHint: "sekawan besar", funSlow: "Perlahan", funMedium: "Sederhana", funFast: "Laju", funTypingEffects: "Kesan menaip",
  },
  ta: {
    welcomeBack: "மீண்டும் வரவேற்கிறோம்", createAccount: "கணக்கு உருவாக்கு",
    signInSubtitle: "உங்கள் பணியிடத்தில் உள்நுழைக", registerSubtitle: "இலவசமாக தொடங்குங்கள்",
    email: "மின்னஞ்சல்", password: "கடவுச்சொல்", passwordPlaceholder: "குறைந்தது 8 எழுத்துகள்",
    continue: "தொடர்க", pleaseWait: "தயவுசெய்து காத்திருங்கள்...",
    noAccount: "கணக்கு இல்லையா?", signUpFree: "இலவசமாக பதிவு செய்க",
    haveAccount: "கணக்கு உள்ளதா?", signIn: "உள்நுழைக", forgotPassword: "கடவுச்சொல் மறந்தீர்களா?",
    or: "அல்லது",
    googleJoin: "இந்த மின்னஞ்சலுக்கு ஏற்கனவே கணக்கு உள்ளது. Google-ஐ இணைக்க கடவுச்சொல்லை ஒருமுறை உள்ளிடவும். பிறகு Google-ஐப் பயன்படுத்தலாம்.",
    googleFailed: "Google உள்நுழைவு வெற்றியடையவில்லை. மீண்டும் முயலவும்.",
    qrTitle: "தொலைபேசியால் உள்நுழைக",
    qrHint: "Pelina செயலியில் “நான்” திறந்து, “இணையத்தில் உள்நுழைய ஸ்கேன் செய்” என்பதைத் தட்டவும்.",
    qrScanned: "ஸ்கேன் ஆனது. தொலைபேசியில் உறுதிசெய்யவும்.",
    qrDeclined: "தொலைபேசியில் மறுக்கப்பட்டது.",
    qrExpired: "இந்தக் குறியீடு காலாவதியானது.",
    qrNew: "புதிய குறியீடு",
    qrUsePassword: "மின்னஞ்சல், கடவுச்சொல்லைப் பயன்படுத்து",
    resetPassword: "கடவுச்சொல் மீட்டமை",
    resetPasswordSubtitle: "உங்கள் மின்னஞ்சலை உள்ளிடுங்கள், மீட்டமை இணைப்பு அனுப்புவோம்",
    sendResetLink: "மீட்டமை இணைப்பு அனுப்பு", sending: "அனுப்புகிறோம்...",
    checkInbox: "உங்கள் இன்பாக்சை சரிபாருங்கள்",
    resetLinkSent: "கணக்கு இருந்தால்", resetLinkSent2: "மீட்டமை இணைப்பு அனுப்பப்பட்டது.",
    devModeLink: "டெவ் முறை — இந்த இணைப்பைப் பயன்படுத்துங்கள்:", backToSignIn: "உள்நுழைவுக்கு திரும்பு",
    setNewPassword: "புதிய கடவுச்சொல் அமை",
    setNewPasswordSubtitle: "உங்கள் கணக்கிற்கு வலுவான கடவுச்சொல் தேர்வு செய்யுங்கள்",
    newPassword: "புதிய கடவுச்சொல்", confirmPassword: "கடவுச்சொல் உறுதிப்படுத்து",
    saving: "சேமிக்கிறோம்...", passwordUpdated: "கடவுச்சொல் புதுப்பிக்கப்பட்டது!",
    redirectingToSignIn: "உள்நுழைவு பக்கத்திற்கு திருப்பி விடுகிறோம்…",
    changePassword: "கடவுச்சொல் மாற்று", currentPassword: "தற்போதைய கடவுச்சொல்",
    confirmNewPassword: "புதிய கடவுச்சொல் உறுதிப்படுத்து",
    passwordMinLength: "புதிய கடவுச்சொல் குறைந்தது 8 எழுத்துகள் இருக்க வேண்டும்",
    passwordsNoMatch: "கடவுச்சொற்கள் பொருந்தவில்லை",
    close: "மூடு", updatePassword: "கடவுச்சொல் புதுப்பி",
    appearance: "தோற்றம்", fontSize: "எழுத்து அளவு", signOut: "வெளியேறு", language: "மொழி",
    search: "தேடு", newPage: "புதிய பக்கம்", home: "முகப்பு", trash: "குப்பைத்தொட்டி", documentHub: "ஆவண மையம்",
    untitled: "தலைப்பற்றது", category: "வகை",
    editorPlaceholder: "கட்டளைகளுக்கு '/' தட்டச்சு செய்யுங்கள் அல்லது எழுத தொடங்குங்கள்...",
    addIcon: "சின்னம் சேர்",
    saving2: "சேமிக்கிறோம்", saved: "சேமிக்கப்பட்டது", saveError: "சேமிப்பு பிழை",
    conflictCopy: "(இந்த உலாவியிலிருந்து)", conflictKept: "இந்தப் பக்கம் வேறொரு சாதனத்திலும் மாற்றப்பட்டது. நீங்கள் இங்கே எழுதியது தனிப் பக்கமாக வைக்கப்பட்டுள்ளது.",
    searchPlaceholder: "பக்கங்களை தேடு...", noResults: "முடிவுகள் இல்லை",
    publish: "வெளியிடு", unpublish: "வெளியீடு நீக்கு", published: "வெளியிடப்பட்டது",
    notPublished: "வெளியிடப்படவில்லை", copyLink: "இணைப்பு நகல் எடு", copied: "நகல் எடுக்கப்பட்டது!", shareLink: "இணைப்பை பகிர்",
    history: "வரலாறு", publishToWeb: "வலையில் வெளியிடு", anyoneWithLink: "இந்த இணைப்பு உள்ள யாரும் இந்த பக்கத்தை பார்க்கலாம்.",
    openInBrowser: "உலாவியில் திற", publishPage: "பக்கத்தை வெளியிடு", sharePublicly: "இந்த பக்கத்தை பகிரங்கமாக பகிருங்கள். இணைப்பு உள்ள யாரும் பார்க்கலாம்.",
    uploadDocument: "ஆவணம் பதிவேற்று", noDocuments: "ஆவணங்கள் இல்லை",
    download: "பதிவிறக்கு", delete: "நீக்கு",
    emptyTrash: "குப்பைத்தொட்டி காலியாக உள்ளது", restore: "மீட்டெடு",
    revisions: "திருத்தங்கள்", noRevisions: "திருத்தங்கள் இல்லை", pageHistory: "பக்க வரலாறு", loading: "ஏற்றுகிறது...",
    addCategory: "வகை சேர்",
    err413: "உள்ளடக்கம் மிகவும் பெரியது. படத்தை ஒட்டியிருந்தால், சிறிய படத்தை முயற்சிக்கவும்.",
    err401: "அமர்வு காலாவதியானது. மீண்டும் உள்நுழைக.",
    errInvalidCredentials: "மின்னஞ்சல் அல்லது கடவுச்சொல் தவறானது.",
    err403: "அனுமதி மறுக்கப்பட்டது.", err404: "கண்டுபிடிக்கவில்லை.",
    err500: "சேவையக பிழை. மீண்டும் முயற்சிக்கவும்.",
    errNetwork: "சேவையகத்துடன் இணைக்க முடியவில்லை. இணைப்பை சரிபாருங்கள்.",
    errImageTooLarge: "படம் மிகப் பெரியது. அதிகபட்சம் 25 MB.",
    errRateLimited: "பல முயற்சிகள். {s} விநாடிகளில் மீண்டும் முயற்சிக்கவும்.",
    open: "திற", cancel: "ரத்து செய்", remove: "அகற்று",
    removeIcon: "சின்னம் அகற்று", searchEmoji: "எமோஜி தேடு...",
    allPages: "பக்கங்கள்", todo: "செய்பணிகள்", starred: "நட்சத்திரமிட்டவை", star: "நட்சத்திரம்", unstar: "நட்சத்திரம் நீக்கு",
    colTitle: "தலைப்பு", colTag: "குறிச்சொல்", allDocs: "அனைத்து ஆவணங்கள்", searchDocs: "பெயரால் ஆவணங்களைத் தேடு…",
    prev: "முந்தைய", next: "அடுத்து", pageIndicator: "பக்கம் {n} / {total}", pagesTotal: "மொத்தம் {n} பக்கங்கள்",
    tabPage: "பக்கம்", tabGuide: "வழிகாட்டி", log: "பதிவு", contributionChart: "பங்களிப்பு விளக்கப்படம்",
    myActivity: "எனது செயல்பாடு", activityHeatmapTitle: "உங்கள் செயல்பாட்டு வெப்ப வரைபடம்", activityHeatmapSubtitle: "நீங்கள் செயலியை எவ்வாறு பயன்படுத்துகிறீர்கள்",
    profileAnalytics: "சுயவிவர பகுப்பாய்வு", timeRange: "கால வரம்பு", daysView: "14நா காட்சி", todayIncluded: "இன்று உட்பட",
    activityByDay: "நாள்வாரி செயல்பாடு", daysLabel14: "14 நாட்கள்", today: "இன்று",
    topInteractions: "முதன்மை தொடர்புகள்", recentActivities: "சமீபத்திய செயல்பாடுகள்", graphical: "வரைபடம்", listView: "பட்டியல்", transactionMonitor: "பரிவர்த்தனை கண்காணிப்பு", funAnimals: "விலங்குகள்", funSparkles: "தட்டச்சு மின்னல்", funCombo: "தட்டச்சு காம்போ", funSpeed: "விலங்கு வேகம்",
    funWeather: "மாத வானிலை", themeLight: "வெளிர்", themeDark: "இருள்", funTitle: "வேடிக்கை & அனிமேஷன்", funFish: "மீன்", funCrab: "நண்டு", funSquid: "கணவாய்", funCrowd: "எண்ணிக்கை", funSingle: "ஒன்று", funFew: "சில", funMany: "பல", funSingleHint: "ஒரு பெரியது", funFewHint: "சிறு கூட்டம்", funManyHint: "பெரும் கூட்டம்", funSlow: "மெதுவாக", funMedium: "நடுத்தரம்", funFast: "வேகம்", funTypingEffects: "தட்டச்சு விளைவுகள்",
  },
  de: {
    welcomeBack: "Willkommen zurück", createAccount: "Konto erstellen",
    signInSubtitle: "Melden Sie sich in Ihrem Arbeitsbereich an", registerSubtitle: "Kostenlos starten",
    email: "E-Mail", password: "Passwort", passwordPlaceholder: "Mindestens 8 Zeichen",
    continue: "Weiter", pleaseWait: "Bitte warten...",
    noAccount: "Kein Konto?", signUpFree: "Kostenlos registrieren",
    haveAccount: "Haben Sie ein Konto?", signIn: "Anmelden", forgotPassword: "Passwort vergessen?",
    or: "oder",
    googleJoin: "Zu dieser E-Mail gibt es schon ein Konto. Gib einmal das Passwort ein, um Google zu verbinden. Danach reicht Google.",
    googleFailed: "Die Anmeldung mit Google hat nicht geklappt. Bitte versuche es noch einmal.",
    qrTitle: "Mit dem Handy anmelden",
    qrHint: "In der Pelina-App „Ich“ öffnen, dann „Im Web per Scan anmelden“.",
    qrScanned: "Gescannt. Bitte auf dem Handy bestätigen.",
    qrDeclined: "Auf dem Handy abgelehnt.",
    qrExpired: "Dieser Code ist abgelaufen.",
    qrNew: "Neuer Code",
    qrUsePassword: "E-Mail und Passwort verwenden",
    resetPassword: "Passwort zurücksetzen",
    resetPasswordSubtitle: "Geben Sie Ihre E-Mail ein und wir senden Ihnen einen Reset-Link",
    sendResetLink: "Reset-Link senden", sending: "Wird gesendet...",
    checkInbox: "Überprüfen Sie Ihren Posteingang",
    resetLinkSent: "Falls ein Konto existiert für", resetLinkSent2: "wurde ein Reset-Link gesendet.",
    devModeLink: "Entwicklermodus — diesen Link verwenden:", backToSignIn: "Zurück zur Anmeldung",
    setNewPassword: "Neues Passwort festlegen",
    setNewPasswordSubtitle: "Wählen Sie ein starkes Passwort für Ihr Konto",
    newPassword: "Neues Passwort", confirmPassword: "Passwort bestätigen",
    saving: "Wird gespeichert...", passwordUpdated: "Passwort aktualisiert!",
    redirectingToSignIn: "Sie werden zur Anmeldung weitergeleitet…",
    changePassword: "Passwort ändern", currentPassword: "Aktuelles Passwort",
    confirmNewPassword: "Neues Passwort bestätigen",
    passwordMinLength: "Das neue Passwort muss mindestens 8 Zeichen lang sein",
    passwordsNoMatch: "Passwörter stimmen nicht überein",
    close: "Schließen", updatePassword: "Passwort aktualisieren",
    appearance: "Erscheinungsbild", fontSize: "Schriftgröße", signOut: "Abmelden", language: "Sprache",
    search: "Suchen", newPage: "Neue Seite", home: "Startseite", trash: "Papierkorb", documentHub: "Dokumenten-Hub",
    untitled: "Ohne Titel", category: "Kategorie",
    editorPlaceholder: "Tippe '/' für Befehle oder beginne zu schreiben...",
    addIcon: "Symbol hinzufügen",
    saving2: "Speichern", saved: "Gespeichert", saveError: "Fehler beim Speichern",
    conflictCopy: "(aus diesem Browser)", conflictKept: "Diese Seite wurde auch auf einem anderen Gerät geändert. Dein Text von hier steht jetzt auf einer eigenen Seite.",
    searchPlaceholder: "Seiten durchsuchen...", noResults: "Keine Ergebnisse",
    publish: "Veröffentlichen", unpublish: "Veröffentlichung aufheben", published: "Veröffentlicht",
    notPublished: "Nicht veröffentlicht", copyLink: "Link kopieren", copied: "Kopiert!", shareLink: "Link teilen",
    history: "Verlauf", publishToWeb: "Im Web veröffentlichen", anyoneWithLink: "Jeder mit diesem Link kann diese Seite anzeigen.",
    openInBrowser: "Im Browser öffnen", publishPage: "Seite veröffentlichen", sharePublicly: "Diese Seite öffentlich teilen. Jeder mit dem Link kann sie anzeigen.",
    uploadDocument: "Dokument hochladen", noDocuments: "Noch keine Dokumente",
    download: "Herunterladen", delete: "Löschen",
    emptyTrash: "Papierkorb ist leer", restore: "Wiederherstellen",
    revisions: "Versionen", noRevisions: "Noch keine Versionen", pageHistory: "Seitenverlauf", loading: "Wird geladen...",
    addCategory: "Kategorie hinzufügen",
    err413: "Inhalt zu groß. Wenn Sie ein Bild eingefügt haben, versuchen Sie ein kleineres.",
    err401: "Sitzung abgelaufen. Bitte melden Sie sich erneut an.",
    errInvalidCredentials: "E-Mail oder Passwort ist ungültig.",
    err403: "Zugriff verweigert.", err404: "Nicht gefunden.",
    err500: "Serverfehler. Bitte versuchen Sie es erneut.",
    errNetwork: "Keine Verbindung zum Server. Überprüfen Sie Ihre Verbindung.",
    errImageTooLarge: "Das Bild ist zu groß. Maximale Größe ist 25 MB.",
    errRateLimited: "Zu viele Versuche. Bitte versuchen Sie es in {s} Sekunden erneut.",
    open: "Öffnen", cancel: "Abbrechen", remove: "Entfernen",
    removeIcon: "Symbol entfernen", searchEmoji: "Emoji suchen...",
    allPages: "Seiten", todo: "Aufgaben", starred: "Markiert", star: "Markieren", unstar: "Markierung entfernen",
    colTitle: "Titel", colTag: "Tag", allDocs: "Alle Dokumente", searchDocs: "Dokumente nach Name suchen…",
    prev: "Zurück", next: "Weiter", pageIndicator: "Seite {n} von {total}", pagesTotal: "{n} Seiten gesamt",
    tabPage: "Seite", tabGuide: "Anleitung", log: "Protokoll", contributionChart: "Beitragsdiagramm",
    myActivity: "Meine Aktivität", activityHeatmapTitle: "Ihre Aktivitäts-Heatmap", activityHeatmapSubtitle: "Wie Sie die App nutzen",
    profileAnalytics: "Profil-Analyse", timeRange: "Zeitraum", daysView: "14-Tage-Ansicht", todayIncluded: "heute inklusive",
    activityByDay: "Aktivität pro Tag", daysLabel14: "14 Tage", today: "heute",
    topInteractions: "Top-Interaktionen", recentActivities: "Letzte Aktivitäten", graphical: "Grafisch", listView: "Liste", transactionMonitor: "Transaktionsmonitor", funAnimals: "Tiere", funSparkles: "Tipp-Funken", funCombo: "Tipp-Combo", funSpeed: "Tier-Tempo",
    funWeather: "Wetter des Monats", themeLight: "Hell", themeDark: "Dunkel", funTitle: "Spaß & Animation", funFish: "Fisch", funCrab: "Krabbe", funSquid: "Tintenfisch", funCrowd: "Anzahl", funSingle: "Einzeln", funFew: "Wenige", funMany: "Viele", funSingleHint: "ein großer Schwimmer", funFewHint: "ein kleiner Schwarm", funManyHint: "eine ganze Wanderung", funSlow: "Langsam", funMedium: "Mittel", funFast: "Schnell", funTypingEffects: "Tipp-Effekte",
  },
  hu: {
    welcomeBack: "Üdvözöljük újra", createAccount: "Fiók létrehozása",
    signInSubtitle: "Jelentkezzen be a munkaterületére", registerSubtitle: "Kezdje el ingyen",
    email: "E-mail", password: "Jelszó", passwordPlaceholder: "Legalább 8 karakter",
    continue: "Folytatás", pleaseWait: "Kérjük, várjon...",
    noAccount: "Nincs fiókja?", signUpFree: "Ingyenes regisztráció",
    haveAccount: "Van már fiókja?", signIn: "Bejelentkezés", forgotPassword: "Elfelejtette jelszavát?",
    or: "vagy",
    googleJoin: "Ehhez az e-mailhez már van fiók. Írd be egyszer a jelszavát a Google összekapcsolásához. Utána elég a Google.",
    googleFailed: "A Google-belépés nem sikerült. Próbáld újra.",
    qrTitle: "Bejelentkezés telefonnal",
    qrHint: "A Pelina alkalmazásban nyissa meg az Én lapot, majd a „Webes belépés beolvasással” sort.",
    qrScanned: "Beolvasva. Erősítse meg a telefonon.",
    qrDeclined: "A telefonon elutasítva.",
    qrExpired: "Ez a kód lejárt.",
    qrNew: "Új kód",
    qrUsePassword: "E-mail és jelszó használata",
    resetPassword: "Jelszó visszaállítása",
    resetPasswordSubtitle: "Adja meg e-mail-címét, és küldünk egy visszaállítási linket",
    sendResetLink: "Visszaállítási link küldése", sending: "Küldés...",
    checkInbox: "Ellenőrizze postaládáját",
    resetLinkSent: "Ha létezik fiók ehhez:", resetLinkSent2: "visszaállítási link elküldve.",
    devModeLink: "Fejlesztői mód — használja ezt a linket:", backToSignIn: "Vissza a bejelentkezéshez",
    setNewPassword: "Új jelszó beállítása",
    setNewPasswordSubtitle: "Válasszon erős jelszót fiókjához",
    newPassword: "Új jelszó", confirmPassword: "Jelszó megerősítése",
    saving: "Mentés...", passwordUpdated: "Jelszó frissítve!",
    redirectingToSignIn: "Átirányítás a bejelentkezéshez…",
    changePassword: "Jelszó módosítása", currentPassword: "Jelenlegi jelszó",
    confirmNewPassword: "Új jelszó megerősítése",
    passwordMinLength: "Az új jelszónak legalább 8 karakternek kell lennie",
    passwordsNoMatch: "A jelszavak nem egyeznek",
    close: "Bezárás", updatePassword: "Jelszó frissítése",
    appearance: "Megjelenés", fontSize: "Betűméret", signOut: "Kijelentkezés", language: "Nyelv",
    search: "Keresés", newPage: "Új oldal", home: "Főoldal", trash: "Kuka", documentHub: "Dokumentumközpont",
    untitled: "Névtelen", category: "Kategória",
    editorPlaceholder: "Írjon '/' parancsokért vagy kezdjen el írni...",
    addIcon: "Ikon hozzáadása",
    saving2: "Mentés", saved: "Mentve", saveError: "Mentési hiba",
    conflictCopy: "(ebből a böngészőből)", conflictKept: "Ez az oldal egy másik eszközön is módosult. Amit itt írtál, külön oldalra került.",
    searchPlaceholder: "Oldalak keresése...", noResults: "Nincs eredmény",
    publish: "Közzététel", unpublish: "Közzététel visszavonása", published: "Közzétéve",
    notPublished: "Nem közzétéve", copyLink: "Link másolása", copied: "Másolva!", shareLink: "Link megosztása",
    history: "Előzmények", publishToWeb: "Közzététel a weben", anyoneWithLink: "Bárki, akinek megvan ez a link, megtekintheti az oldalt.",
    openInBrowser: "Megnyitás böngészőben", publishPage: "Oldal közzététele", sharePublicly: "Ossza meg ezt az oldalt nyilvánosan. Bárki megtekintheti, akinek megvan a link.",
    uploadDocument: "Dokumentum feltöltése", noDocuments: "Még nincsenek dokumentumok",
    download: "Letöltés", delete: "Törlés",
    emptyTrash: "A kuka üres", restore: "Visszaállítás",
    revisions: "Verziók", noRevisions: "Még nincsenek verziók", pageHistory: "Oldal előzmények", loading: "Betöltés...",
    addCategory: "Kategória hozzáadása",
    err413: "A tartalom túl nagy. Ha képet illesztett be, próbáljon kisebbet.",
    err401: "A munkamenet lejárt. Kérjük, jelentkezzen be újra.",
    errInvalidCredentials: "Érvénytelen e-mail-cím vagy jelszó.",
    err403: "Hozzáférés megtagadva.", err404: "Nem található.",
    err500: "Szerverhiba. Kérjük, próbálja újra.",
    errNetwork: "Nem sikerült csatlakozni a szerverhez. Ellenőrizze a kapcsolatot.",
    errImageTooLarge: "A kép túl nagy. A maximális méret 25 MB.",
    errRateLimited: "Túl sok próbálkozás. Kérjük, próbálja újra {s} másodperc múlva.",
    open: "Megnyitás", cancel: "Mégse", remove: "Eltávolítás",
    removeIcon: "Ikon eltávolítása", searchEmoji: "Emoji keresése...",
    allPages: "Oldalak", todo: "Teendők", starred: "Csillagozott", star: "Csillagoz", unstar: "Csillag eltávolítása",
    colTitle: "Cím", colTag: "Címke", allDocs: "Összes dokumentum", searchDocs: "Dokumentumok keresése név szerint…",
    prev: "Előző", next: "Következő", pageIndicator: "{n}. oldal / {total}", pagesTotal: "Összesen {n} oldal",
    tabPage: "Oldal", tabGuide: "Útmutató", log: "Napló", contributionChart: "Hozzájárulási diagram",
    myActivity: "Tevékenységem", activityHeatmapTitle: "Tevékenységi hőtérképed", activityHeatmapSubtitle: "Hogyan használod az alkalmazást",
    profileAnalytics: "Profil-elemzés", timeRange: "Időtartomány", daysView: "14 napos nézet", todayIncluded: "mával együtt",
    activityByDay: "Napi tevékenység", daysLabel14: "14 nap", today: "ma",
    topInteractions: "Legfontosabb interakciók", recentActivities: "Legutóbbi tevékenységek", graphical: "Grafikus", listView: "Lista", transactionMonitor: "Tranzakciófigyelő", funAnimals: "Állatok", funSparkles: "Gépelési szikrák", funCombo: "Gépelési kombó", funSpeed: "Állat sebessége",
    funWeather: "A hónap időjárása", themeLight: "Világos", themeDark: "Sötét", funTitle: "Móka és animáció", funFish: "Hal", funCrab: "Rák", funSquid: "Tintahal", funCrowd: "Mennyiség", funSingle: "Egy", funFew: "Néhány", funMany: "Sok", funSingleHint: "egy nagy úszó", funFewHint: "kis raj", funManyHint: "egész vonulás", funSlow: "Lassú", funMedium: "Közepes", funFast: "Gyors", funTypingEffects: "Gépelési effektek",
  },
  es: {
    welcomeBack: "Bienvenido de nuevo", createAccount: "Crear cuenta",
    signInSubtitle: "Inicia sesión en tu espacio de trabajo", registerSubtitle: "Empieza gratis",
    email: "Correo electrónico", password: "Contraseña", passwordPlaceholder: "Mínimo 8 caracteres",
    continue: "Continuar", pleaseWait: "Por favor espera...",
    noAccount: "¿No tienes cuenta?", signUpFree: "Regístrate gratis",
    haveAccount: "¿Ya tienes cuenta?", signIn: "Iniciar sesión", forgotPassword: "¿Olvidaste tu contraseña?",
    or: "o",
    googleJoin: "Este correo ya tiene una cuenta. Escribe su contraseña una vez para conectar Google. Después bastará con Google.",
    googleFailed: "No se pudo entrar con Google. Inténtalo de nuevo.",
    qrTitle: "Entrar con el teléfono",
    qrHint: "En la app Pelina, abre Yo y luego «Escanear para entrar en la web».",
    qrScanned: "Escaneado. Confírmalo en el teléfono.",
    qrDeclined: "Rechazado en el teléfono.",
    qrExpired: "Este código ha caducado.",
    qrNew: "Código nuevo",
    qrUsePassword: "Usar correo y contraseña",
    resetPassword: "Restablecer contraseña",
    resetPasswordSubtitle: "Ingresa tu correo y te enviaremos un enlace de restablecimiento",
    sendResetLink: "Enviar enlace de restablecimiento", sending: "Enviando...",
    checkInbox: "Revisa tu bandeja de entrada",
    resetLinkSent: "Si existe una cuenta para", resetLinkSent2: "se ha enviado un enlace de restablecimiento.",
    devModeLink: "Modo dev — usa este enlace:", backToSignIn: "Volver al inicio de sesión",
    setNewPassword: "Establecer nueva contraseña",
    setNewPasswordSubtitle: "Elige una contraseña segura para tu cuenta",
    newPassword: "Nueva contraseña", confirmPassword: "Confirmar contraseña",
    saving: "Guardando...", passwordUpdated: "¡Contraseña actualizada!",
    redirectingToSignIn: "Redirigiendo al inicio de sesión…",
    changePassword: "Cambiar contraseña", currentPassword: "Contraseña actual",
    confirmNewPassword: "Confirmar nueva contraseña",
    passwordMinLength: "La nueva contraseña debe tener al menos 8 caracteres",
    passwordsNoMatch: "Las contraseñas no coinciden",
    close: "Cerrar", updatePassword: "Actualizar contraseña",
    appearance: "Apariencia", fontSize: "Tamaño de fuente", signOut: "Cerrar sesión", language: "Idioma",
    search: "Buscar", newPage: "Nueva página", home: "Inicio", trash: "Papelera", documentHub: "Centro de documentos",
    untitled: "Sin título", category: "Categoría",
    editorPlaceholder: "Escribe '/' para comandos o comienza a escribir...",
    addIcon: "Agregar ícono",
    saving2: "Guardando", saved: "Guardado", saveError: "Error al guardar",
    conflictCopy: "(de este navegador)", conflictKept: "Esta página también cambió en otro dispositivo. Lo que escribiste aquí se guardó en una página aparte.",
    searchPlaceholder: "Buscar páginas...", noResults: "Sin resultados",
    publish: "Publicar", unpublish: "Despublicar", published: "Publicado",
    notPublished: "No publicado", copyLink: "Copiar enlace", copied: "¡Copiado!", shareLink: "Compartir enlace",
    history: "Historial", publishToWeb: "Publicar en la web", anyoneWithLink: "Cualquier persona con este enlace puede ver esta página.",
    openInBrowser: "Abrir en el navegador", publishPage: "Publicar página", sharePublicly: "Comparte esta página públicamente. Cualquiera con el enlace puede verla.",
    uploadDocument: "Subir documento", noDocuments: "Aún no hay documentos",
    download: "Descargar", delete: "Eliminar",
    emptyTrash: "La papelera está vacía", restore: "Restaurar",
    revisions: "Revisiones", noRevisions: "Aún no hay revisiones", pageHistory: "Historial de página", loading: "Cargando...",
    addCategory: "Agregar categoría",
    err413: "El contenido es demasiado grande. Si pegaste una imagen, intenta con una más pequeña.",
    err401: "Sesión expirada. Por favor inicia sesión de nuevo.",
    errInvalidCredentials: "Correo o contraseña incorrectos.",
    err403: "Permiso denegado.", err404: "No encontrado.",
    err500: "Error del servidor. Por favor intenta de nuevo.",
    errNetwork: "No se puede conectar al servidor. Verifica tu conexión.",
    errImageTooLarge: "La imagen es demasiado grande. El tamaño máximo es 25 MB.",
    errRateLimited: "Demasiados intentos. Vuelve a intentarlo en {s} segundos.",
    open: "Abrir", cancel: "Cancelar", remove: "Quitar",
    removeIcon: "Quitar ícono", searchEmoji: "Buscar emoji...",
    allPages: "Páginas", todo: "Tareas", starred: "Destacados", star: "Destacar", unstar: "Quitar destacado",
    colTitle: "Título", colTag: "Etiqueta", allDocs: "Todos los documentos", searchDocs: "Buscar documentos por nombre…",
    prev: "Anterior", next: "Siguiente", pageIndicator: "Página {n} de {total}", pagesTotal: "{n} páginas en total",
    tabPage: "Página", tabGuide: "Guía", log: "Registro", contributionChart: "Gráfico de contribuciones",
    myActivity: "Mi actividad", activityHeatmapTitle: "Tu mapa de calor de actividad", activityHeatmapSubtitle: "Cómo usas la aplicación",
    profileAnalytics: "Analíticas de perfil", timeRange: "Intervalo de tiempo", daysView: "Vista de 14 d", todayIncluded: "hoy incluido",
    activityByDay: "Actividad por día", daysLabel14: "14 días", today: "hoy",
    topInteractions: "Interacciones principales", recentActivities: "Actividades recientes", graphical: "Gráfico", listView: "Lista", transactionMonitor: "Monitor de transacciones", funAnimals: "Animales", funSparkles: "Chispas al escribir", funCombo: "Combo al escribir", funSpeed: "Velocidad animal",
    funWeather: "El tiempo del mes", themeLight: "Claro", themeDark: "Oscuro", funTitle: "Diversión y animación", funFish: "Pez", funCrab: "Cangrejo", funSquid: "Calamar", funCrowd: "Cantidad", funSingle: "Uno", funFew: "Pocos", funMany: "Muchos", funSingleHint: "uno grande", funFewHint: "un pequeño banco", funManyHint: "toda una migración", funSlow: "Lento", funMedium: "Medio", funFast: "Rápido", funTypingEffects: "Efectos de escritura",
  },
};

// ── Console / Configuration Manager (admin panel) translations ─────────────
// Kept as a dedicated dictionary (rather than expanding the big `Strings` type)
// so the admin surface stays self-contained while still following the app's
// selected language.
export type AdminStrings = {
  console: string;
  configManager: string;
  configSubtitle: string;
  monitoring: string;
  userManagement: string;
  systemOverview: string;
  totalUsers: string;
  active24h: string;
  inactive: string;
  admins: string;
  normal: string;
  workspaces: string;
  totalPages: string;
  storageUsed: string;
  recentActivity: string;
  live: string;
  activeUsers: string;
  apiCalls: string;
  newUsers: string;
  searchUsers: string;
  users: string;
  colUser: string;
  colPages: string;
  colLastSeen: string;
  colRole: string;
  loading: string;
  noUsers: string;
  prev: string;
  next: string;
  never: string;
  justNow: string;
  // Analysis dashboard
  analysis: string;
  totalEvents: string;
  avgPerUser: string;
  usageTrend: string;
  topUsersUsage: string;
  peakHours: string;
  byWeekday: string;
  focusAreas: string;
  recentErrors: string;
  autoRefresh: string;
  // Localized labels for known role keys. Unknown roles fall back to the
  // server-provided label, so future roles still render (just untranslated).
  roles: Record<string, string>;
};

export const AT: Record<Lang, AdminStrings> = {
  en: {
    console: "Console", configManager: "Configuration Manager",
    configSubtitle: "Manage users and monitor system usage.",
    monitoring: "Monitoring", userManagement: "User management",
    systemOverview: "System overview", totalUsers: "Total users",
    active24h: "Active (24h)", inactive: "inactive", admins: "Admins",
    normal: "normal", workspaces: "Workspaces", totalPages: "Total pages",
    storageUsed: "Storage used", recentActivity: "Recent activity", live: "live",
    activeUsers: "Active users", apiCalls: "API calls", newUsers: "New users",
    searchUsers: "Search by email or name…", users: "users",
    colUser: "User", colPages: "Pages", colLastSeen: "Last seen", colRole: "Role",
    loading: "Loading…", noUsers: "No users found", prev: "Prev", next: "Next",
    never: "never", justNow: "just now",
    analysis: "Analysis", totalEvents: "Total events", avgPerUser: "Avg / user", usageTrend: "Daily usage", topUsersUsage: "Top 5 users", peakHours: "Usage by hour (UTC)", byWeekday: "Usage by weekday", focusAreas: "Top focus areas", recentErrors: "Recent errors", autoRefresh: "Auto-refresh",
    roles: { admin: "Administrator", user: "Normal User" },
  },
  zh: {
    console: "控制台", configManager: "配置管理器",
    configSubtitle: "管理用户并监控系统使用情况。",
    monitoring: "监控", userManagement: "用户管理",
    systemOverview: "系统概览", totalUsers: "用户总数",
    active24h: "活跃 (24小时)", inactive: "不活跃", admins: "管理员",
    normal: "普通", workspaces: "工作区", totalPages: "页面总数",
    storageUsed: "已用存储", recentActivity: "近期活动", live: "实时",
    activeUsers: "活跃用户", apiCalls: "API 调用", newUsers: "新用户",
    searchUsers: "按邮箱或姓名搜索…", users: "位用户",
    colUser: "用户", colPages: "页面", colLastSeen: "最后活跃", colRole: "角色",
    loading: "加载中…", noUsers: "未找到用户", prev: "上一页", next: "下一页",
    never: "从不", justNow: "刚刚",
    analysis: "分析", totalEvents: "总事件数", avgPerUser: "人均", usageTrend: "每日使用量", topUsersUsage: "前 5 名用户", peakHours: "按小时使用量 (UTC)", byWeekday: "按星期使用量", focusAreas: "热门关注区域", recentErrors: "近期错误", autoRefresh: "自动刷新",
    roles: { admin: "管理员", user: "普通用户" },
  },
  ms: {
    console: "Konsol", configManager: "Pengurus Konfigurasi",
    configSubtitle: "Urus pengguna dan pantau penggunaan sistem.",
    monitoring: "Pemantauan", userManagement: "Pengurusan pengguna",
    systemOverview: "Gambaran sistem", totalUsers: "Jumlah pengguna",
    active24h: "Aktif (24j)", inactive: "tidak aktif", admins: "Pentadbir",
    normal: "biasa", workspaces: "Ruang kerja", totalPages: "Jumlah halaman",
    storageUsed: "Storan digunakan", recentActivity: "Aktiviti terkini", live: "langsung",
    activeUsers: "Pengguna aktif", apiCalls: "Panggilan API", newUsers: "Pengguna baharu",
    searchUsers: "Cari mengikut e-mel atau nama…", users: "pengguna",
    colUser: "Pengguna", colPages: "Halaman", colLastSeen: "Terakhir dilihat", colRole: "Peranan",
    loading: "Memuatkan…", noUsers: "Tiada pengguna dijumpai", prev: "Sebelum", next: "Seterusnya",
    never: "tidak pernah", justNow: "sebentar tadi",
    analysis: "Analisis", totalEvents: "Jumlah peristiwa", avgPerUser: "Purata / pengguna", usageTrend: "Penggunaan harian", topUsersUsage: "5 pengguna teratas", peakHours: "Penggunaan mengikut jam (UTC)", byWeekday: "Penggunaan mengikut hari", focusAreas: "Kawasan tumpuan teratas", recentErrors: "Ralat terkini", autoRefresh: "Auto-segar",
    roles: { admin: "Pentadbir", user: "Pengguna Biasa" },
  },
  ta: {
    console: "பணியகம்", configManager: "கட்டமைப்பு மேலாளர்",
    configSubtitle: "பயனர்களை நிர்வகித்து கணினி பயன்பாட்டைக் கண்காணிக்கவும்.",
    monitoring: "கண்காணிப்பு", userManagement: "பயனர் மேலாண்மை",
    systemOverview: "கணினி கண்ணோட்டம்", totalUsers: "மொத்த பயனர்கள்",
    active24h: "செயலில் (24ம)", inactive: "செயலற்ற", admins: "நிர்வாகிகள்",
    normal: "சாதாரண", workspaces: "பணியிடங்கள்", totalPages: "மொத்த பக்கங்கள்",
    storageUsed: "பயன்படுத்திய சேமிப்பு", recentActivity: "சமீபத்திய செயல்பாடு", live: "நேரலை",
    activeUsers: "செயலில் பயனர்கள்", apiCalls: "API அழைப்புகள்", newUsers: "புதிய பயனர்கள்",
    searchUsers: "மின்னஞ்சல் அல்லது பெயரால் தேடு…", users: "பயனர்கள்",
    colUser: "பயனர்", colPages: "பக்கங்கள்", colLastSeen: "கடைசியாக பார்த்தது", colRole: "பங்கு",
    loading: "ஏற்றுகிறது…", noUsers: "பயனர்கள் இல்லை", prev: "முந்தைய", next: "அடுத்து",
    never: "ஒருபோதும்", justNow: "இப்போது",
    analysis: "பகுப்பாய்வு", totalEvents: "மொத்த நிகழ்வுகள்", avgPerUser: "சராசரி / பயனர்", usageTrend: "தினசரி பயன்பாடு", topUsersUsage: "முதல் 5 பயனர்கள்", peakHours: "மணிநேரவாரி பயன்பாடு (UTC)", byWeekday: "வாரநாள்வாரி பயன்பாடு", focusAreas: "முதன்மை கவன பகுதிகள்", recentErrors: "சமீபத்திய பிழைகள்", autoRefresh: "தானாக புதுப்பி",
    roles: { admin: "நிர்வாகி", user: "சாதாரண பயனர்" },
  },
  de: {
    console: "Konsole", configManager: "Konfigurationsmanager",
    configSubtitle: "Benutzer verwalten und Systemnutzung überwachen.",
    monitoring: "Überwachung", userManagement: "Benutzerverwaltung",
    systemOverview: "Systemübersicht", totalUsers: "Benutzer gesamt",
    active24h: "Aktiv (24 Std.)", inactive: "inaktiv", admins: "Admins",
    normal: "normal", workspaces: "Arbeitsbereiche", totalPages: "Seiten gesamt",
    storageUsed: "Speicher belegt", recentActivity: "Letzte Aktivität", live: "live",
    activeUsers: "Aktive Benutzer", apiCalls: "API-Aufrufe", newUsers: "Neue Benutzer",
    searchUsers: "Nach E-Mail oder Name suchen…", users: "Benutzer",
    colUser: "Benutzer", colPages: "Seiten", colLastSeen: "Zuletzt gesehen", colRole: "Rolle",
    loading: "Wird geladen…", noUsers: "Keine Benutzer gefunden", prev: "Zurück", next: "Weiter",
    never: "nie", justNow: "gerade eben",
    analysis: "Analyse", totalEvents: "Ereignisse gesamt", avgPerUser: "Ø / Benutzer", usageTrend: "Tägliche Nutzung", topUsersUsage: "Top 5 Benutzer", peakHours: "Nutzung nach Stunde (UTC)", byWeekday: "Nutzung nach Wochentag", focusAreas: "Wichtigste Fokusbereiche", recentErrors: "Letzte Fehler", autoRefresh: "Auto-Aktualisierung",
    roles: { admin: "Administrator", user: "Normaler Benutzer" },
  },
  hu: {
    console: "Konzol", configManager: "Konfigurációkezelő",
    configSubtitle: "Felhasználók kezelése és a rendszerhasználat figyelése.",
    monitoring: "Megfigyelés", userManagement: "Felhasználókezelés",
    systemOverview: "Rendszer áttekintése", totalUsers: "Összes felhasználó",
    active24h: "Aktív (24ó)", inactive: "inaktív", admins: "Adminok",
    normal: "normál", workspaces: "Munkaterületek", totalPages: "Összes oldal",
    storageUsed: "Felhasznált tárhely", recentActivity: "Legutóbbi tevékenység", live: "élő",
    activeUsers: "Aktív felhasználók", apiCalls: "API-hívások", newUsers: "Új felhasználók",
    searchUsers: "Keresés e-mail vagy név szerint…", users: "felhasználó",
    colUser: "Felhasználó", colPages: "Oldalak", colLastSeen: "Utoljára látva", colRole: "Szerep",
    loading: "Betöltés…", noUsers: "Nincs felhasználó", prev: "Előző", next: "Következő",
    never: "soha", justNow: "épp most",
    analysis: "Elemzés", totalEvents: "Összes esemény", avgPerUser: "Átlag / felhasználó", usageTrend: "Napi használat", topUsersUsage: "Top 5 felhasználó", peakHours: "Használat óránként (UTC)", byWeekday: "Használat hét napjai szerint", focusAreas: "Fő fókuszterületek", recentErrors: "Legutóbbi hibák", autoRefresh: "Auto-frissítés",
    roles: { admin: "Rendszergazda", user: "Normál felhasználó" },
  },
  es: {
    console: "Consola", configManager: "Gestor de configuración",
    configSubtitle: "Gestiona usuarios y supervisa el uso del sistema.",
    monitoring: "Monitoreo", userManagement: "Gestión de usuarios",
    systemOverview: "Resumen del sistema", totalUsers: "Usuarios totales",
    active24h: "Activos (24h)", inactive: "inactivos", admins: "Administradores",
    normal: "normales", workspaces: "Espacios de trabajo", totalPages: "Páginas totales",
    storageUsed: "Almacenamiento usado", recentActivity: "Actividad reciente", live: "en vivo",
    activeUsers: "Usuarios activos", apiCalls: "Llamadas API", newUsers: "Usuarios nuevos",
    searchUsers: "Buscar por correo o nombre…", users: "usuarios",
    colUser: "Usuario", colPages: "Páginas", colLastSeen: "Última vez", colRole: "Rol",
    loading: "Cargando…", noUsers: "No se encontraron usuarios", prev: "Anterior", next: "Siguiente",
    never: "nunca", justNow: "ahora mismo",
    analysis: "Análisis", totalEvents: "Eventos totales", avgPerUser: "Prom. / usuario", usageTrend: "Uso diario", topUsersUsage: "Top 5 usuarios", peakHours: "Uso por hora (UTC)", byWeekday: "Uso por día de la semana", focusAreas: "Áreas de enfoque principales", recentErrors: "Errores recientes", autoRefresh: "Auto-actualizar",
    roles: { admin: "Administrador", user: "Usuario normal" },
  },
};

// React context — provides the current translation strings
export const LangContext = createContext<Strings>(T.en);

export function useT(): Strings {
  return useContext(LangContext);
}
