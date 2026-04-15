declare const React: any;

const formatCurrency = (amount: number) => {
    return `$${(amount / 100).toFixed(2)}`;
};

export const Cart = () => {
    return <div>Total: {formatCurrency(5000)}</div>;
}
