import { ExpertiseSelect } from "@/components/shared/ExpertiseSelect";
import { Label } from "@/components/ui/label";
import SettingSection from "@/modules/setting/components/SettingSection";
import { useState } from "react";
import { LeadGeneratorForm } from "@/modules/setting/components/expertice-forms/LeadGeneratorForm";
import { AcquisitionsForm } from "@/modules/setting/components/expertice-forms/AcquisitionsForm";
import { DispositionsForm } from "@/modules/setting/components/expertice-forms/DispositionsForm";
import { LenderForm } from "@/modules/setting/components/expertice-forms/LenderForm";
import { MlsAgentForm } from "@/modules/setting/components/expertice-forms/MlsAgentForm";
import { TransactionCoordinatorForm } from "@/modules/setting/components/expertice-forms/TransactionCoordinatorForm";
import { UnderwritingForm } from "@/modules/setting/components/expertice-forms/UnderwritingForm";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { Button } from "@/components/ui/button";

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
        <div className="bg-card rounded-lg flex flex-col gap-4 p-4 ">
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
            {(() => {
                if (!selectedExpertise) return null;
                switch (selectedExpertise) {
                    case "lead_generator":
                        return <LeadGeneratorForm key="lead_generator" />;
                    case "acquisition":
                        return <AcquisitionsForm key="acquisition" />;
                    case "disposition":
                        return <DispositionsForm key="disposition" />;
                    case "lender":
                        return <LenderForm key="lender" />;
                    case "mls_agent":
                        return <MlsAgentForm key="mls_agent" />;
                    case "transaction_coordinator":
                        return <TransactionCoordinatorForm key="transaction_coordinator" />;
                    case "underwriting":
                        return <UnderwritingForm key="underwriting" />;
                    default:
                        return null;
                }
            })()}

            <div className="ml-auto space-x-4">
                <Button variant="outline">
                    Discard changes
                </Button>
                <LoadingButton isLoading={false} loadingText="Saving">
                    Save changes
                </LoadingButton>
            </div>
        </div>
    )
}
