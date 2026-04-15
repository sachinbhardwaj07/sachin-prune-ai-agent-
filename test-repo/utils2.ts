export const formatCurrencyUSD = (amt: number) => {
    return `$${(amt / 100).toFixed(2)}`;
};

