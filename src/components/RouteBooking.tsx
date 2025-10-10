import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { CalendarIcon, MapPin, ArrowUpDown, Clock } from "lucide-react";

interface RouteBookingProps {
  selectedMode: string | null;
}

export function RouteBooking({ selectedMode }: RouteBookingProps) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState<Date>();
  const [isBooking, setIsBooking] = useState(false);

  const handleSwapLocations = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleBooking = async () => {
    if (!origin || !destination || !selectedMode) return;
    
    setIsBooking(true);
    // Simulate booking API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsBooking(false);
    
    // In a real app, this would navigate to booking confirmation
    alert(`Booking confirmed for ${selectedMode} from ${origin} to ${destination}!`);
  };

  const isBookingDisabled = !origin || !destination || !selectedMode || isBooking;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Plan Your Journey
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative space-y-4">
          <div className="space-y-2">
            <Label htmlFor="origin">From</Label>
            <Input
              id="origin"
              placeholder="Enter pickup location"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="pl-10"
            />
            <div className="absolute left-3 top-9 transform text-muted-foreground">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            </div>
          </div>

          <div className="flex justify-center">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleSwapLocations}
              className="rounded-full border"
            >
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="destination">To</Label>
            <Input
              id="destination"
              placeholder="Enter destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="pl-10"
            />
            <div className="absolute left-3 bottom-20 transform text-muted-foreground">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Travel Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? date.toLocaleDateString() : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {selectedMode && (
          <div className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
            <Badge variant="outline">{selectedMode}</Badge>
            <span className="text-sm text-muted-foreground">Selected transport mode</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 pt-2">
          <Button 
            variant="outline" 
            className="w-full"
            disabled={!origin || !destination}
          >
            <Clock className="mr-2 h-4 w-4" />
            Check Schedule
          </Button>
          <Button 
            className="w-full"
            onClick={handleBooking}
            disabled={isBookingDisabled}
          >
            {isBooking ? "Booking..." : "Book Now"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}