import type { RuntimeServices } from "@campaign/component-sdk";
import type { Prize } from "../types/prize";

const PLACEHOLDER: Prize[] = ["A", "B", "C", "D", "E", "F", "G", "H"].map(
  (s, i) => ({ id: i + 1, name: `P${s}` }),
);

export async function loadPrizes(
  request: RuntimeServices["request"],
  rewardActivityId: string,
  mode: "runtime" | "preview",
): Promise<Prize[]> {
  try {
    return await request<Prize[]>("/api/v1/runtime/activity/rewardConfigList", {
      method: "POST",
      body: JSON.stringify({ rewardActivityId }),
    });
  } catch {
    return mode === "runtime" ? [] : PLACEHOLDER;
  }
}
