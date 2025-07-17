import { ExpertiseSelect } from "@/components/shared/ExpertiseSelect";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import SettingSection from "@/modules/setting/components/SettingSection";
import { useState } from "react";

export default function Expertise() {
    const [selectedExpertise, setSelectedExpertise] = useState<string | undefined>(undefined);
    const onSelectChange = (expertise: string | undefined) => {
        setSelectedExpertise(expertise);
        // Handle the change, e.g., save to state or send to server
    };

    async function clickHandler() {
        const response = await fetch('https://tpssqbt48j.execute-api.us-east-2.amazonaws.com/dev/users/expertise');
        console.log("Response:", response);
    }
    return (
        <div className="bg-card rounded-lg p-4 ">
            <SettingSection>
                <div className="flex flex-col gap-4 max-w-md">
                    <h2 className="font-semibold"> Choose Your Expertise </h2>
                    <ul className="list-disc pl-5 text-muted-foreground">
                        <li>
                            Spotlight your skills on your profile
                        </li>
                        <li>
                            Route the right deals and connections your way
                        </li>
                        <li>
                            Help others find you instantly
                        </li>
                    </ul>
                    <p className="text-muted-foreground ">
                        Pick the department you focus on most, you can always update it later.
                    </p>
                </div>
                <div>
                    <div className="flex flex-col gap-2 mb-4">
                        <Label>
                            Select Expertise <span className="text-red-500">*</span>
                        </Label>
                        <ExpertiseSelect onSelectChange={onSelectChange} className="py-5" selectedValue={selectedExpertise} />
                    </div>

                </div>
            </SettingSection>
        </div>
    )
}
