import type { TextFieldProps } from "@mui/material";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import { useState } from "react";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";

// Omit: take all properties from TextFieldProps except "type", avoid passing "type" prop to TextField component
// TextFieldProps: TypeScript type contain all the props of TextField component
type PasswordFieldProps = Omit<TextFieldProps, "type">;

export default function PasswordField({
  slotProps,
  ...props
}: PasswordFieldProps) {
  // State
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      // slotProps: MUI prop that allows to customize the props of the internal components of a MUI component
      slotProps={{
        ...slotProps,
        input: {
          // Icon at the end of the input field
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                size="small"
                edge="end"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible((prev) => !prev)}
              >
                {visible ? (
                  <VisibilityOffOutlinedIcon fontSize="small" />
                ) : (
                  <VisibilityOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
