export const formatVND = (price) => {
  return parseFloat(price || 0).toLocaleString() + ' VND';
};

export const formatVNDShort = (price) => {
  return parseFloat(price || 0).toLocaleString() + 'đ';
};
