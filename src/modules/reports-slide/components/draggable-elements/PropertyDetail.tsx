interface PropertyDetailProps {
    title: string;
    description: string;
    icon: React.ReactNode;
}

export function PropertyDetail({ title, description, icon }: PropertyDetailProps) {
  return (

    <div className="space-y-2 border border-border rounded-[0.5rem] p-2">
        <div className="flex items-center gap-2 text-sm text-gray-600">
            {icon}
            <span className="font-medium">{title}</span>
        </div>
        <p className="text-sm text-gray-800 pl-6">{description}</p>
    </div>
  )
}