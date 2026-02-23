// netlify/functions/get-one.js
// 공개 API: 특정 종목 상세 반환

import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  };

  const url = new URL(req.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return new Response(JSON.stringify({ ok: false, error: "id 파라미터 필요" }), {
      status: 400, headers,
    });
  }

  try {
    const store = getStore("analyses");
    const data = await store.get(id, { type: "json" });

    if (!data) {
      return new Response(JSON.stringify({ ok: false, error: "not found" }), {
        status: 404, headers,
      });
    }

    return new Response(JSON.stringify({ ok: true, data }), { headers });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: e.message }), {
      status: 500, headers,
    });
  }
};

export const config = { path: "/api/get" };
