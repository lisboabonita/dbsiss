import { useQuery } from "@tanstack/react-query";
import { Cloud, Sun, CloudRain, CloudSnow, Wind, Droplets, Thermometer } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

interface WeatherData {
  current_weather: {
    temperature: number;
    windspeed: number;
    weathercode: number;
    is_day: number;
  };
  hourly: {
    relativehumidity_2m: number[];
  };
}

const weatherCodes: Record<number, { icon: typeof Sun; labelPl: string; labelEn: string }> = {
  0: { icon: Sun, labelPl: "Słonecznie", labelEn: "Clear sky" },
  1: { icon: Sun, labelPl: "Przeważnie słonecznie", labelEn: "Mainly clear" },
  2: { icon: Cloud, labelPl: "Częściowe zachmurzenie", labelEn: "Partly cloudy" },
  3: { icon: Cloud, labelPl: "Pochmurno", labelEn: "Overcast" },
  45: { icon: Cloud, labelPl: "Mgła", labelEn: "Foggy" },
  48: { icon: Cloud, labelPl: "Szron", labelEn: "Rime fog" },
  51: { icon: CloudRain, labelPl: "Lekka mżawka", labelEn: "Light drizzle" },
  53: { icon: CloudRain, labelPl: "Mżawka", labelEn: "Moderate drizzle" },
  55: { icon: CloudRain, labelPl: "Gęsta mżawka", labelEn: "Dense drizzle" },
  61: { icon: CloudRain, labelPl: "Lekki deszcz", labelEn: "Slight rain" },
  63: { icon: CloudRain, labelPl: "Deszcz", labelEn: "Moderate rain" },
  65: { icon: CloudRain, labelPl: "Ulewny deszcz", labelEn: "Heavy rain" },
  71: { icon: CloudSnow, labelPl: "Lekki śnieg", labelEn: "Slight snow" },
  73: { icon: CloudSnow, labelPl: "Śnieg", labelEn: "Moderate snow" },
  75: { icon: CloudSnow, labelPl: "Intensywny śnieg", labelEn: "Heavy snow" },
  80: { icon: CloudRain, labelPl: "Przelotne opady", labelEn: "Rain showers" },
  81: { icon: CloudRain, labelPl: "Przelotne opady", labelEn: "Rain showers" },
  82: { icon: CloudRain, labelPl: "Silne opady", labelEn: "Violent showers" },
  95: { icon: CloudRain, labelPl: "Burza", labelEn: "Thunderstorm" },
};

export default function WeatherWidget() {
  const { language } = useLanguage();
  
  const { data: weather, isLoading } = useQuery<WeatherData>({
    queryKey: ["weather-lisbon"],
    queryFn: async () => {
      const res = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=38.7167&longitude=-9.1333&current_weather=true&hourly=relativehumidity_2m&timezone=Europe/Lisbon"
      );
      return res.json();
    },
    staleTime: 1000 * 60 * 30,
    refetchInterval: 1000 * 60 * 30,
  });

  if (isLoading || !weather) {
    return (
      <div className="p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 animate-pulse">
        <div className="h-20 bg-white/5 rounded" />
      </div>
    );
  }

  const current = weather.current_weather;
  const humidity = weather.hourly?.relativehumidity_2m?.[0] || 0;
  const weatherInfo = weatherCodes[current.weathercode] || weatherCodes[0];
  const WeatherIcon = weatherInfo.icon;

  return (
    <div className="p-5 rounded-xl bg-gradient-to-br from-primary/20 to-blue-500/10 backdrop-blur-sm border border-white/10">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sun className="w-5 h-5 text-yellow-400" />
          <span className="text-white/80 text-sm font-medium">
            {language === "pl" ? "Lizbona dziś" : "Lisbon today"}
          </span>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-full bg-white/10">
          <WeatherIcon className="w-10 h-10 text-white" />
        </div>
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-white">{Math.round(current.temperature)}</span>
            <span className="text-xl text-white/70">°C</span>
          </div>
          <p className="text-white/70 text-sm">
            {language === "pl" ? weatherInfo.labelPl : weatherInfo.labelEn}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10">
        <div className="flex items-center gap-2">
          <Wind className="w-4 h-4 text-white/60" />
          <span className="text-white/80 text-sm">{Math.round(current.windspeed)} km/h</span>
        </div>
        <div className="flex items-center gap-2">
          <Droplets className="w-4 h-4 text-white/60" />
          <span className="text-white/80 text-sm">{humidity}%</span>
        </div>
      </div>
    </div>
  );
}
