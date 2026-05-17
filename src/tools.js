// Open-Meteo API doesn't require an API key
export async function getWeatherForVenue(venue) {
    // Map some common IPL venues to coordinates
    const venueCoords = {
        'm. a. chidambaram stadium, chennai': { lat: 13.0628, lon: 80.2795 },
        'm. chinnaswamy stadium, bengaluru': { lat: 12.9788, lon: 77.5996 },
        'wankhede stadium, mumbai': { lat: 18.9388, lon: 72.8258 },
        'eden gardens, kolkata': { lat: 22.5646, lon: 88.3433 },
        'arun jaitley stadium, delhi': { lat: 28.6376, lon: 77.2432 },
        'narendra modi stadium, ahmedabad': { lat: 23.0916, lon: 72.5976 }
    };

    const normalizedVenue = venue.toLowerCase().trim();
    const coords = venueCoords[normalizedVenue] || { lat: 20.5937, lon: 78.9629 }; // Default India

    try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code&timezone=auto`);
        
        if (!response.ok) {
            return "Unable to fetch weather data at the moment.";
        }

        const data = await response.json();
        
        const temp = data.current.temperature_2m;
        const humidity = data.current.relative_humidity_2m;
        const precip = data.current.precipitation;
        
        // Calculate dew probability (simplified logic for cricket context)
        let dewFactor = "Low";
        if (humidity > 75 && temp < 26) {
            dewFactor = "High (Expect heavy dew, ball will get wet, spinners might struggle)";
        } else if (humidity > 60) {
            dewFactor = "Moderate (Some dew expected later in the innings)";
        } else {
            dewFactor = "Low (Dry conditions, pitch should play true)";
        }

        return JSON.stringify({
            temperature: `${temp}°C`,
            humidity: `${humidity}%`,
            precipitation: `${precip}mm`,
            dewFactorAnalysis: dewFactor
        });
    } catch (error) {
        console.error("Error fetching weather:", error);
        return "Weather data unavailable.";
    }
}
