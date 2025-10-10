/**
 * Unified Revenue Calculation Service
 * This service ensures all components use the same revenue calculation logic
 */

interface Trip {
  id: string;
  status?: string;
  revenueProcessed?: boolean;
  isClosed?: boolean;
  finalAmount?: string | number;
  totalRevenue?: string | number;
  billingHire?: string | number;
  totalAmount?: string | number;
  customerTotalAmount?: string | number;
  revenue?: string | number;
  finalSettlement?: string | number;
  netAmount?: string | number;
  closedDate?: string | Date;
  completedDate?: string | Date;
  endDate?: string | Date;
  date?: string | Date;
  createdAt?: string | Date;
  startDate?: string | Date;
  updatedAt?: string | Date;
  tripId?: string;
  [key: string]: any;
}

interface RevenueCalculationResult {
  totalRevenue: number;
  eligibleTrips: number;
  ineligibleTrips: number;
  debugInfo?: {
    statusBreakdown: { [status: string]: number };
    revenueSourceBreakdown: { [source: string]: number };
  };
}

interface PeriodRevenueData {
  daily: number;
  weekly: number;
  monthly: number;
  yearly: number;
}

export class RevenueCalculationService {
  
  /**
   * Main revenue calculation method - used by all components
   * Only includes COMPLETED trips that have been properly closed and have revenue processed
   */
  static calculateTotalRevenue(trips: Trip[], includeDebug = false): RevenueCalculationResult {
    let totalRevenue = 0;
    let eligibleTrips = 0;
    let ineligibleTrips = 0;
    
    const statusBreakdown: { [status: string]: number } = {};
    const revenueSourceBreakdown: { [source: string]: number } = {};
    
    console.log('💰 Starting unified revenue calculation...');
    console.log(`📊 Total trips to process: ${trips.length}`);
    
    trips.forEach((trip, index) => {
      const tripStatus = (trip.status || '').toUpperCase().trim();
      
      // Track status breakdown
      statusBreakdown[tripStatus] = (statusBreakdown[tripStatus] || 0) + 1;
      
      // CRITICAL: Only include COMPLETED trips
      if (tripStatus !== 'COMPLETED') {
        ineligibleTrips++;
        console.log(`⏭️ Trip ${index + 1} (${trip.tripId || trip.id}) - Status: ${tripStatus} - SKIPPED (not COMPLETED)`);
        return;
      }
      
      // CRITICAL: Must have revenue processed or be formally closed
      const hasRevenueProcessed = trip.revenueProcessed === true || trip.isClosed === true;
      if (!hasRevenueProcessed) {
        ineligibleTrips++;
        console.log(`💸 Trip ${index + 1} (${trip.tripId || trip.id}) - COMPLETED but no revenue processed - SKIPPED`);
        return;
      }
      
      // Extract revenue amount using priority order
      const revenueAmount = this.extractRevenueAmount(trip);
      
      if (revenueAmount <= 0) {
        ineligibleTrips++;
        console.log(`❌ Trip ${index + 1} (${trip.tripId || trip.id}) - COMPLETED but no valid revenue amount - SKIPPED`);
        return;
      }
      
      // Trip is eligible - add to total
      totalRevenue += revenueAmount;
      eligibleTrips++;
      
      // Track revenue source for debugging
      const source = this.getRevenueSource(trip);
      revenueSourceBreakdown[source] = (revenueSourceBreakdown[source] || 0) + revenueAmount;
      
      console.log(`✅ Trip ${index + 1} (${trip.tripId || trip.id}) - Added ₹${revenueAmount.toLocaleString('en-IN')} from ${source}`);
    });
    
    const result: RevenueCalculationResult = {
      totalRevenue,
      eligibleTrips,
      ineligibleTrips
    };
    
    if (includeDebug) {
      result.debugInfo = {
        statusBreakdown,
        revenueSourceBreakdown
      };
    }
    
    console.log('💰 Revenue Calculation Complete:', {
      totalRevenue: `₹${totalRevenue.toLocaleString('en-IN')}`,
      eligibleTrips,
      ineligibleTrips,
      totalTrips: trips.length,
      successRate: `${((eligibleTrips / trips.length) * 100).toFixed(1)}%`
    });
    
    return result;
  }
  
  /**
   * Calculate revenue for different time periods
   */
  static calculatePeriodRevenue(trips: Trip[], targetDate = new Date()): PeriodRevenueData {
    const today = new Date(targetDate);
    const revenue: PeriodRevenueData = { daily: 0, weekly: 0, monthly: 0, yearly: 0 };
    
    console.log('📅 Calculating period revenue for:', today.toLocaleDateString());
    
    // Filter to only eligible trips first
    const eligibleTrips = trips.filter(trip => {
      const tripStatus = (trip.status || '').toUpperCase().trim();
      const hasRevenueProcessed = trip.revenueProcessed === true || trip.isClosed === true;
      return tripStatus === 'COMPLETED' && hasRevenueProcessed;
    });
    
    console.log(`🎯 Eligible trips for period calculation: ${eligibleTrips.length} out of ${trips.length}`);
    
    eligibleTrips.forEach((trip, index) => {
      const revenueAmount = this.extractRevenueAmount(trip);
      if (revenueAmount <= 0) return;
      
      // Get trip completion/closure date
      const tripDate = this.getTripDate(trip);
      if (!tripDate || isNaN(tripDate.getTime())) {
        console.log(`❌ Trip ${index + 1} - Invalid date`);
        return;
      }
      
      // Daily revenue (same day)
      if (this.isSameDay(tripDate, today)) {
        revenue.daily += revenueAmount;
      }
      
      // Weekly revenue (last 7 days)
      if (this.isWithinDays(tripDate, today, 7)) {
        revenue.weekly += revenueAmount;
      }
      
      // Monthly revenue (same month and year)
      if (this.isSameMonth(tripDate, today)) {
        revenue.monthly += revenueAmount;
      }
      
      // Yearly revenue (same year)
      if (this.isSameYear(tripDate, today)) {
        revenue.yearly += revenueAmount;
      }
    });
    
    console.log('📊 Period Revenue Results:', {
      daily: `₹${revenue.daily.toLocaleString('en-IN')}`,
      weekly: `₹${revenue.weekly.toLocaleString('en-IN')}`,
      monthly: `₹${revenue.monthly.toLocaleString('en-IN')}`,
      yearly: `₹${revenue.yearly.toLocaleString('en-IN')}`
    });
    
    return revenue;
  }
  
  /**
   * Extract revenue amount from trip using priority order
   */
  private static extractRevenueAmount(trip: Trip): number {
    const revenueFields = [
      'finalAmount',      // Highest priority - final settled amount
      'totalRevenue',     // Second priority - calculated total
      'billingHire',      // Third priority - billing amount
      'totalAmount',      // Fourth priority - general total
      'customerTotalAmount', // Fifth priority - customer payment
      'revenue',          // Sixth priority - general revenue
      'finalSettlement',  // Seventh priority - settlement amount
      'netAmount'         // Lowest priority - net amount
    ];
    
    for (const field of revenueFields) {
      const value = trip[field];
      if (value) {
        const cleanAmount = value.toString()
          .replace(/[₹,\s]/g, "")  // Remove currency symbols, commas, spaces
          .replace(/[^0-9.-]/g, ""); // Keep only numbers, dots, and minus
        
        const amount = parseFloat(cleanAmount) || 0;
        if (amount > 0) {
          return amount;
        }
      }
    }
    
    return 0;
  }
  
  /**
   * Get the source field name for revenue amount (for debugging)
   */
  private static getRevenueSource(trip: Trip): string {
    const revenueFields = [
      'finalAmount', 'totalRevenue', 'billingHire', 'totalAmount',
      'customerTotalAmount', 'revenue', 'finalSettlement', 'netAmount'
    ];
    
    for (const field of revenueFields) {
      const value = trip[field];
      if (value) {
        const amount = parseFloat(value.toString().replace(/[₹,\s]/g, "").replace(/[^0-9.-]/g, "")) || 0;
        if (amount > 0) {
          return field;
        }
      }
    }
    
    return 'unknown';
  }
  
  /**
   * Get trip date using priority order
   */
  private static getTripDate(trip: Trip): Date | null {
    const dateFields = [
      'closedDate',      // Highest priority - when trip was closed
      'completedDate',   // Second priority - when trip was completed
      'endDate',         // Third priority - planned end date
      'date',            // Fourth priority - general date
      'createdAt',       // Fifth priority - creation date
      'startDate',       // Sixth priority - start date
      'updatedAt'        // Lowest priority - last update
    ];
    
    for (const field of dateFields) {
      const value = trip[field];
      if (value) {
        const date = new Date(value);
        if (!isNaN(date.getTime())) {
          return date;
        }
      }
    }
    
    return null;
  }
  
  /**
   * Check if two dates are the same day
   */
  private static isSameDay(date1: Date, date2: Date): boolean {
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  }
  
  /**
   * Check if date1 is within specified days of date2
   */
  private static isWithinDays(date1: Date, date2: Date, days: number): boolean {
    const startDate = new Date(date2);
    startDate.setDate(date2.getDate() - days);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(date2);
    endDate.setHours(23, 59, 59, 999);
    
    return date1 >= startDate && date1 <= endDate;
  }
  
  /**
   * Check if two dates are in the same month and year
   */
  private static isSameMonth(date1: Date, date2: Date): boolean {
    return date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  }
  
  /**
   * Check if two dates are in the same year
   */
  private static isSameYear(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear();
  }
  
  /**
   * Get trip statistics for dashboard
   */
  static getTripStatistics(trips: Trip[]): {
    totalTrips: number;
    completedTrips: number;
    ongoingTrips: number;
    revenueEligibleTrips: number;
  } {
    const totalTrips = trips.length;
    
    const completedTrips = trips.filter(trip => {
      const tripStatus = (trip.status || '').toUpperCase().trim();
      return tripStatus === 'COMPLETED' && trip.isClosed === true;
    }).length;
    
    const ongoingTrips = trips.filter(trip => {
      const tripStatus = (trip.status || '').toUpperCase().trim();
      
      // Exclude closed trips
      if (trip.isClosed === true) return false;
      
      // Exclude cancelled trips
      if (tripStatus === 'CANCELLED') return false;
      
      // Include active statuses
      const activeStatuses = ['CREATE', 'INTRANSIT', 'LOADED', 'DELIVERED'];
      return activeStatuses.includes(tripStatus);
    }).length;
    
    const revenueEligibleTrips = trips.filter(trip => {
      const tripStatus = (trip.status || '').toUpperCase().trim();
      const hasRevenueProcessed = trip.revenueProcessed === true || trip.isClosed === true;
      const hasValidAmount = this.extractRevenueAmount(trip) > 0;
      
      return tripStatus === 'COMPLETED' && hasRevenueProcessed && hasValidAmount;
    }).length;
    
    return {
      totalTrips,
      completedTrips,
      ongoingTrips,
      revenueEligibleTrips
    };
  }
}

export default RevenueCalculationService;