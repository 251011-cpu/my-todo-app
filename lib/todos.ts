
export type Todo = {
  id: number;
  title: string;
  dueDate: string;
  priority: "高" | "中" | "低";
  completed: boolean;
};

// 未完了のタスク数を数える
export function countRemaining(todos: Todo[]) {
  return todos.filter((todo) => !todo.completed).length;
}

// 完了したタスク数を数える
export function countDone(todos: Todo[]) {
  return todos.filter((todo) => todo.completed).length;
}

// タスク名が正しいか確認する
export function isValidTodoText(text: string) {
  const trimmed = text.trim();
  return trimmed.length > 0 && trimmed.length <= 50;
}

// タスクを絞り込む
export function filterTodos(
  todos: Todo[],
  filter: "すべて" | "未完了" | "完了済み"
) {
  if (filter === "未完了") {
    return todos.filter((todo) => !todo.completed);
  }

  if (filter === "完了済み") {
    return todos.filter((todo) => todo.completed);
  }

  return todos;
}

// 期限切れか確認する
export function isOverdue(todo: Todo, today: string) {
  if (!todo.dueDate || todo.completed) {
    return false;
  }

  return todo.dueDate < today;
}
