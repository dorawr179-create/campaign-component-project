import { useEffect, useState } from "react";
import { useRuntimeContext, error } from "@campaign/component-sdk";
import type { PropertyError } from "@campaign/component-sdk";
import type { Cell } from "./types/cell";
import type { Prize } from "./types/prize";
import { loadPrizes } from "./api/reward-config";
import { draw } from "./api/draw";
import { Grid } from "./components/grid";
import { ResultModal } from "./components/result-modal";

export interface SpinWheelProps {
  rewardActivityId: string;
  buttonText: string;
  cells: Cell[];
}

export default function SpinWheel({ rewardActivityId, buttonText, cells }: SpinWheelProps) {
  const { services, mode } = useRuntimeContext();
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [resultName, setResultName] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    let active = true;
    loadPrizes(services.request, rewardActivityId, mode).then((p) => active && setPrizes(p));
    return () => {
      active = false;
    };
  }, [services, rewardActivityId, mode]);

  async function onSpin() {
    if (spinning) return;
    setSpinning(true);
    setModalVisible(false);
    let prizeId: number;
    try {
      prizeId = await draw(services.request, rewardActivityId, mode);
    } catch {
      setSpinning(false);
      return;
    }
    const landPerim = prizeId >= 1 && prizeId <= 8 ? prizeId - 1 : Math.floor(Math.random() * 8);
    const won = prizes.find((p) => p.id === prizeId);
    const wonName = won ? won.name : String(prizeId);
    const totalSteps = 8 * 3 + landPerim;
    let cumulative = 0;
    for (let step = 0; step <= totalSteps; step++) {
      const s = step;
      const delay = cumulative;
      setTimeout(() => {
        setHighlight(s % 8);
        if (s >= totalSteps) {
          setResultName(wonName);
          setModalVisible(true);
          setSpinning(false);
          services.track({ name: "spin", payload: { rewardActivityId, prizeId } });
        }
      }, delay);
      if (step < totalSteps) {
        const remaining = totalSteps - step;
        cumulative += remaining <= 8 ? 90 + (8 - remaining) * 35 : 80;
      }
    }
  }

  return (
    <>
      <Grid cells={cells} buttonText={buttonText} highlight={highlight} disabled={spinning} onSpin={onSpin} />
      <ResultModal visible={modalVisible} name={resultName} onClose={() => setModalVisible(false)} />
    </>
  );
}

export function validateProperties(props: SpinWheelProps): PropertyError[] {
  const errors: PropertyError[] = [];
  if (!props.rewardActivityId) errors.push(error("rewardActivityId", "rewardActivityId is required"));
  if (!props.buttonText) errors.push(error("buttonText", "buttonText is required"));
  return errors;
}
