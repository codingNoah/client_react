/* eslint-disable react-refresh/only-export-components */
import React from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { buildMergedSchema } from "./buyboxWizardSchemas";
import type { MergedFormData } from "./buyboxWizardSchemas";
import type { BuyboxMode, OpenBuyboxConfig } from "./types";

export const WizardStepIds = {
  CONTACT: "CONTACT",
  LOCATIONS: "LOCATIONS",
  CRITERIA: "CRITERIA",
} as const;
export type WizardStepId = (typeof WizardStepIds)[keyof typeof WizardStepIds];

export interface StepConfig {
  id: WizardStepId;
  label: string;
  fieldPaths: string[]; // For validation trigger
}

function buildSteps(mode: BuyboxMode): StepConfig[] {
  if (mode === "NEW_BUYER") {
    return [
      {
        id: WizardStepIds.CONTACT,
        label: "Contact",
        fieldPaths: [
          "contactSection.firstName",
          "contactSection.lastName",
          "contactSection.email",
          "contactSection.phoneNo",
        ],
      },
      {
        id: WizardStepIds.LOCATIONS,
        label: "Locations",
        fieldPaths: ["locationSection.locations"],
      },
      {
        id: WizardStepIds.CRITERIA,
        label: "Buy Box",
        fieldPaths: ["buyboxSection"],
      },
    ];
  }
  return [
    {
      id: WizardStepIds.LOCATIONS,
      label: "Locations",
      fieldPaths: ["locationSection.locations"],
    },
    {
      id: WizardStepIds.CRITERIA,
      label: "Buy Box",
      fieldPaths: ["buyboxSection"],
    },
  ];
}

interface WizardContextValue {
  steps: StepConfig[];
  active: StepConfig;
  index: number;
  goNext(): Promise<void>;
  goPrev(): void;
  goTo(id: WizardStepId): void;
  submit(): Promise<void>;
  isLast: boolean;
  config: OpenBuyboxConfig;
  form: ReturnType<typeof useForm>;
}

export const WizardContext = React.createContext<
  WizardContextValue | undefined
>(undefined);

export const BuyboxWizardProvider: React.FC<{
  config: OpenBuyboxConfig;
  children: React.ReactNode;
}> = ({ config, children }) => {
  const schema = React.useMemo(
    () => buildMergedSchema(config.mode),
    [config.mode],
  );
  const steps = React.useMemo(() => buildSteps(config.mode), [config.mode]);

  const defaultValues = React.useMemo(() => {
    const baseBuybox = {
      dealType: "cash",
      propertyType: "single-family",
      priceMin: undefined,
      priceMax: undefined,
      entryFeeMin: undefined,
      entryFeeMax: undefined,
      maxEntryFeePercent: undefined,
      cashOnCashPercent: undefined,
      yearBuiltMin: undefined,
      yearBuiltMax: undefined,
      bedsMin: undefined,
      bedsMax: undefined,
      bathsMin: undefined,
      bathsMax: undefined,
      propertySqftMin: undefined,
      propertySqftMax: undefined,
      lotSizeSqftMin: undefined,
      lotSizeSqftMax: undefined,
      rehabLevels: [],
      exitStrategies: [],
      hoa: "any",
      occupancy: "any",
      conditions: {
        fireDamaged: false,
        floodDamaged: false,
        solarPanels: false,
        swimmingPool: false,
        floodZone: false,
        foundationIssues: false,
      },
    };
    const base: any = {
      locationSection: {
        locations: config.preloadBuybox?.locationSection?.locations ?? [],
      },
      buyboxSection: {
        ...baseBuybox,
        ...(config.preloadBuybox?.buyboxSection || {}),
      },
    };
    if (config.mode === "NEW_BUYER") {
      base.contactSection = {
        firstName: "",
        lastName: "",
        email: "",
        phoneNo: "",
      };
    }
    return base;
  }, [config]);

  const form = useForm({
    mode: "onSubmit",
    defaultValues,
    resolver: zodResolver(schema) as any,
  });

  const [index, setIndex] = React.useState(0);
  const active = steps[index];
  const isLast = index === steps.length - 1;

  const goNext = React.useCallback(async () => {
    // Validation disabled temporarily per request
    if (!isLast) setIndex((i) => i + 1);
  }, [isLast]);

  const goPrev = React.useCallback(
    () => setIndex((i) => Math.max(0, i - 1)),
    [],
  );
  const goTo = React.useCallback(
    (id: WizardStepId) => {
      const idx = steps.findIndex((s) => s.id === id);
      if (idx !== -1) setIndex(idx);
    },
    [steps],
  );

  const submit = React.useCallback(async () => {
    // Skip validation, submit raw values
    const values = form.getValues() as MergedFormData;
    config.onComplete?.({ mode: config.mode, data: values });
  }, [form, config]);

  const value: WizardContextValue = {
    steps,
    active,
    index,
    goNext,
    goPrev,
    goTo,
    submit,
    isLast,
    config,
    form,
  };

  return (
    <WizardContext.Provider value={value}>
      <FormProvider {...form}>{children}</FormProvider>
    </WizardContext.Provider>
  );
};

export const useBuyboxWizard = () => {
  const ctx = React.useContext(WizardContext);
  if (!ctx)
    throw new Error("useBuyboxWizard must be used within BuyboxWizardProvider");
  return ctx;
};
