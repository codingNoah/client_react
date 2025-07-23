import { ExpertiseSelect } from "@/components/shared/ExpertiseSelect";
import { Label } from "@/components/ui/label";
import SettingSection from "@/modules/setting/components/SettingSection";
import { LeadGeneratorForm } from "@/modules/setting/components/expertice-forms/LeadGeneratorForm";
import { AcquisitionsForm } from "@/modules/setting/components/expertice-forms/AcquisitionsForm";
import { DispositionsForm } from "@/modules/setting/components/expertice-forms/DispositionsForm";
import { LenderForm } from "@/modules/setting/components/expertice-forms/LenderForm";
import { MlsAgentForm } from "@/modules/setting/components/expertice-forms/MlsAgentForm";
import { TransactionCoordinatorForm } from "@/modules/setting/components/expertice-forms/TransactionCoordinatorForm";
import { UnderwritingForm } from "@/modules/setting/components/expertice-forms/UnderwritingForm";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { Button } from "@/components/ui/button";
import {
  type TExpertiseSchema,
  expertiseSchema,
} from "@/lib/schema/experticeSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Form, FormField } from "@/components/ui/form";

export default function Expertise() {
  const form = useForm<TExpertiseSchema>({
    resolver: zodResolver(expertiseSchema),
    defaultValues: {
      selected_expertise: undefined,
      lead_generator: {},
      acquisition: {},
      disposition: {},
      lender: {},
      mls_agent: {},
      transaction_coordinator: {},
      underwriting: {},
    },
  });

  const onSubmit = async (data: TExpertiseSchema) => {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    console.log("Form Data Submitted:", data);
  };

  const selectedExpertise = form.watch("selected_expertise");
  return (
    <Form {...form}>
      {/* 2. The native <form> element handles the actual submission */}
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="bg-card flex flex-col gap-4 rounded-lg p-4"
      >
        <div className="bg-card flex flex-col gap-4 rounded-lg p-4">
          <SettingSection>
            <div className="flex max-w-md flex-col gap-4">
              <h2 className="font-semibold"> Choose Your Expertise </h2>
              <ul className="text-muted-foreground list-disc pl-5">
                <li>Spotlight your skills on your profile</li>
                <li>Route the right deals and connections your way</li>
                <li>Help others find you instantly</li>
              </ul>
              <p className="text-muted-foreground">
                Pick the department you focus on most, you can always update it
                later.
              </p>
            </div>
            <div>
              <FormField
                control={form.control}
                name="selected_expertise"
                render={({ field }) => (
                  <div className="mb-4 flex flex-col gap-2">
                    <Label>
                      Select Expertise <span className="text-red-500">*</span>
                    </Label>
                    <ExpertiseSelect
                      onSelectChange={field.onChange}
                      selectedValue={field.value}
                      className="py-5"
                    />
                  </div>
                )}
              />
            </div>
          </SettingSection>
          {(() => {
            if (!selectedExpertise) return null;
            switch (selectedExpertise) {
              case "lead_generator":
                return (
                  <LeadGeneratorForm
                    key="lead_generator"
                    control={form.control}
                  />
                );
              case "acquisition":
                return (
                  <AcquisitionsForm key="acquisition" control={form.control} />
                );
              case "disposition":
                return (
                  <DispositionsForm key="disposition" control={form.control} />
                );
              case "lender":
                return <LenderForm key="lender" control={form.control} />;
              case "mls_agent":
                return <MlsAgentForm key="mls_agent" control={form.control} />;
              case "transaction_coordinator":
                return (
                  <TransactionCoordinatorForm
                    key="transaction_coordinator"
                    control={form.control}
                  />
                );
              case "underwriting":
                return (
                  <UnderwritingForm key="underwriting" control={form.control} />
                );
              default:
                return null;
            }
          })()}
          <div className="ml-auto space-x-4">
            <Button variant="outline">Discard changes</Button>
            <LoadingButton
              type="submit"
              isLoading={form.formState.isSubmitting}
              loadingText="Saving"
            >
              Save changes
            </LoadingButton>
          </div>
        </div>
      </form>
    </Form>
  );
}
