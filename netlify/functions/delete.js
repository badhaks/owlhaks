// netlify/functions/delete.js
// 관리자 전용 API: 분석 삭제

import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (req.method === "OPTIONS") {
    return new Response("", { status: 200, headers });
  }

  try {
    const { password, id } = await req.json();
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

    if (password !== ADMIN_PASSWORD) {
      return new Response(JSON.stringify({ ok: false, error: "비밀번호 오류" }), {
        status: 401, headers,
      });
    }

    const store = getStore("analyses");
    await store.delete(id);

    return new Response(JSON.stringify({ ok: true }), { headers });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: e.message }), {
      status: 500, headers,
    });
  }
};

export const config = { path: "/api/delete" };
