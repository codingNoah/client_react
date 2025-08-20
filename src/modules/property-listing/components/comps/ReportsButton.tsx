import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { usePageModal } from "../../context/PropertyModalContext";
import { useTheme } from "@/components/theme-provider";

type Props = {
    subjectId: string;
}

// Reports button component
const ReportsButton = ({ subjectId }: Props) => {
    const { openModal } = usePageModal();
    const { theme } = useTheme();
    const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    const themeClasses = {
        buttonBg: isDarkMode ? 'bg-gray-800' : 'bg-surface-2',
        buttonHover: isDarkMode ? 'hover:bg-gray-700 text-gray-100' : 'hover:bg-gray-100 text-gray-900',
    }
    
    return (
        <Button
            key="reports-button"
            variant="ghost"
            size="sm"
            onClick={() => openModal("report-data-review", { propertyId: subjectId })}
            className={`flex items-center gap-2 px-3 h-[38px] ${themeClasses.buttonBg} text-sm font-medium text-gray-600 ${themeClasses.buttonHover} rounded-lg transition-colors`}
        >
            <FileText className="h-4 w-4" />
            Reports
        </Button>
    )
};

export default ReportsButton;