// TENURE's hero scene: every holder of an example coin is a ring that closes over 24 hours (src/brand/scenes/Rings.tsx).
// A simulation of the rule, labelled as one, driven by the same streakMult() the holder board uses.

import Rings from "./scenes/Rings";
import "./tenure.css";

export default function CustomVisual({ className = "" }: { className?: string }) {
  return <Rings className={className} />;
}
