// 공통 기능: 언어 전환(한국어·中文·English), 구글 로그인(Firebase), 영상 시청 진도 기록
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getDatabase, ref, get, set } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js";

// Firebase 웹 설정값 (브라우저에 공개되도록 만들어진 값입니다. 데이터 보호는 Firebase 보안 규칙이 담당합니다.)
const firebaseConfig = {
  apiKey: "AIzaSyAuHMHd4HpFX_6tbavOAw-eOK--3aj37o4",
  authDomain: "khan-d6de1.firebaseapp.com",
  databaseURL: "https://khan-d6de1-default-rtdb.firebaseio.com",
  projectId: "khan-d6de1",
  storageBucket: "khan-d6de1.firebasestorage.app",
  messagingSenderId: "523436931222",
  appId: "1:523436931222:web:37c28248134d579f4faab7",
};
const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
const db = getDatabase(fb);

/* ---------------- 언어 ---------------- */
export const LANGS = { ko: "한국어", zh: "中文", en: "English" };
const DICT = {
  brand:        { ko: "수학 강의실", zh: "数学教室", en: "Math Classroom" },
  home:         { ko: "강의 목록", zh: "课程目录", en: "Courses" },
  back:         { ko: "← 강의 목록", zh: "← 课程目录", en: "← Courses" },
  login_short:  { ko: "로그인", zh: "登录", en: "Sign in" },
  hero_eyebrow: { ko: "칸 아카데미 영상 × 직접 만든 연습", zh: "可汗学院视频 × 自制练习", en: "Khan Academy videos × our own practice" },
  hero_title:   { ko: "보고, 풀고, <em class=\"nowrap\">기록하는</em> 수학 강의실", zh: "看视频、做练习、<em>记录</em>进度的数学教室", en: "Watch, practise and <em>track</em> your math" },
  hero_sub:     { ko: "1만 2천여 개의 칸 아카데미 영상을 주제별로 찾아보고, 핵심 정리와 퀴즈로 바로 확인하세요. 로그인하면 본 영상이 자동으로 기록됩니다.", zh: "按主题浏览 1.2 万多个可汗学院视频，并用要点总结和测验立即检验。登录后会自动记录你看过的视频。", en: "Browse 12,000+ Khan Academy videos by topic, then check yourself with summaries and quizzes. Sign in and your watched videos are saved automatically." },
  stat_videos:  { ko: "영상", zh: "视频", en: "videos" },
  stat_pl:      { ko: "재생목록", zh: "播放列表", en: "playlists" },
  stat_fields:  { ko: "분야", zh: "领域", en: "fields" },
  open:         { ko: "열기", zh: "打开", en: "Open" },
  topics:       { ko: "주제 찾기", zh: "查找主题", en: "Browse topics" },
  close:        { ko: "닫기", zh: "关闭", en: "Close" },
  skip:         { ko: "본문으로 건너뛰기", zh: "跳到正文", en: "Skip to content" },
  login:        { ko: "구글로 로그인", zh: "用 Google 登录", en: "Sign in with Google" },
  logout:       { ko: "로그아웃", zh: "退出", en: "Sign out" },
  login_fail:   { ko: "로그인에 실패했습니다", zh: "登录失败", en: "Sign-in failed" },
  login_hint:   { ko: "로그인하면 시청한 영상이 기록되어 진도를 확인할 수 있습니다.", zh: "登录后会记录你看过的视频，可以查看学习进度。", en: "Sign in to save the videos you watch and track your progress." },
  my_progress:  { ko: "내 진도", zh: "我的进度", en: "My progress" },
  watched_n:    { ko: "영상 {n}개 시청 완료", zh: "已看完 {n} 个视频", en: "{n} videos watched" },
  watched:      { ko: "시청 완료", zh: "已看完", en: "Watched" },
  list_title:   { ko: "강의 목록", zh: "课程目录", en: "Courses" },
  list_sub:     { ko: "영상으로 개념을 보고, 정리와 퀴즈로 바로 확인해 보세요.", zh: "先看视频理解概念，再用总结和测验检查自己。", en: "Watch the concept videos, then check yourself with summaries and quizzes." },
  lib_tag:      { ko: "전체 영상관", zh: "全部视频", en: "Video library" },
  lib_name:     { ko: "칸 아카데미 전체 영상관", zh: "可汗学院全部视频", en: "The Khan Academy video library" },
  lib_desc:     { ko: "칸 아카데미 공식 유튜브의 모든 영상 · 과목·재생목록별 보기 · 제목 검색", zh: "可汗学院官方 YouTube 全部视频 · 按科目/播放列表浏览 · 标题搜索", en: "All videos from Khan Academy's YouTube channel · by subject/playlist · title search" },
  l1_tag:       { ko: "다항식의 연산", zh: "多项式运算", en: "Polynomial operations" },
  l1_name:      { ko: "곱셈 공식 ① 합차 공식 (a+b)(a−b) = a² − b²", zh: "乘法公式 ① 平方差公式 (a+b)(a−b) = a² − b²", en: "Special products ① Difference of squares (a+b)(a−b) = a² − b²" },
  l1_desc:      { ko: "영상 1편 · 핵심 정리 · 예제 3개 · 확인 퀴즈 5문항", zh: "视频 1 个 · 要点总结 · 例题 3 道 · 测验 5 题", en: "1 video · key summary · 3 examples · 5-question quiz" },
  footer:       { ko: "영상은 칸 아카데미(Khan Academy) 공식 유튜브 채널의 영상을 유튜브 임베드 기능으로 보여 주는 것이며, 저작권은 칸 아카데미에 있습니다. 이 사이트는 칸 아카데미와 관련이 없는 개인 학습 페이지입니다.",
                  zh: "视频通过 YouTube 嵌入功能播放，来自可汗学院（Khan Academy）官方 YouTube 频道，版权归可汗学院所有。本网站是与可汗学院无关的个人学习页面。",
                  en: "Videos are embedded from Khan Academy's official YouTube channel; copyright belongs to Khan Academy. This is a personal learning site not affiliated with Khan Academy." },
  // 전체 영상관
  pl_heading:   { ko: "과목 · 재생목록", zh: "科目 · 播放列表", en: "Subjects · Playlists" },
  pl_filter:    { ko: "재생목록 찾기 (예: 미적분, Algebra)", zh: "查找播放列表（如：微积分、Algebra）", en: "Find a playlist (e.g. Algebra)" },
  all_videos:   { ko: "전체 영상", zh: "全部视频", en: "All videos" },
  others:       { ko: "기타 (재생목록에 없는 영상)", zh: "其他（不在播放列表中的视频）", en: "Other (not in any playlist)" },
  search:       { ko: "영상 제목 검색 (영어, 예: difference of squares)", zh: "搜索视频标题（英文，如 difference of squares）", en: "Search video titles (e.g. difference of squares)" },
  n_videos:     { ko: "영상 {n}개", zh: "{n} 个视频", en: "{n} videos" },
  search_res:   { ko: "“{q}” 검색 결과", zh: "“{q}” 的搜索结果", en: "results for “{q}”" },
  more:         { ko: "더 보기", zh: "加载更多", en: "Load more" },
  loading:      { ko: "불러오는 중…", zh: "加载中…", en: "Loading…" },
  source:       { ko: "출처", zh: "来源", en: "Source" },
  title_note:   { ko: "영상 제목은 유튜브 원제목(영어)입니다. 플레이어 ⚙️ 설정에서 자막·오디오 언어를 고를 수 있습니다(제공되는 경우).", zh: "视频标题为 YouTube 原标题（英文）。可在播放器 ⚙️ 设置中选择字幕或音频语言（如有提供）。", en: "Video titles are the original YouTube titles. Use the player's ⚙️ settings to pick subtitle/audio language when available." },
  // 트리 분야
  cat_math_k8:  { ko: "🔢 초·중등 수학", zh: "🔢 小学·初中数学", en: "🔢 K–8 Math" },
  cat_math_hs:  { ko: "📐 고등·대학 수학", zh: "📐 高中·大学数学", en: "📐 High school & college math" },
  cat_science:  { ko: "🔬 과학·공학", zh: "🔬 科学·工程", en: "🔬 Science & engineering" },
  cat_comp:     { ko: "💻 컴퓨터·AI", zh: "💻 计算机·AI", en: "💻 Computing & AI" },
  cat_econ:     { ko: "💰 경제·금융", zh: "💰 经济·金融", en: "💰 Economics & finance" },
  cat_human:    { ko: "🏛️ 역사·사회·예술", zh: "🏛️ 历史·社会·艺术", en: "🏛️ History, civics & arts" },
  cat_lang:     { ko: "📖 영어·읽기·문법", zh: "📖 英语·阅读·语法", en: "📖 Reading & grammar" },
  cat_health:   { ko: "🩺 건강·의학", zh: "🩺 健康·医学", en: "🩺 Health & medicine" },
  cat_test:     { ko: "📝 시험 대비", zh: "📝 考试准备", en: "📝 Test prep" },
  cat_career:   { ko: "🎓 대학·진로", zh: "🎓 大学·职业", en: "🎓 College & careers" },
  cat_khan:     { ko: "🏫 칸 아카데미 소식·교사용", zh: "🏫 可汗学院动态·教师资源", en: "🏫 Khan Academy & educators" },
  cat_etc:      { ko: "📦 기타", zh: "📦 其他", en: "📦 Other" },
  course_all:   { ko: "📚 과정 전체 보기", zh: "📚 查看整个课程", en: "📚 Whole course" },
  expand_all:   { ko: "모두 펼치기", zh: "全部展开", en: "Expand all" },
  collapse_all: { ko: "모두 접기", zh: "全部收起", en: "Collapse all" },
  no_match:     { ko: "찾는 주제가 없습니다.", zh: "没有找到相关主题。", en: "No matching topics." },
  // NotebookLM
  nb_btn:       { ko: "Gemini 노트북(NotebookLM)으로 보내기", zh: "发送到 Gemini 笔记本（NotebookLM）", en: "Send to Gemini notebook (NotebookLM)" },
  nb_toast:     { ko: "영상 주소를 복사했어요. 새 탭의 NotebookLM에서 ① 새 노트북(또는 '소스 추가') → ② 'YouTube' 선택 → ③ 주소 칸에 붙여넣기(Ctrl+V) → ④ 삽입을 누르세요.",
                  zh: "已复制视频链接。请在新标签页的 NotebookLM 中：① 新建笔记本（或“添加来源”）→ ② 选择“YouTube”→ ③ 粘贴链接（Ctrl+V）→ ④ 点击插入。",
                  en: "Video link copied. In NotebookLM (new tab): ① New notebook (or Add source) → ② YouTube → ③ paste (Ctrl+V) → ④ Insert." },
  nb_copyfail:  { ko: "자동 복사가 안 되어 주소를 아래에 표시했습니다. 직접 복사해 주세요:", zh: "无法自动复制，请手动复制以下链接：", en: "Couldn't copy automatically. Please copy this link:" },
  // 강의 페이지
  sec_video:    { ko: "영상 보기", zh: "观看视频", en: "Watch the video" },
  sec_summary:  { ko: "핵심 정리", zh: "要点总结", en: "Key summary" },
  sec_examples: { ko: "예제", zh: "例题", en: "Examples" },
  sec_quiz:     { ko: "확인 퀴즈", zh: "小测验", en: "Quiz" },
  show_sol:     { ko: "풀이 보기", zh: "查看解答", en: "Show solution" },
};
export function lang() {
  const l = localStorage.getItem("lang");
  return LANGS[l] ? l : "ko";
}
export function t(key, vars = {}) {
  const e = DICT[key];
  let s = e ? (e[lang()] ?? e.ko) : key;
  for (const [k, v] of Object.entries(vars)) s = s.replace("{" + k + "}", v);
  return s;
}
export function applyI18n(root = document) {
  document.documentElement.lang = { ko: "ko", zh: "zh-Hans", en: "en" }[lang()];
  root.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
  root.querySelectorAll("[data-i18n-html]").forEach(el => el.innerHTML = t(el.dataset.i18nHtml));
  root.querySelectorAll("[data-i18n-ph]").forEach(el => el.placeholder = t(el.dataset.i18nPh));
}
export const captionLang = () => ({ ko: "ko", zh: "zh-Hans", en: "en" }[lang()]);

/* ---------------- 로그인 ---------------- */
let user = null;
const userListeners = [];
export function onUser(cb) { userListeners.push(cb); if (authReady) cb(user); }
let authReady = false;
onAuthStateChanged(auth, async u => {
  user = u; authReady = true;
  watched = new Set();
  if (u) {
    try {
      const snap = await get(ref(db, `progress/${u.uid}`));
      watched = new Set(Object.keys(snap.val() || {}));
    } catch (e) { console.warn("진도 불러오기 실패", e); }
  }
  renderUserBox();
  userListeners.forEach(cb => cb(u));
});

/* ---------------- 진도 ---------------- */
let watched = new Set();
const progressListeners = [];
export const isWatched = id => watched.has(id);
export const watchedCount = () => watched.size;
export function onProgress(cb) { progressListeners.push(cb); }
export async function markWatched(videoId) {
  if (!user || watched.has(videoId)) return;
  watched.add(videoId);
  progressListeners.forEach(cb => cb(videoId));
  try { await set(ref(db, `progress/${user.uid}/${videoId}`), Date.now()); }
  catch (e) { console.warn("진도 저장 실패", e); }
}

/* ---------------- 머리말(헤더) ---------------- */
export function initHeader({ backHref } = {}) {
  const nav = document.getElementById("topnav");
  nav.innerHTML = `
    ${backHref ? `<a class="navlink" href="${backHref}" aria-label="${t("home")}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg><span class="label">${t("home")}</span></a>` : ""}
    <label class="lang"><select id="langSel" aria-label="Language">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lang() ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <span id="userBox"></span>`;
  document.getElementById("langSel").onchange = e => { localStorage.setItem("lang", e.target.value); location.reload(); };
  applyI18n();
  renderUserBox();
}
function renderUserBox() {
  const box = document.getElementById("userBox");
  if (!box) return;
  if (!authReady) { box.innerHTML = ""; return; }
  if (user) {
    const name = escapeHtml(user.displayName || user.email || "");
    box.innerHTML = `<span class="who" title="${name}">${user.photoURL ? `<img src="${user.photoURL}" alt="${name}" referrerpolicy="no-referrer">` : ""}<span>${name}</span></span><button id="logoutBtn" class="hbtn">${t("logout")}</button>`;
    document.getElementById("logoutBtn").onclick = () => signOut(auth);
  } else {
    box.innerHTML = `<button id="loginBtn" class="hbtn primary"><span class="long">${t("login")}</span><span class="short">${t("login_short")}</span></button>`;
    document.getElementById("loginBtn").onclick = () =>
      signInWithPopup(auth, new GoogleAuthProvider()).catch(e => {
        if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") toast(t("login_fail") + " (" + e.code + ")");
      });
  }
}
export function toast(msg, ms = 4000) {
  let el = document.querySelector(".toast");
  if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = msg; requestAnimationFrame(() => el.classList.add("on"));
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), ms);
}
export function escapeHtml(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

/* ---------------- 유튜브 플레이어 + 시청 완료 감지 ---------------- */
let ytReady;
function loadYT() {
  if (!ytReady) ytReady = new Promise(res => {
    window.onYouTubeIframeAPIReady = () => res(window.YT);
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  });
  return ytReady;
}
// 영상 길이의 90% 이상을 보거나 끝까지 재생하면 '시청 완료'로 기록합니다.
export async function createPlayer(elementId, videoId, { autoplay = false } = {}) {
  const YT = await loadYT();
  let current = videoId, timer = null;
  const check = () => {
    try {
      const d = player.getDuration(), c = player.getCurrentTime();
      if (d > 0 && c / d >= 0.9) markWatched(current);
    } catch (e) {}
  };
  const player = new YT.Player(elementId, {
    host: "https://www.youtube-nocookie.com",
    videoId,
    playerVars: { autoplay: autoplay ? 1 : 0, rel: 0, hl: captionLang(), cc_lang_pref: captionLang(), cc_load_policy: 1 },
    events: {
      onStateChange: e => {
        if (e.data === YT.PlayerState.ENDED) markWatched(current);
        clearInterval(timer);
        if (e.data === YT.PlayerState.PLAYING) timer = setInterval(check, 5000);
      },
    },
  });
  return {
    load(id) { current = id; player.loadVideoById(id); },
    get videoId() { return current; },
  };
}

/* ---------------- Gemini 노트북(NotebookLM)으로 보내기 ----------------
   NotebookLM 에는 외부 사이트가 소스를 바로 넣어 주는 공개 기능이 없어서,
   영상 주소를 클립보드에 복사하고 NotebookLM 을 새 탭으로 연 뒤 붙여넣는 방법을 안내합니다. */
export function notebookBox(container, getVideoId) {
  container.innerHTML = `<button class="nb-btn" type="button">${t("nb_btn")}</button><p class="nb-msg muted" hidden></p>`;
  const msg = container.querySelector(".nb-msg");
  container.querySelector(".nb-btn").onclick = async () => {
    const url = "https://www.youtube.com/watch?v=" + getVideoId();
    window.open("https://notebooklm.google.com/", "_blank", "noopener");
    msg.hidden = false;
    try { await navigator.clipboard.writeText(url); msg.textContent = "✅ " + t("nb_toast"); }
    catch (e) { msg.innerHTML = t("nb_copyfail") + ` <input readonly value="${url}" onclick="this.select()" style="width:100%">`; }
  };
}
