
export interface ParkingCalculation {
  baseParkingFee: number;
  adminFee: number;
  total: number;
  tierUsed: {
    maxVehicles: number;
    costPerHour: number;
    minCost: number;
  };
  noticeDays: number;
  isMinimumApplied: boolean;
}

export interface ParkingState {
  vehicles: number;
  hours: number;
  eventDate: string;
}

// Added EventType and AIAssistantResponse to resolve import errors in geminiService.ts
export type EventType = string;

export interface AIAssistantResponse {
  suggestions: {
    id: string;
    category: string;
    label: string;
    amount: number;
    isEstimated?: boolean;
  }[];
  advice: string;
  totalEstimated: number;
}
