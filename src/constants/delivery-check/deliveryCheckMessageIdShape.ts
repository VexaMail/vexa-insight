/** `<local@domain>` with a single `@` and no whitespace; captures the local part. */
export const deliveryCheckMessageIdShape = /^<([^<>@\s]+)@[^<>@\s]+>$/
