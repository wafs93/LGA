export const naira = (n: number) =>
  n >= 1e12 ? `₦${(n / 1e12).toFixed(2)} trillion` : n >= 1e9 ? `₦${(n / 1e9).toFixed(2)} billion` : `₦${(n / 1e6).toFixed(1)} million`
export const nairaShort = (n: number) =>
  n >= 1e12 ? `₦${(n / 1e12).toFixed(2)}tn` : n >= 1e9 ? `₦${(n / 1e9).toFixed(1)}bn` : `₦${Math.round(n / 1e6)}m`
export const percent = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(1)}%`
