/** Build-time UI gate. Sending still requires the separate server-side switch and roles. */
export const postboxUiEnabled = process.env.NEXT_PUBLIC_BODYQUEST_POSTBOX === "1";
