import { VOUCHER_TYPES } from "../lib/constants";

export const calculateDiscount = ({ originalPrice, voucher }) => {
  if (!voucher) {
    return { discountAmount: 0, finalPrice: originalPrice };
  }

  let discount = 0;
  if (voucher.type === VOUCHER_TYPES.FIXED) {
    discount = voucher.value;
  } else if (voucher.type === VOUCHER_TYPES.PERCENT) {
    discount = (originalPrice * voucher.value) / 100;
  }

  if (voucher.maxDiscount && voucher.maxDiscount > 0) {
    discount = Math.min(discount, voucher.maxDiscount);
  }

  discount = Math.max(0, Math.min(discount, originalPrice));

  return {
    discountAmount: Math.round(discount),
    finalPrice: Math.max(0, Math.round(originalPrice - discount)),
  };
};
