export function PreviewSection({
  title,
  value,
}: {
  title: string;
  value?: string | number;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-muted-foreground">{title}</span>
      <span>{value}</span>
    </div>
  );
}
