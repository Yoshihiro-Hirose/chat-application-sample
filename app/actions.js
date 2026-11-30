"use server";
import { auth } from "../auth";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function chat(message) {
  if (!(await auth())) throw new Error("Unauthorized");
  const wait = 1 + Math.floor(Math.random() * 5); // 1〜5 秒
  const lines = [`「${message}」ですね！`, ...[1, 2, 3, 4, 5].map((n) => message + "!".repeat(n))];
  return new ReadableStream({
    async start(c) {
      c.enqueue(`${wait}秒待機します\n`);
      for (let i = 0; i < wait; i++) await sleep(1000), c.enqueue(".");
      for (const ch of `\n${lines.join("\n")}\nチャット完了`) await sleep(30), c.enqueue(ch);
      c.close();
    },
  });
}
