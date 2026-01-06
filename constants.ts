
export const PARKING_RATES = [
  { maxVehicles: 10, costPerHour: 50, minCost: 200 },
  { maxVehicles: 25, costPerHour: 65, minCost: 260 },
  { maxVehicles: 75, costPerHour: 75, minCost: 300 },
  { maxVehicles: 150, costPerHour: 125, minCost: 500 },
  { maxVehicles: 250, costPerHour: 165, minCost: 660 },
  { maxVehicles: Infinity, costPerHour: 190, minCost: 760 }
];

export const ADMIN_FEE_RULES = {
  SHORT_NOTICE: { days: 14, fee: 175 },
  URGENT_NOTICE: { days: 7, fee: 300 }
};
