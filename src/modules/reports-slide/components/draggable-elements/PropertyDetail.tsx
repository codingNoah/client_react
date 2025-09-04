import { setDragData } from "../dnd/payload";

interface PropertyDetailProps {
  title: string;
  description: string | number | undefined;
  icon: React.ReactNode;
  binding?: string;
}

export function PropertyDetail({ title, description, icon, binding }: PropertyDetailProps) {
  const handleDragStart = (e: React.DragEvent) => {
    
    const valueText = String(description ?? '—');
    setDragData(e, {
      kind: 'element',
      element: {
        type: 'text',
        isLabelValuePair: true,
        pairLabel: title,
        pairValue: valueText,
        pairValueBinding: binding,
        defaultSize: { width: 0.38, height: 0.08 },
        
        defaultStyle: {
          fontFamily: 'poppins',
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
      <div className="flex items-center gap-2 text-sm text-gray-600">
        {icon}
        <span className="font-medium">{title}</span>
      </div>
      <p className="text-sm text-gray-800 pl-6">{description}</p>
    </div>
  );
}