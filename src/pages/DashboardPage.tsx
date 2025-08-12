import { FormInput } from "@/components/shared/FormInput";
import { FormMultiSelect } from "@/components/shared/FormMultiSelect";
import { FormSelect } from "@/components/shared/FormSelect";
import { MultiSelect, type OptionType } from "@/components/shared/MultiSelect";
import { Card } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Wrapper } from "@/modules/buybox/ui/Wrapper";
import DefaultPropertyCard from "@/modules/properties-view/components/DefaultPropertyCard";
import PropertyBaseCard from "@/modules/properties-view/components/PropertyBaseCard";
import { PropertyViewLayout } from "@/modules/properties-view/PropertyViewLayout";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
const mockOptions: OptionType[] = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
  { value: "angular", label: "Angular" },
];

const FRAMEWORK_OPTIONS: OptionType[] = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
  { value: "angular", label: "Angular" },
  { value: "solid", label: "Solid.js" },
  { value: "qwik", label: "Qwik" },
];
const projectFormSchema = z.object({
  projectName: z.string().min(1, { message: "Project name is required." }),
  projectType: z.string({ required_error: "Project type is required." }),
  frameworks: z
    .array(z.string())
    .min(2, { message: "Please select at least two frameworks." }),
});

const PROJECT_TYPE_OPTIONS: OptionType[] = [
  { value: "frontend", label: "Front-End Application" },
  { value: "backend", label: "Back-End Service" },
  { value: "fullstack", label: "Full-Stack Project" },
];
type ProjectFormValues = z.infer<typeof projectFormSchema>;

function DashboardPage() {
  const [selected, setSelected] = useState<string[]>(["react"]);
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      projectName: "",
      frameworks: [],
      // It's good practice to set a default for the single select, even if it's undefined
      projectType: undefined,
    },
  });
  return (
    <div>
      <div className="w-fit">
        <MultiSelect
          options={mockOptions}
          selected={selected}
          onChange={setSelected}
          placeholder="Select frameworks"
        />

        <Form {...form}>
          {/* Project Name Field */}
          <FormInput
            control={form.control}
            name="projectName"
            inputType="currency"
            label="Project Name"
            placeholder="Enter project name"
          />

          {/* === Single-Select Component Usage === */}
          <FormSelect
            control={form.control}
            name="projectType"
            label="Project Type"
            placeholder="Select a project type"
            options={PROJECT_TYPE_OPTIONS}
          />

          <FormMultiSelect
            control={form.control}
            name="frameworks"
            label="Frameworks"
            options={FRAMEWORK_OPTIONS}
            placeholder="Select frameworks..."
            collapseSelections={true} // Using the new prop here
          />
        </Form>
      </div>
    </div>
  );
}

export default DashboardPage;
