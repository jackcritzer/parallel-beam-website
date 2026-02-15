export function formatMoney(
    amount: string | number,
    currencyCode: string,
    locale: string = "en-US"
) {
    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currencyCode,
    }).format(Number(amount));
}
