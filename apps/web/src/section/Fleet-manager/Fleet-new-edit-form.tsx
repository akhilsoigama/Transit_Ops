import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import RHFFormField from "../../components/hook-form/RHFFormFiled";
import RHFDropDown from "../../components/hook-form/RHFDropDown";
import RHFCheckbox from "../../components/hook-form/RHFCheckbox";
import { createFleetManagerSchema } from "../../schemas/fleet-manager.schema";

type FleetManagerFormData = z.infer<typeof createFleetManagerSchema>;


const countryOptions = [
  { value: "us", label: "United States" },
  { value: "uk", label: "United Kingdom" },
  { value: "ca", label: "Canada" },
  { value: "au", label: "Australia" },
  { value: "in", label: "India" },
  { value: "de", label: "Germany" },
  { value: "fr", label: "France" },
  { value: "jp", label: "Japan" },
];

const stateOptions = [
  { value: "ny", label: "New York" },
  { value: "ca", label: "California" },
  { value: "tx", label: "Texas" },
  { value: "fl", label: "Florida" },
  { value: "il", label: "Illinois" },
  { value: "pa", label: "Pennsylvania" },
  { value: "oh", label: "Ohio" },
  { value: "ga", label: "Georgia" },
];

const FleetCreateEditForm = () => {
  const formMethods = useForm<FleetManagerFormData>({
    resolver: zodResolver(createFleetManagerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      phoneNumber: "",
      address: "",
      city: "",
      state: "",
      country: "",
      isActive: true, // Now explicitly set to boolean
    },
  });

  const { handleSubmit } = formMethods;

  const onSubmit = (data: FleetManagerFormData) => {
    console.log("Form Data:", data);
  };

  return (
    <FormProvider {...formMethods}>
      <div className="min-h-screen px-3 py-4 sm:px-4 sm:py-6 md:px-6">
        <div className="mx-auto max-w-full rounded-xl border p-4 sm:p-5 md:p-6 bg-white border-slate-200">
          <h1 className="text-3xl font-semibold text-slate-950/70">
            Fleet Manager Create
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <RHFFormField
                name="fullName"
                label="Full Name"
                placeholder="Enter full name"
                required
              />

              <RHFFormField
                name="email"
                type="email"
                label="Email"
                placeholder="Enter email address"
                required
              />

              <RHFFormField
                name="password"
                type="password"
                label="Password"
                placeholder="Enter password (min 8 characters)"
                required
              />

              <RHFFormField
                type="number"
                name="phoneNumber"
                label="Phone Number"
                placeholder="Enter phone number"
                required
              />

              <RHFFormField
                name="address"
                label="Address"
                placeholder="Enter address"
                required
              />

              <RHFFormField
                name="city"
                label="City"
                placeholder="Enter city"
                required
              />

              <RHFDropDown
                name="state"
                label="State"
                options={stateOptions}
                placeholder="Select state"
                required
              />

              <RHFDropDown
                name="country"
                label="Country"
                options={countryOptions}
                placeholder="Select country"
                required
              />

            </div>

            <div className="mt-5">
              <RHFCheckbox name="isActive" label="Active" />
            </div>

            <div className="mt-8 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => formMethods.reset()}
                className="flex items-center px-4 py-2 border rounded-lg text-sm font-medium text-slate-700 bg-white border-slate-200 hover:bg-slate-50"
              >
                Reset
              </button>

              <button
                type="submit"
                className="px-4 flex items-center justify-center py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap bg-slate-800/80 text-white hover:bg-slate-800 shadow-sm"
              >
                Create Fleet Manager
              </button>
            </div>
          </form>
        </div>
      </div>
    </FormProvider>
  );
};

export default FleetCreateEditForm;