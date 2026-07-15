export const LEASE_TERM_OPTIONS = [12, 18, 24, 36, 48, 60, 72].map((m) => ({
  code: String(m),
  name: `${m} งวด (${m / 12} ปี)`,
}));
