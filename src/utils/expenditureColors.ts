const CATEGORY_COLORS: { [key: string]: string } = {
  'Family': '#E91E63',
  'HouseHold': '#4CAF50',
  'Vehicle Maintenance': '#607D8B',
  'Other': '#9E9E9E',
  'Utility & Bills': '#FF9800',
  'Home Maintenance': '#795548',
  'Transport': '#2196F3',
  'Fuel & Transportation': '#00BCD4',
  'Food': '#FF5722',
  'Shopping': '#9C27B0',
  'Gifts & Donations': '#E91E63',
};

export const getCategoryColor = (category: string): string => {
  return CATEGORY_COLORS[category] || '#757575';
};
