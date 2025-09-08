import React from "react";

export default function TitlePreview({ title }: { title: string }) {
  return (
    <div className="mb-4 flex w-full items-center gap-2">
      <h3 className="font-semibold">{title}</h3>
      <div className="bg-muted-foreground/20 h-[1px] flex-1" />
    </div>
  );
}
