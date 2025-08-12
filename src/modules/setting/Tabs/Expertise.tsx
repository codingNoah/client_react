"use client";

import { ExpertiseSelect } from "@/components/shared/ExpertiseSelect";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { Button } from "@/components/ui/button";
import { Form, FormField } from "@/components/ui/form";
import { appToast } from "@/lib/appToast";
import {
  type TExpertiseSchema,
  expertiseSchema,
} from "@/lib/schema/experticeSchema";
import SettingSection from "@/modules/setting/components/SettingSection";
import { AcquisitionsForm } from "@/modules/setting/components/expertice-forms/AcquisitionsForm";
import { DispositionsForm } from "@/modules/setting/components/expertice-forms/DispositionsForm";
import { LeadGeneratorForm } from "@/modules/setting/components/expertice-forms/LeadGeneratorForm";
import { LenderForm } from "@/modules/setting/components/expertice-forms/LenderForm";
import { MlsAgentForm } from "@/modules/setting/components/expertice-forms/MlsAgentForm";
import { TransactionCoordinatorForm } from "@/modules/setting/components/expertice-forms/TransactionCoordinatorForm";
import { UnderwritingForm } from "@/modules/setting/components/expertice-forms/UnderwritingForm";
import {
  useGetExpertiseQuery,
  useUpdateExpertiseMutation,
} from "@/redux/api/user/userApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { QueryResource } from "@/components/shared/QueryResource";
import type { ApiResponse } from "@/redux/api/type";

// --- Main Parent Component ---
// This component's job is to fetch data and handle the loading state.
export default function Expertise() {
  return (
    <QueryResource<
      // API response type must match the RTK Query hook's response
      ApiResponse<{ expertise?: TExpertiseSchema } | null>,
      // Selected type the form consumes
      TExpertiseSchema
    >
      mode="form"
      useQuery={useGetExpertiseQuery}
      // Map nullable API data to undefined for the consumer
      select={(api) => api.data?.expertise ?? undefined}
      component={ExpertiseForm}
      fallbackWhenEmpty={{ selected_expertise: "" }}
      loading={
        <div className="bg-card flex flex-col gap-6 rounded-lg p-4">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      }
      error={({ refetch }) => (
        <div className="p-4">
          Failed to load.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => refetch?.()}
          >
            Retry
          </button>
        </div>
      )}
    />
  );
}

// --- Form Child Component ---
// This component contains all the form logic and UI.
// It is "born" with the correct initial data, so no useEffect is needed.
function ExpertiseForm({ initialData }: { initialData?: TExpertiseSchema }) {
  const [updateExpertise, { isLoading: isUpdatingExpertise }] =
    useUpdateExpertiseMutation();

  const form = useForm<TExpertiseSchema>({
    resolver: zodResolver(expertiseSchema),
    // The form is initialized with the data passed down as props.
    // This ensures that from the very first render, all fields are
    // "controlled" and have the correct values.
    defaultValues:
      initialData || {
        selected_expertise: undefined,
      } ||
      {},
  });

  async function onSubmit(values: TExpertiseSchema) {
    // Use .unwrap() for clean promise-based error handling
    await updateExpertise(values)
      .unwrap()
      .then(() => {
        appToast.success("Expertise updated successfully.");
      })
      .catch((err) => {
        console.error("Failed to update expertise:", err);
        appToast.error("Failed to update expertise. Please try again later.");
      });
  }

  const selectedExpertise = form.watch("selected_expertise");
  const isSaving = form.formState.isSubmitting || isUpdatingExpertise;

  return (
    <Form {...form}>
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
                render={({ field, fieldState: { error } }) => (
                  <div className="mb-4 flex flex-col gap-2">
                    <Label>
                      Select Expertise <span className="text-red-500">*</span>
                    </Label>
                    <ExpertiseSelect
                      onSelectChange={field.onChange}
                      selectedValue={field.value}
                      className="py-5"
                    />
                    {error && (
                      <p className="text-destructive text-sm font-medium">
                        {error.message}
                      </p>
                    )}
                  </div>
                )}
              />
            </div>
          </SettingSection>

          {/* This conditional rendering remains the same */}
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
            <Button
              variant="outline"
              type="button"
              // The discard button now correctly resets to the initial data
              // that this specific form instance was created with.
              onClick={() => form.reset(initialData)}
            >
              Discard changes
            </Button>
            <LoadingButton
              type="submit"
              isLoading={isSaving}
              loadingText="Saving changes..."
            >
              Save Changes
            </LoadingButton>
          </div>
        </div>
      </form>
    </Form>
  );
}
