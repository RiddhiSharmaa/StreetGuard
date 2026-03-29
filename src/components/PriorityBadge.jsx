const config = {
  urgent: { label: "URGENT", bg: "bg-red-100", text: "text-red-700" },
  medium: { label: "MEDIUM", bg: "bg-amber-100", text: "text-amber-700" },
  low: { label: "LOW", bg: "bg-green-100", text: "text-green-700" },
};

function PriorityBadge({ priority = "medium", size = "sm" }) {
  const entry = config[priority] || config.medium;
  const classes = size === "lg" ? "px-4 py-2 text-sm" : "px-2.5 py-1 text-[12px]";

  return (
    <span className={`${entry.bg} ${entry.text} inline-flex rounded-full font-semibold tracking-wide ${classes}`}>
      {entry.label}
    </span>
  );
}

export default PriorityBadge;
