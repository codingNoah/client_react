import React from "react";
import { useFormContext } from "react-hook-form";
import { FormInput } from "@/components/shared/form_state/FormInput";

export const ContactStep: React.FC = () => {
  const { control } = useFormContext();
  return (
    <div className="grid max-w-xl gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormInput
          control={control}
          name="contactSection.firstName"
          label="First Name"
          placeholder="First Name"
        />
        <FormInput
          control={control}
          name="contactSection.lastName"
          label="Last Name"
          placeholder="Last Name"
        />
      </div>
      <FormInput
        control={control}
        name="contactSection.email"
        label="Email"
        placeholder="Email"
      />
      <FormInput
        control={control}
        name="contactSection.phoneNo"
        label="Phone"
        placeholder="Phone"
      />
    </div>
  );
};
