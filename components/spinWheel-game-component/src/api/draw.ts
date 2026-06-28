import type { RuntimeServices } from "@campaign/component-sdk";

export async function draw(
  request: RuntimeServices["request"],
  rewardActivityId: string,
  mode: "runtime" | "preview",
): Promise<number> {
  try {
    const { prizeId } = await request<{ prizeId: number }>(
      "/api/v1/runtime/activity/draw",
      { method: "POST", body: JSON.stringify({ rewardActivityId }) },
    );
    return prizeId;
  } catch (err) {
    if (mode !== "runtime") return Math.floor(Math.random() * 8) + 1;
    throw err;
  }
}
