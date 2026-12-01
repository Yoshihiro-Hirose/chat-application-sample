"use server";
import { auth } from "../auth";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function chat(message) {
  if (!(await auth())) throw new Error("Unauthorized");
  const slow = Math.random() < 0.2; // 5 回に 1 回の確率で、全体で 10 秒かかる遅い応答にする
  const wait = slow ? 6 : 0; // 遅い応答: 6 秒待機 + 本文 4 秒 = 10 秒 / 通常: 待機なし
  const lines = [`「${message}」ですね！`, ...[1, 2, 3, 4, 5].map((n) => message + "!".repeat(n))];
  const chars = [...`${lines.join("\n")}\nチャット完了`];
  // 本文は 1 文字 30ms で返すが、長い入力でも 4 秒を超えないよう間隔を詰める（遅い応答ではちょうど 4 秒かける）
  const bodyMs = slow ? 4000 : Math.min(chars.length * 30, 4000);
  return new ReadableStream({
    async start(c) {
      if (wait) {
        c.enqueue(`${wait}秒待機します\n`);
        for (let i = 0; i < wait; i++) await sleep(1000), c.enqueue(".");
        c.enqueue("\n");
      }
      const t0 = Date.now();
      for (let i = 0; i < chars.length; i++) {
        const rest = t0 + ((i + 1) * bodyMs) / chars.length - Date.now(); // 開始時刻基準で待つので、タイマーの誤差が積み上がらない
        if (rest > 0) await sleep(rest);
        c.enqueue(chars[i]);
      }
      c.close();
    },
  });
}
