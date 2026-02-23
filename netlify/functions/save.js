// netlify/functions/save.js
// 관리자 전용 API: 분석 저장 (비밀번호 검증)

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

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "POST only" }), {
      status: 405, headers,
    });
  }

  try {
    const body = await req.json();
    const { password, data } = body;

    // 환경변수에서 비밀번호 확인
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
    if (!ADMIN_PASSWORD) {
      return new Response(
        JSON.stringify({ ok: false, error: "서버 설정 오류: ADMIN_PASSWORD 환경변수 미설정" }),
        { status: 500, headers }
      );
    }

    if (password !== ADMIN_PASSWORD) {
      return new Response(JSON.stringify({ ok: false, error: "비밀번호가 틀렸습니다" }), {
        status: 401, headers,
      });
    }

    if (!data || !data.ticker) {
      return new Response(JSON.stringify({ ok: false, error: "데이터 오류" }), {
        status: 400, headers,
      });
    }

    const store = getStore("analyses");
    await store.setJSON(data.id, data);

    return new Response(JSON.stringify({ ok: true, id: data.id }), { headers });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: e.message }), {
      status: 500, headers,
    });
  }
};

export const config = { path: "/api/save" };
