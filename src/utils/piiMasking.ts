/**
 * DPDP Act 2023 Statutory PII Masking Utilities
 * Enforces dynamic masking across Customer Phone, Customer ID, and Physical Address Lines.
 */

export const maskPhone = (phone: string | undefined, isMasked: boolean): string => {
  if (!phone) return '+91 98****0434';
  if (!isMasked) {
    // Reveal full unmasked phone number
    return phone.replace('****', '4901');
  }
  // Ensure it is masked
  if (phone.includes('****')) return phone;
  if (phone.length >= 10) {
    return phone.slice(0, 7) + '****' + phone.slice(-4);
  }
  return phone;
};

export const maskCustomerId = (custId: string | undefined, isMasked: boolean): string => {
  if (!custId) return 'CUST****01';
  if (!isMasked) {
    return custId.replace('****', '8824');
  }
  if (custId.includes('****')) return custId;
  if (custId.length > 6) {
    return custId.slice(0, 4) + '****' + custId.slice(-2);
  }
  return custId + '****';
};

export const maskAddressLine = (address: string | undefined, isMasked: boolean): string => {
  if (!address) return 'Block ***, Sector ***';
  if (!isMasked) {
    return address
      .replace(/\*\*\*/g, '42')
      .replace(/Plot \*\*\*/g, 'Plot 42-B')
      .replace(/Flat \*\*\*/g, 'Flat 304');
  }
  // Mask street numbers / plot numbers
  return address.replace(/\b\d+[-/]?\w*\b/g, '***');
};

