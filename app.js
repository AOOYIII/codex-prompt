const prompts = [
  {
    id: "deep-research",
    title: "深度研究拆解",
    category: "research",
    categoryLabel: "研究",
    description: "适合在开始调研前建立假设、证据与反例清单。",
    prompt:
      "你是一名严谨的研究分析师。请围绕「{主题}」先列出关键假设、可能反例、证据缺口和需要验证的问题，再给出一份结构化研究计划。",
    meta: "6 步框架",
  },
  {
    id: "code-review",
    title: "代码审查助手",
    category: "code",
    categoryLabel: "代码",
    description: "聚焦缺陷、边界条件、可维护性和测试遗漏。",
    prompt:
      "请以资深工程师的代码审查视角阅读以下变更。优先指出 bug、回归风险、安全问题和缺失测试，按严重程度排序，并给出具体文件/行号建议。",
    meta: "审查清单",
  },
  {
    id: "brief",
    title: "项目简报生成",
    category: "business",
    categoryLabel: "运营",
    description: "把零散上下文压缩成可转发的项目简报。",
    prompt:
      "请基于以下信息生成一份项目简报，包含背景、目标、当前进展、风险、下一步和需要决策的问题。语言简洁，面向跨职能团队。",
    meta: "团队同步",
  },
  {
    id: "writing-polish",
    title: "中文表达润色",
    category: "writing",
    categoryLabel: "写作",
    description: "保留原意，让文字更清楚、更有节奏。",
    prompt:
      "请润色以下中文文本。保持事实和语气不变，减少冗余，优化句子节奏，并给出 3 个可选标题。",
    meta: "3 个标题",
  },
  {
    id: "interview",
    title: "用户访谈追问",
    category: "research",
    categoryLabel: "研究",
    description: "从用户回答里挖出真实动机和场景细节。",
    prompt:
      "你是一名用户研究员。请根据受访者的回答生成追问，覆盖动机、触发场景、替代方案、情绪变化和决策过程。避免诱导性问题。",
    meta: "访谈可用",
  },
  {
    id: "learning-roadmap",
    title: "学习路线规划",
    category: "personal",
    categoryLabel: "个人",
    description: "把学习目标拆成阶段、练习和反馈闭环。",
    prompt:
      "请为「{学习目标}」设计一条 4 周学习路线。每周包含核心概念、练习任务、验收标准和复盘问题，并标注最容易踩坑的地方。",
    meta: "4 周计划",
  },
  {
    id: "prd",
    title: "产品需求梳理",
    category: "business",
    categoryLabel: "运营",
    description: "从想法进入可评审的需求结构。",
    prompt:
      "请把以下产品想法整理成 PRD 草案，包含目标用户、使用场景、核心流程、功能范围、非目标、指标、风险和开放问题。",
    meta: "PRD 草案",
  },
  {
    id: "debug-guide",
    title: "Bug 定位路径",
    category: "code",
    categoryLabel: "代码",
    description: "把模糊故障拆成可验证的排查步骤。",
    prompt:
      "请根据以下 bug 现象设计排查路径。先列出最可能原因，再给出验证顺序、需要查看的日志/状态、最小复现方式和修复后的回归测试。",
    meta: "排障流程",
  },
  {
    id: "weekly-review",
    title: "周复盘模板",
    category: "personal",
    categoryLabel: "个人",
    description: "把一周的忙碌整理成可行动的洞察。",
    prompt:
      "请帮我做一次周复盘：总结完成事项、未完成原因、关键收获、能量变化、下周优先级和一个需要停止做的动作。",
    meta: "个人管理",
  },
  {
    id: "launch-plan",
    title: "上线计划检查",
    category: "business",
    categoryLabel: "运营",
    description: "覆盖发布前后的沟通、指标和应急准备。",
    prompt:
      "请为以下功能制定上线计划，包含发布范围、时间线、依赖方、灰度策略、监控指标、回滚条件、对内对外沟通文案。",
    meta: "发布前",
  },
  {
    id: "explain-code",
    title: "代码解释器",
    category: "code",
    categoryLabel: "代码",
    description: "把复杂代码讲成结构、意图和风险。",
    prompt:
      "请解释以下代码：先概括它解决的问题，再说明主要流程、关键数据结构、隐含假设、潜在风险和可以改进的点。",
    meta: "新手友好",
  },
  {
    id: "outline",
    title: "长文大纲生成",
    category: "writing",
    categoryLabel: "写作",
    description: "快速得到有论证层次的内容骨架。",
    prompt:
      "请为「{主题}」生成一份长文大纲。要求包含核心观点、段落逻辑、关键例子、反方观点回应和结尾行动建议。",
    meta: "结构优先",
  },
];

const quickPrompts = {
  brief: "项目简报",
  review: "代码审查",
  learn: "学习路线",
};

const state = {
  filter: "all",
  query: "",
  favorites: new Set(JSON.parse(localStorage.getItem("promptFavorites") || "[]")),
};

const list = document.querySelector("#promptList");
const template = document.querySelector("#promptCardTemplate");
const searchInput = document.querySelector("#searchInput");
const visibleCount = document.querySelector("#visibleCount");
const toast = document.querySelector("#toast");

function saveFavorites() {
  localStorage.setItem("promptFavorites", JSON.stringify([...state.favorites]));
}

function getFilteredPrompts() {
  const query = state.query.trim().toLowerCase();
  return prompts.filter((item) => {
    const matchesFilter =
      state.filter === "all" ||
      item.category === state.filter ||
      (state.filter === "favorite" && state.favorites.has(item.id));
    const haystack = `${item.title} ${item.categoryLabel} ${item.description} ${item.prompt}`.toLowerCase();
    return matchesFilter && (!query || haystack.includes(query));
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 1600);
}

async function copyPrompt(prompt) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(prompt);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = prompt;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.append(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    showToast("已复制到剪贴板");
  } catch {
    showToast("复制失败，请手动选择文本");
  }
}

function renderPrompts() {
  const filtered = getFilteredPrompts();
  list.innerHTML = "";
  visibleCount.textContent = filtered.length;

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "没有匹配的 prompt，换个关键词试试。";
    list.append(empty);
    return;
  }

  filtered.forEach((item) => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.dataset.category = item.category;
    card.querySelector(".category-pill").textContent = item.categoryLabel;
    card.querySelector("h2").textContent = item.title;
    card.querySelector(".description").textContent = item.description;
    card.querySelector(".prompt-preview").textContent = item.prompt;
    card.querySelector(".meta").textContent = item.meta;

    const favoriteButton = card.querySelector(".favorite-button");
    const isFavorite = state.favorites.has(item.id);
    favoriteButton.classList.toggle("is-on", isFavorite);
    favoriteButton.textContent = isFavorite ? "★" : "☆";
    favoriteButton.addEventListener("click", () => {
      if (state.favorites.has(item.id)) {
        state.favorites.delete(item.id);
      } else {
        state.favorites.add(item.id);
      }
      saveFavorites();
      renderPrompts();
    });

    card.querySelector(".copy-button").addEventListener("click", () => copyPrompt(item.prompt));
    list.append(card);
  });
}

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelector(".chip.is-active").classList.remove("is-active");
    chip.classList.add("is-active");
    state.filter = chip.dataset.filter;
    renderPrompts();
  });
});

document.querySelectorAll(".quick-item").forEach((button) => {
  button.addEventListener("click", () => {
    state.query = quickPrompts[button.dataset.quick];
    searchInput.value = state.query;
    renderPrompts();
    document.querySelector("#collection").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderPrompts();
});

document.querySelector("#clearSearch").addEventListener("click", () => {
  state.query = "";
  searchInput.value = "";
  renderPrompts();
  searchInput.focus();
});

document.querySelector("#themeToggle").addEventListener("click", () => {
  const root = document.documentElement;
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = nextTheme;
  localStorage.setItem("promptTheme", nextTheme);
});

const savedTheme = localStorage.getItem("promptTheme");
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
}

renderPrompts();
