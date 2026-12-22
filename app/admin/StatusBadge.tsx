import { statusColors, statusLabels, type Status } from "./requests";

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColors[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
