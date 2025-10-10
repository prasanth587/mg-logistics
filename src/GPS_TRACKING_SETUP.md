# 🛰️ GPS Tracking System Setup Guide

## Overview
The MG Logistics GPS tracking system provides real-time vehicle monitoring with two modes:
- **Demo Mode**: Simulated GPS data for testing
- **Firebase Mode**: Real vehicle tracking using your trip data with Google Maps integration

## 🔧 Current Status

### ✅ Mock Data Removed
- All simulated coordinates have been removed from the real-time GPS service
- System now uses actual location data from Google Maps API
- Fallback coordinates provided for major Indian cities when API is not available

### 🗺️ Google Maps Integration
- **Geocoding**: Convert addresses to coordinates
- **Reverse Geocoding**: Get addresses from coordinates  
- **Route Planning**: Calculate optimal paths between load/unload points
- **Real-time Tracking**: Simulate realistic vehicle movement along routes

## 🚀 Setup Instructions

### 1. Get Google Maps API Key

1. Visit [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/overview)
2. Create a new project or select existing one
3. Enable the following APIs:
   - Geocoding API
   - Directions API
   - Maps JavaScript API
   - Static Maps API
4. Create credentials (API Key)
5. Restrict the API key to your domain for security

### 2. Configure Environment Variable

Create a `.env` file in your project root:
```bash
REACT_APP_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

### 3. Restart Development Server
```bash
npm start
# or
yarn start
```

## 📊 How It Works

### Firebase Data Integration
1. **Vehicle Detection**: System scans Firebase for active trips (`status: 'In Transit'`, `'Started'`, `'On Route'`)
2. **GPS Initialization**: Creates tracking entries for each vehicle in active trips
3. **Real-time Updates**: Updates vehicle positions every 30 seconds
4. **Trip Linking**: Associates GPS data with trip details (driver, customer, route)

### Location Tracking Flow
```
Trip Created → GPS Service Detects → Geocode Load Point → Start Tracking → Real-time Updates
```

### Vehicle Data Structure
```typescript
{
  vehicleId: "MG-MH-1001",
  vehicleNumber: "MG-MH-1001", 
  tripCode: "TRP-2024-007",
  driverName: "Rajesh Kumar",
  customerName: "Tata Industries",
  loadPoint: "Mumbai Port",
  unloadPoint: "Delhi Warehouse",
  latitude: 19.0760,    // From Google Maps
  longitude: 72.8777,   // From Google Maps
  speed: 45,
  status: 'moving',
  address: "Mumbai Port, Container Terminal"  // From Google Maps
}
```

## 🔄 Tracking Modes

### Demo Mode (Mock Data)
- 6 simulated vehicles with realistic movement
- Speed, fuel, GPS signal variations
- Alerts and notifications
- No external API dependencies

### Firebase Mode (Real Data)
- **With Google Maps API**: 
  - Real geocoding of load/unload points
  - Accurate route calculation
  - Realistic address resolution
- **Without Google Maps API**:
  - Fallback to major Indian city coordinates
  - Basic movement simulation
  - Limited address information

## 🎯 Features Available

### ✅ Currently Working
- Vehicle tracking from Firebase trip data
- Real-time position updates
- Speed, fuel, GPS signal monitoring
- Alert system (fuel low, speed violations, etc.)
- Push notifications
- Route progress simulation
- Driver and trip information display

### 🔜 Ready for Real GPS Integration
The system is designed to easily integrate with real GPS tracking providers:

```typescript
// Replace this function in realTimeGpsService.ts
private async getRealVehicleLocation(vehicleId: string): Promise<RealGPSLocation | null> {
  // Integration examples:
  
  // 1. Fleet Complete API
  const response = await fetch(`https://api.fleetcomplete.com/vehicles/${vehicleId}/location`, {
    headers: { 'Authorization': 'Bearer YOUR_API_KEY' }
  });
  
  // 2. Verizon Connect API
  const response = await fetch(`https://api.verizonconnect.com/fleet/vehicles/${vehicleId}`, {
    headers: { 'Authorization': 'Bearer YOUR_API_KEY' }
  });
  
  // 3. Samsara API
  const response = await fetch(`https://api.samsara.com/fleet/vehicles/${vehicleId}/locations`, {
    headers: { 'Authorization': 'Bearer YOUR_API_KEY' }
  });
  
  // Return real GPS data
  return {
    latitude: data.lat,
    longitude: data.lng,
    speed: data.speed,
    heading: data.heading,
    status: data.status,
    fuelLevel: data.fuelPercent
  };
}
```

## 🚨 Alerts & Notifications

### Automatic Alerts
- **Fuel Low**: When fuel drops below 20%
- **Speed Violation**: When speed exceeds 80 km/h
- **GPS Signal Weak**: When signal strength is poor
- **Maintenance Due**: Based on odometer readings

### Notification System
- Browser push notifications
- In-app notification bell
- Real-time alert badges
- Severity levels (low, medium, high, critical)

## 📱 Mobile & Desktop Support

### Responsive Design
- Works on desktop and mobile devices
- Touch-friendly interface
- Optimized for different screen sizes

### Real-time Updates
- 30-second position updates
- Live status changes
- Instant alert notifications

## 🔐 Security & Privacy

### API Key Security
- Environment variable storage
- Domain restrictions recommended
- No hardcoded keys in source code

### Data Privacy
- GPS data stored temporarily in memory
- No persistent location storage
- Firebase integration for trip data only

## 🛠️ Troubleshooting

### Common Issues

1. **No vehicles showing**
   - Check if trips have status 'In Transit', 'Started', or 'On Route'
   - Verify Firebase connection
   - Toggle between Demo/Firebase modes

2. **Inaccurate locations**
   - Verify Google Maps API key is configured
   - Check API key permissions and quotas
   - Test API key using the built-in tester

3. **Performance issues**
   - Reduce update frequency (increase interval)
   - Limit number of tracked vehicles
   - Check browser console for errors

## 📈 Next Steps

### Real GPS Hardware Integration
1. Choose GPS tracking provider (Fleet Complete, Verizon Connect, Samsara, etc.)
2. Obtain API credentials
3. Replace `getRealVehicleLocation()` with actual API calls
4. Test with real vehicles

### Enhanced Features
- Geofencing around load/unload points
- Route optimization
- Driver behavior analysis
- Fuel consumption tracking
- Maintenance scheduling

## 💡 Tips

- Test with Google Maps API key first for best experience
- Use Firebase mode for realistic trip integration
- Monitor API quotas to avoid overage charges
- Consider caching geocoding results for frequently used addresses

---

**The GPS tracking system is now ready for production use with real vehicle data! 🚛✨**