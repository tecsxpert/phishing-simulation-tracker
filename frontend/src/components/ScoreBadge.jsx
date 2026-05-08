/**
 * Risk score badge: 0–100
 *   0–39  → green  (low risk)
 *   40–69 → yellow (medium risk)
 *   70–100→ red    (high risk)
 */
export default function ScoreBadge({ score }) {
  const s = Number(score);

  const { bg, label } =
    s >= 70 ? { bg: "bg-red-500",    label: "High" }   :
    s >= 40 ? { bg: "bg-yellow-500", label: "Medium" } :
              { bg: "bg-green-500",  label: "Low" };

  return (
    <span className={`${bg} text-white text-sm font-medium px-3 py-1 rounded-full`}>
      {label} ({s})
    </span>
  );
}
