export interface WeatherResponse {
	name: string;
	sys: {
		country: string;
	};
	main: {
		temp: number;
		humidity: number;
		pressure: number; // ← AGREGAR ESTO
	};
	weather: {
		id: number;
		main: string;
		description: string;
		icon: string;
	}[];
	wind: {
		speed: number;
	};
	clouds: {
		all: number;
	};
}
