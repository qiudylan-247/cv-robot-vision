const STORAGE_KEY = "ai-workflow-board:v1";

const stages = [
  { id: "intake", title: "需求分析" },
  { id: "planning", title: "任务拆解" },
  { id: "execution", title: "Agent 执行" },
  { id: "review", title: "人工复核" },
  { id: "archive", title: "交付归档" }
];

const seedTasks = [
  {
    id: "task-brief",
    stage: "intake",
    title: "梳理业务目标与验收口径",
    owner: "产品负责人",
    output: "一页项目 Brief",
    description: "明确用户痛点、成功指标、输入资料和不可接受的失败结果。",
    note: ""
  },
  {
    id: "task-map",
    stage: "planning",
    title: "拆分 Agent 可执行任务",
    owner: "编排 Agent",
    output: "任务图与依赖顺序",
    description: "把需求拆成检索、生成、验证、汇总四类动作，并标记需要人工介入的位置。",
    note: "优先处理能独立验证的任务，降低返工成本。"
  },
  {
    id: "task-run",
    stage: "execution",
    title: "执行资料检索与草案生成",
    owner: "研究 Agent",
    output: "草案、引用、风险清单",
    description: "读取资料、产出第一版方案，并把不确定事实单独列出等待复核。",
    note: ""
  },
  {
    id: "task-check",
    stage: "review",
    title: "人工复核关键结论",
    owner: "项目 Reviewer",
    output: "通过或返修意见",
    description: "检查事实、边界、语气和交付格式，确认是否符合最初的验收口径。",
    note: "需要重点检查外部链接和时间敏感信息。"
  },
  {
    id: "task-pack",
    stage: "archive",
    title: "归档交付版本与经验",
    owner: "交付负责人",
    output: "最终包与复盘记录",
    description: "保存最终结果、关键提示词、复核记录和下一次可复用的流程模板。",
    note: ""
  }
];

let state = loadState();

const boardEl = document.querySelector("#board");
const metricTotalEl = document.querySelector("#metricTotal");
const metricDoneEl = document.querySelector("#metricDone");
const metricReviewEl = document.querySelector("#metricReview");
const detailTitleEl = document.querySelector("#detailTitle");
const detailDescriptionEl = document.querySelector("#detailDescription");
const detailStageEl = document.querySelector("#detailStage");
const detailOwnerEl = document.querySelector("#detailOwner");
const detailOutputEl = document.querySelector("#detailOutput");
const reviewNoteEl = document.querySelector("#reviewNote");
const advanceTaskEl = document.querySelector("#advanceTask");
const saveNoteEl = document.querySelector("#saveNote");
const resetBoardEl = document.querySelector("#resetBoard");

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { tasks: seedTasks, selectedId: seedTasks[0].id };
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.tasks)) {
      throw new Error("Invalid saved state");
    }

    return {
      tasks: parsed.tasks,
      selectedId: parsed.selectedId || parsed.tasks[0]?.id || seedTasks[0].id
    };
  } catch {
    return { tasks: seedTasks, selectedId: seedTasks[0].id };
  }
}

function saveState() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getSelectedTask() {
  return state.tasks.find((task) => task.id === state.selectedId) || null;
}

function getStageTitle(stageId) {
  return stages.find((stage) => stage.id === stageId)?.title || "-";
}

function getTagClass(stageId) {
  if (stageId === "review") return "review";
  if (stageId === "archive") return "done";
  return "";
}

function render() {
  renderMetrics();
  renderBoard();
  renderInspector();
}

function renderMetrics() {
  metricTotalEl.textContent = state.tasks.length;
  metricDoneEl.textContent = state.tasks.filter((task) => task.stage === "archive").length;
  metricReviewEl.textContent = state.tasks.filter((task) => task.stage === "review").length;
}

function renderBoard() {
  boardEl.innerHTML = "";

  stages.forEach((stage) => {
    const stageTasks = state.tasks.filter((task) => task.stage === stage.id);
    const stageEl = document.createElement("section");
    stageEl.className = "stage";
    stageEl.innerHTML = `
      <div class="stage-header">
        <h3 class="stage-title">${stage.title}</h3>
        <span class="stage-count">${stageTasks.length} tasks</span>
      </div>
      <div class="task-list"></div>
    `;

    const listEl = stageEl.querySelector(".task-list");
    stageTasks.forEach((task) => {
      const taskEl = document.createElement("button");
      taskEl.type = "button";
      taskEl.className = `task${task.id === state.selectedId ? " is-selected" : ""}`;
      taskEl.setAttribute("aria-pressed", task.id === state.selectedId ? "true" : "false");
      taskEl.innerHTML = `
        <p class="task-title">${task.title}</p>
        <div class="task-meta">
          <span class="tag ${getTagClass(task.stage)}">${stage.title}</span>
          <span class="tag">${task.owner}</span>
        </div>
      `;
      taskEl.addEventListener("click", () => {
        state.selectedId = task.id;
        saveState();
        render();
      });
      listEl.append(taskEl);
    });

    boardEl.append(stageEl);
  });
}

function renderInspector() {
  const task = getSelectedTask();
  if (!task) {
    detailTitleEl.textContent = "选择一个任务";
    detailDescriptionEl.textContent = "点击看板中的任务，可以查看目标、负责人、产出和人工复核备注。";
    detailStageEl.textContent = "-";
    detailOwnerEl.textContent = "-";
    detailOutputEl.textContent = "-";
    reviewNoteEl.value = "";
    reviewNoteEl.disabled = true;
    advanceTaskEl.disabled = true;
    saveNoteEl.disabled = true;
    return;
  }

  detailTitleEl.textContent = task.title;
  detailDescriptionEl.textContent = task.description;
  detailStageEl.textContent = getStageTitle(task.stage);
  detailOwnerEl.textContent = task.owner;
  detailOutputEl.textContent = task.output;
  reviewNoteEl.value = task.note || "";
  reviewNoteEl.disabled = false;
  saveNoteEl.disabled = false;
  advanceTaskEl.disabled = task.stage === stages[stages.length - 1].id;
  advanceTaskEl.textContent =
    task.stage === stages[stages.length - 1].id ? "已完成归档" : "推进到下一阶段";
}

function advanceSelectedTask() {
  const task = getSelectedTask();
  if (!task) return;

  const currentIndex = stages.findIndex((stage) => stage.id === task.stage);
  const nextStage = stages[currentIndex + 1];
  if (!nextStage) return;

  task.stage = nextStage.id;
  saveState();
  render();
}

function saveSelectedNote() {
  const task = getSelectedTask();
  if (!task) return;

  task.note = reviewNoteEl.value.trim();
  saveState();
  render();
}

function resetBoard() {
  state = {
    tasks: seedTasks.map((task) => ({ ...task })),
    selectedId: seedTasks[0].id
  };
  saveState();
  render();
}

advanceTaskEl.addEventListener("click", advanceSelectedTask);
saveNoteEl.addEventListener("click", saveSelectedNote);
resetBoardEl.addEventListener("click", resetBoard);

render();
