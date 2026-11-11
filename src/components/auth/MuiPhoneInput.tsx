import { forwardRef } from "react";
import type { TextFieldProps } from "@mui/material";
import { TextField } from "@mui/material";

// This is component wrapper to wrapp "TextField"

// forwardRef: Using for custom component to access to DOM element
// Receive ref from PhoneInput and use ref to access to DOM element
const MuiPhoneInput = forwardRef<HTMLInputElement, TextFieldProps>(
  (props, ref) => {
    return (
      <TextField
        {...props}
        inputRef={ref} //Point to HTML element
        variant="outlined"
        size="small"
        fullWidth
      />
    );
  },
);

// Naming for MuiPhoneInput component
MuiPhoneInput.displayName = "MuiPhoneInput";

export default MuiPhoneInput;
