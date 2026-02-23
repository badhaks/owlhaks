// netlify/functions/get-list.js
// 공개 API: 전체 종목 목록 반환

import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  };

  try {
    const store = getStore("analyses");
    const { blobs } = await store.list();

    const items = await Promise.all(
      blobs.map(async (blob) => {
        try {
          const data = await store.get(blob.key, { type: "json" });
          // 목록에는 요약 정보만 반환 (raw 텍스트 제외)
          return {
            id: data.id,
            ticker: data.ticker,
            name: data.name,
            code: data.code,
            upside: data.upside,
            verdictType: data.verdictType,
            currentPrice: data.currentPrice,
            fairValue: data.fairValue,
            scenarios: data.scenarios,
            verdict: data.verdict || data.oneLineVerdict,
            savedAt: data.savedAt,
          };
        } catch (e) {
          return null;
        }
      })
    );

    const filtered = items
      .filter(Boolean)
      .sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));

    return new Response(JSON.stringify({ ok: true, data: filtered }), { headers });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: e.message }), {
      status: 500, headers,
    });
  }
};

export const config = { path: "/api/list" };
