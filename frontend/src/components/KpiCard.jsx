/**
 * Props:
 *   title  – label text
 *   value  – number or string to display
 *   icon   – emoji or any node
 *   color  – tailwind bg class, e.g. "bg-blue-500" (defaults to blue)
 */
export default function KpiCard({ title, value, icon, color = "bg-blue-500" }) {
  return (
    <div className="bg-white rounded shadow p-5 flex items-center gap-4">
      <div className={`${color} text-white text-2xl w-12 h-12 flex items-center justify-center rounded-full shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-800">
          {value ?? "—"}
        </p>
      </div>
    </div>
  );
}
