
const states = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

function Field({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  ...props
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium mb-1"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-lg border px-3 py-3
          outline-none focus:ring-1 focus:ring-green-700
          ${error ? "border-red-500" : "border-gray-300"}`}
        {...props}
      />

      {error && (
        <p className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function CheckoutForm({
  form,
  setForm,
  errors,
  disabled,
}) {
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const fieldProps = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    error: errors[name],
  });

  return (
    <fieldset disabled={disabled} className="space-y-6">
      <section className="rounded-xl border bg-white p-5 space-y-4">
        <h2 className="text-xl font-semibold">
          Contact details
        </h2>

        <Field
          label="Full name *"
          autoComplete="name"
          maxLength={100}
          {...fieldProps("name")}
        />

        <Field
          label="Mobile number *"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          {...fieldProps("phone")}
        />

        <Field
          label="Email address (optional)"
          type="email"
          autoComplete="email"
          {...fieldProps("email")}
        />
      </section>

      <section className="rounded-xl border bg-white p-5 space-y-4">
        <h2 className="text-xl font-semibold">
          Shipping address
        </h2>

        <Field
          label="House number, street and locality *"
          autoComplete="address-line1"
          maxLength={200}
          {...fieldProps("line1")}
        />

        <Field
          label="Landmark (optional)"
          autoComplete="address-line2"
          maxLength={200}
          {...fieldProps("line2")}
        />

        <Field
          label="PIN code *"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          {...fieldProps("pincode")}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="City *"
            autoComplete="address-level2"
            maxLength={100}
            {...fieldProps("city")}
          />

          <div>
            <label
              htmlFor="state"
              className="block text-sm font-medium mb-1"
            >
              State *
            </label>

            <select
              id="state"
              name="state"
              value={form.state}
              onChange={handleChange}
              autoComplete="address-level1"
              className="w-full rounded-lg border border-gray-300 px-3 py-3"
            >
              <option value="">Select state</option>

              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>

            {errors.state && (
              <p className="text-xs text-red-600 mt-1">
                {errors.state}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Country
          </label>

          <input
            value="India"
            readOnly
            className="w-full rounded-lg border bg-gray-100 px-3 py-3"
          />
        </div>
      </section>

      <section className="rounded-xl border bg-white p-5">
        <label
          htmlFor="notes"
          className="block font-medium mb-2"
        >
          Order notes (optional)
        </label>

        <textarea
          id="notes"
          name="notes"
          value={form.notes}
          onChange={handleChange}
          maxLength={500}
          rows={3}
          placeholder="Special delivery instructions"
          className="w-full rounded-lg border p-3"
        />
      </section>
    </fieldset>
  );
}
