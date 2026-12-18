
export function validateCheckout(form) {
  const errors = {};

  if (form.name.trim().length < 2) {
    errors.name = "Enter your full name";
  }

  if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
    errors.phone = "Enter a valid 10-digit mobile number";
  }

  if (
    form.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
  ) {
    errors.email = "Enter a valid email address";
  }

  if (form.line1.trim().length < 5) {
    errors.line1 = "Enter your complete address";
  }

  if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) {
    errors.pincode = "Enter a valid 6-digit PIN code";
  }

  if (form.city.trim().length < 2) {
    errors.city = "Enter your city";
  }

  if (form.state.trim().length < 2) {
    errors.state = "Select your state";
  }

  return errors;
}
