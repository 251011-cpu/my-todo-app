
import {
  countRemaining,
  countDone,
  isValidTodoText,
  filterTodos,
  isOverdue,
  Todo,
} from "./todos";

const sampleTodos: Todo[] = [
  {
    id: 1,
    title: "課題を提出する",
    dueDate: "2026-12-20",
    priority: "高",
    completed: false,
  },
  {
    id: 2,
    title: "買い物に行く",
    dueDate: "2026-12-25",
    priority: "中",
    completed: true,
  },
  {
    id: 3,
    title: "部屋を掃除する",
    dueDate: "",
    priority: "低",
    completed: false,
  },
];

describe("TODOアプリのテスト", () => {
  test("未完了タスクの数を数えられる", () => {
    expect(countRemaining(sampleTodos)).toBe(2);
  });

  test("完了タスクの数を数えられる", () => {
    expect(countDone(sampleTodos)).toBe(1);
  });

  test("空白だけのタスク名は無効になる", () => {
    expect(isValidTodoText("   ")).toBe(false);
  });

  test("50文字以内のタスク名は有効になる", () => {
    expect(isValidTodoText("課題を提出する")).toBe(true);
  });

  test("51文字以上のタスク名は無効になる", () => {
    expect(isValidTodoText("あ".repeat(51))).toBe(false);
  });

  test("未完了タスクだけを絞り込める", () => {
    expect(filterTodos(sampleTodos, "未完了")).toHaveLength(2);
  });

  test("完了済みタスクだけを絞り込める", () => {
    expect(filterTodos(sampleTodos, "完了済み")).toHaveLength(1);
  });

  test("すべてのタスクを表示できる", () => {
    expect(filterTodos(sampleTodos, "すべて")).toHaveLength(3);
  });

  test("期限切れのタスクを判定できる", () => {
    expect(isOverdue(sampleTodos[0], "2026-12-23")).toBe(true);
  });

  test("完了済みのタスクは期限切れにならない", () => {
    expect(isOverdue(sampleTodos[1], "2026-12-30")).toBe(false);
  });
});
