// Money is kept in whole cents (1099 = $10.99) so adding prices never gives results like 19.999999.

const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

// 10.99 -> 1099
export const toCents = (dollars) => Math.round(dollars * 100)

// 1099 -> "$10.99"
export const formatMoney = (cents) => USD.format(cents / 100)