import { setDragData } from "../dnd/payload";

interface DocumentItemProps {
  label: string; // category label (e.g., Mortgage Statement)
  fileName: string; // display name
  s3Key?: string; // key to form the export link
  icon?: React.ReactNode;
  linkBase?: string; // base URL prefix
  thumbnail?: string;
}

export function DocumentItem({ label, fileName, s3Key, icon, linkBase, thumbnail }: DocumentItemProps) {
  const handleDragStart = (e: React.DragEvent) => {
    const base = linkBase || (import.meta as any).env?.VITE_API_BASE_URL;
    const hyperlink = s3Key ? `${base}${s3Key}` : undefined;
    setDragData(e, {
      kind: 'element',
      element: {
        type: 'text',
        isLabelValuePair: true,
        pairLabel: label,
        pairValue: `${label}.pdf`,
        hyperlink: hyperlink || '',
        defaultSize: { width: 0.52, height: 0.1 },
        defaultStyle: {
          fontFamily: 'Inter',
          fontSize: 22,
          color: '#2563EB', 
        },
      },
    });
  };

  return (
    <div
      className="flex border border-border rounded-[0.5rem] p-2 cursor-grab active:cursor-grabbing select-none"
      draggable
      onDragStart={handleDragStart}
      title="Drag to canvas"
    >
      <div className="flex flex-col gap-2 flex-1">
        <div className="flex items-center gap-2 text-sm text-foreground">
            {icon}
            <span className="font-medium">{label}</span>
        </div>
        <p className="text-sm text-foreground pl-6">{label}.pdf</p>
      </div>

      <img src={thumbnail} alt={label} className="object-cover h-full w-[20%] border border-border self-end" />
    </div>
  );
}

