export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function formatPercent(value, decimals = 1) {
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}