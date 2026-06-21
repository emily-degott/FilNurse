export interface RegisterResponse {
  email: string;
  message: string;
  // Nur außerhalb von production gesetzt (siehe AuthService.register) —
  // erlaubt das Testen des Double-Opt-In-Flows ohne Terminal-/Mail-Zugriff.
  verificationToken?: string;
}
