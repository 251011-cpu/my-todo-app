
"use client";

import { useState, useEffect } from "react";

type Task = {
  id: number;
  title: string;
  dueDate: string;
  priority: "高" | "中" | "低";
  completed: boolean;
};

type Filter = "すべて" | "未完了" | "完了済み";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("中");
  const [filter, setFilter] = useState<Filter>("すべて");

  const [weather, setWeather] = useState("");
  const [temperature, setTemperature] = useState<number | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);

  useEffect(() => {
    async function fetchWeather(latitude: number, longitude: number) {
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`
        );

        if (!response.ok) {
          throw new Error("天気の取得に失敗しました");
        }

        const data = await response.json();

        const weatherCodes: Record<number, string> = {
          0: "快晴 ☀️",
          1: "晴れ 🌤️",
          2: "一部くもり ⛅",
          3: "くもり ☁️",
          45: "霧 🌫️",
          48: "霧 🌫️",
          51: "霧雨 🌦️",
          53: "霧雨 🌦️",
          55: "霧雨 🌧️",
          61: "小雨 🌧️",
          63: "雨 🌧️",
          65: "大雨 ☔",
          71: "小雪 ❄️",
          73: "雪 ❄️",
          75: "大雪 ⛄",
          80: "にわか雨 🌦️",
          81: "にわか雨 🌧️",
          82: "強いにわか雨 ☔",
          95: "雷雨 ⚡",
        };

        setWeather(
          weatherCodes[data.current.weather_code] ?? "天気情報なし"
        );
        setTemperature(data.current.temperature_2m);
      } catch (error) {
        console.error(error);
        setWeather("天気を取得できませんでした");
      } finally {
        setWeatherLoading(false);
      }
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeather(
          position.coords.latitude,
          position.coords.longitude
        );
      },
      () => {
        setWeather("位置情報を取得できませんでした");
        setWeatherLoading(false);
      }
    );
  }, []);

  const completedCount = tasks.filter((task) => task.completed).length;
  const remainingCount = tasks.length - completedCount;
  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedCount / tasks.length) * 100);

  const filteredTasks = tasks.filter((task) => {
    if (filter === "未完了") return !task.completed;
    if (filter === "完了済み") return task.completed;
    return true;
  });

  function addTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) return;

    const newTask: Task = {
      id: Date.now(),
      title: title.trim(),
      dueDate,
      priority,
      completed: false,
    };

    setTasks((prev) => [...prev, newTask]);
    setTitle("");
    setDueDate("");
    setPriority("中");
  }

  function toggleTask(id: number) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  function deleteTask(id: number) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function deleteCompleted() {
    setTasks((prev) => prev.filter((task) => !task.completed));
  }

  function getPriorityColor(priority: Task["priority"]) {
    if (priority === "高") return "bg-red-100 text-red-600";
    if (priority === "中") return "bg-amber-100 text-amber-700";
    return "bg-blue-100 text-blue-600";
  }

  function formatDate(date: string) {
    if (!date) return "期限なし";

    const [year, month, day] = date.split("-");
    return `${year}/${month}/${day}`;
  }

  function isOverdue(task: Task) {
    if (!task.dueDate || task.completed) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(`${task.dueDate}T00:00:00`);
    return due < today;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-10 text-gray-800 sm:px-8">
      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <header className="mb-8">
          <p className="mb-2 text-sm font-semibold tracking-widest text-indigo-500">
            MY DAILY PLANNER
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            My Tasks
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            今日やることを整理して、一つずつ進めよう。
          </p>
        </header>

        {/* Today's Weather */}
        <section className="mb-6 rounded-2xl bg-sky-600 p-6 text-white shadow-sm">
          <p className="mb-3 text-sm font-semibold text-sky-200">
            TODAY&apos;S WEATHER
          </p>

          {weatherLoading ? (
            <p className="text-sm">天気を読み込み中...</p>
          ) : (
            <>
              <p className="text-2xl font-bold">
                {weather}
              </p>
              {temperature !== null && (
                <p className="mt-2 text-lg">
                  現在の気温：{temperature}℃
                </p>
              )}
            </>
          )}
        </section>

        {/* Progress */}
        <section className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">タスクの達成率</p>
              <p className="mt-1 text-3xl font-bold text-indigo-600">
                {progress}%
              </p>
            </div>
            <div className="text-right text-sm text-gray-500">
              <p>全 {tasks.length} 件</p>
              <p>残り {remainingCount} 件</p>
            </div>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-2xl font-bold">{tasks.length}</p>
              <p className="mt-1 text-xs text-gray-500">すべて</p>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3">
              <p className="text-2xl font-bold text-indigo-600">
                {remainingCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">未完了</p>
            </div>
            <div className="rounded-xl bg-green-50 p-3">
              <p className="text-2xl font-bold text-green-600">
                {completedCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">完了</p>
            </div>
          </div>
        </section>

        {/* Add Task */}
        <section className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold">新しいタスクを追加</h2>

          <form onSubmit={addTask} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                タスク名
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例：レポートを提出する"
                maxLength={50}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  期限日
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  優先度
                </label>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as Task["priority"])
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-indigo-400"
                >
                  <option value="高">高</option>
                  <option value="中">中</option>
                  <option value="低">低</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              ＋ タスクを追加
            </button>
          </form>
        </section>

        {/* Task List */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">タスク一覧</h2>

            <div className="flex gap-2">
              {(["すべて", "未完了", "完了済み"] as Filter[]).map(
                (item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                      filter === item
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-3">
            {filteredTasks.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-3xl">📝</p>
                <p className="mt-3 font-medium text-gray-500">
                  {tasks.length === 0
                    ? "タスクはまだありません"
                    : "該当するタスクはありません"}
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  新しいタスクを追加してみよう！
                </p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 rounded-xl border p-4 transition ${
                    task.completed
                      ? "border-gray-100 bg-gray-50"
                      : "border-gray-100 bg-white"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="h-5 w-5 shrink-0 cursor-pointer accent-indigo-600"
                    aria-label={`${task.title}を完了にする`}
                  />

                  <div className="min-w-0 flex-1">
                    <p
                      className={`break-words font-medium ${
                        task.completed
                          ? "text-gray-400 line-through"
                          : "text-gray-800"
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-gray-400">
                        期限：{formatDate(task.dueDate)}
                      </span>

                      {isOverdue(task) && (
                        <span className="text-xs font-semibold text-red-500">
                          期限切れ
                        </span>
                      )}

                      <span
                        className={`rounded-md px-2 py-1 text-xs font-medium ${getPriorityColor(
                          task.priority
                        )}`}
                      >
                        優先度：{task.priority}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteTask(task.id)}
                    aria-label={`${task.title}を削除`}
                    className="shrink-0 rounded-lg px-3 py-2 text-sm text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                  >
                    削除
                  </button>
                </div>
              ))
            )}
          </div>

          {completedCount > 0 && (
            <div className="mt-5 border-t border-gray-100 pt-4 text-right">
              <button
                onClick={deleteCompleted}
                className="text-sm text-gray-400 transition hover:text-red-500"
              >
                完了したタスクを一括削除
              </button>
            </div>
          )}
        </section>

        <footer className="mt-8 text-center text-xs text-gray-400">
          My Tasks - Make every day count.
        </footer>
      </div>
    </main>
  );
}
