import ReiHeader from "@/modules/rei-directory/components/ReiHeader";
import UserTables from "@/modules/rei-directory/components/UserTables";

export function ReiDirectory(){
    return(
        <div className="flex flex-col gap-4">
            <ReiHeader />
            <UserTables />
        </div>

    )
}