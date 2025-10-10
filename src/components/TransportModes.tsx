import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Clock, MapPin } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

const transportModes = [
  {
    id: "bus",
    name: "City Bus",
    description: "Affordable public transport",
    image: "https://images.unsplash.com/photo-1631859379537-6fbb5231c08c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwYnVzJTIwdHJhbnNwb3J0fGVufDF8fHx8MTc1Njg4NTUxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    price: "$2.50",
    duration: "25-35 min",
    available: true,
    eco: true
  },
  {
    id: "taxi",
    name: "Taxi",
    description: "Quick and convenient rides",
    image: "https://images.unsplash.com/photo-1645969927910-88b20d79a37f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0YXhpJTIwY2FiJTIwdmVoaWNsZXxlbnwxfHx8fDE3NTY4ODU1MjB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    price: "$12-18",
    duration: "12-18 min",
    available: true,
    eco: false
  },
  {
    id: "train",
    name: "Metro Train",
    description: "Fast city connections",
    image: "https://images.unsplash.com/photo-1696424876456-e70902222d70?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB0cmFpbiUyMHN0YXRpb258ZW58MXx8fHwxNzU2ODIxODA1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    price: "$3.75",
    duration: "15-20 min",
    available: true,
    eco: true
  },
  {
    id: "bike",
    name: "Bike Share",
    description: "Eco-friendly short trips",
    image: "https://images.unsplash.com/photo-1724047314116-de588bcd8c8c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiaWN5Y2xlJTIwYmlrZSUyMHNoYXJpbmd8ZW58MXx8fHwxNzU2ODg1NTIxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    price: "$1.50",
    duration: "8-15 min",
    available: false,
    eco: true
  }
];

interface TransportModesProps {
  selectedMode: string | null;
  onModeSelect: (mode: string) => void;
}

export function TransportModes({ selectedMode, onModeSelect }: TransportModesProps) {
  return (
    <div className="space-y-4">
      <h2>Choose Transport Mode</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {transportModes.map((mode) => (
          <Card 
            key={mode.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedMode === mode.id 
                ? 'ring-2 ring-primary border-primary' 
                : mode.available 
                  ? 'hover:border-primary/50' 
                  : 'opacity-50 cursor-not-allowed'
            }`}
            onClick={() => mode.available && onModeSelect(mode.id)}
          >
            <CardContent className="p-4">
              <div className="aspect-video relative mb-3 rounded-lg overflow-hidden">
                <ImageWithFallback
                  src={mode.image}
                  alt={mode.name}
                  className="w-full h-full object-cover"
                />
                {mode.eco && (
                  <Badge className="absolute top-2 right-2 bg-green-500 text-white text-xs">
                    Eco
                  </Badge>
                )}
                {!mode.available && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-medium">Unavailable</span>
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium">{mode.name}</h3>
                    <p className="text-sm text-muted-foreground">{mode.description}</p>
                  </div>
                  <span className="font-bold text-primary">{mode.price}</span>
                </div>
                
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{mode.duration}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}