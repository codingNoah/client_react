import { setDragData } from "../dnd/payload";

interface DealStructureItemProps {
  label: string;
  value: string | number | undefined;
  binding: string | undefined;
  icon?: React.ReactNode;
  weight?: "500" | "600" | "700";
}

export function DealStructureItem({ label, value, binding, icon, weight = "600" }: DealStructureItemProps) {
  const handleDragStart = (e: React.DragEvent) => {
    const valueText = String(value ?? "—");
    setDragData(e, {
      kind: "element",
      element: {
        type: "text",
        isLabelValuePair: true,
        pairLabel: label,
        pairValue: valueText,
        pairValueBinding: binding,
        defaultSize: { width: 0.5, height: 0.08 },
        defaultStyle: {
          fontFamily: "Inter",
          fontWeight: weight,
          fontSize: 24,
        },
      },
    });
  };

  return (
    <div
      className="space-y-2 border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none"
      draggable
      onDragStart={handleDragStart}
      title="Drag to canvas"
    >
      <div className="flex items-start  gap-2  text-sm">
        <span className="flex items-center">
          {icon}
        </span>
        <div className="flex flex-col gap-2">
          <span className="text-gray-600 self-start">{label}:</span>
          <span className="font-medium self-start">{value}</span>
        </div>
      </div>
    </div>
  );
}

