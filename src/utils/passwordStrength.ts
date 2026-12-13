// Logic Password Strength
// 4 conditions
// Return number of true conditions
export function checkPasswordStrength(pass: string): number {
  return [
    //Length
    pass.length >= 6,
    // A->Z, a->z
    /[A-Z]/.test(pass) && /[a-z]/.test(pass),
    // 0->9
    /\d/.test(pass),
    // Speacial character
    /[^A-Za-z0-9]/.test(pass),
  ].filter(Boolean).length;
}
