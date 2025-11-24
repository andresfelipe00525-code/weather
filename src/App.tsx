import axios from 'axios';
import { useEffect, useState } from 'react';
import type { Coords } from './types/coords.interface';
import WeatherCard from './components/WeatherCard';
import type { WeatherResponse } from './types/weather.interface';
import Loader from './components/loader';

function App() {
	const [coords, setCoords] = useState<Coords | null>(null);
	const [weather, setWeather] = useState<WeatherResponse | null>(null);
	const [city, setCity] = useState<string>('');
	const [errorMsg, setErrorMsg] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(true);
	const [callToActionMsg, setCallToActionMsg] = useState<boolean>(false);
	const [isValidCity, setIsValidCity] = useState<boolean>(false);
	const [background, setBackground] = useState<string>('default');

	const API_KEY = import.meta.env.VITE_OPENWEATHER_KEY;

	useEffect(() => {
		getLocation();
	}, []);

	useEffect(() => {
		if (!coords || city.trim() !== '') return;

		const url = `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${API_KEY}&units=metric&lang=es`;

		axios
			.get<WeatherResponse>(url)
			.then((res) => {
				setWeather(res.data);
				setIsValidCity(false);
				setBackground(res.data.weather[0].main);
			})
			.catch((err) => {
				console.error(err);
				setErrorMsg('We have no access to your location');
			})
			.finally(() => setIsLoading(false));
	}, [coords]);

	useEffect(() => {
		if (city.trim() === '') return;
		if (!API_KEY) return;

		setIsLoading(true);

		const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=es`;

		axios
			.get<WeatherResponse>(url)
			.then((res) => {
				setWeather(res.data);
				setIsValidCity(false);
				setBackground(res.data.weather[0].main);
			})
			.catch(() => {
				setIsValidCity(true);
			})
			.finally(() => setIsLoading(false));
	}, [city]);

	const getLocation = () => {
		const timer = setTimeout(() => setCallToActionMsg(true), 3000);

		const success = (position: GeolocationPosition) => {
			setCoords({
				lat: position.coords.latitude,
				lon: position.coords.longitude,
			});
		};

		const error = (err: GeolocationPositionError) => {
			console.error('We have not access to your location', err.message);
			setIsLoading(false);
			setErrorMsg('We can not find your location, please accept permissions');
		};

		navigator.geolocation.getCurrentPosition(success, error);

		return () => clearTimeout(timer);
	};

	const objStyles = {
		backgroundImage: `url(/image/${background}.webp)`,
	};

	return (
		<main
			style={objStyles}
			className="min-h-screen flex justify-center items-center bg-slate-900 text-white flex-col"
		>
			<h1 className="text-4xl font-bold mb-12">🌦 Weather App</h1>

			{isLoading && (
				<>
					<Loader />
					{callToActionMsg && (
						<p className="text-indigo-300 mt-2 animate-pulse text-xl text-center">
							Activate location to continue
						</p>
					)}
				</>
			)}

			{errorMsg && (
				<div>
					<p>{errorMsg}</p>
				</div>
			)}

			{weather && (
				<WeatherCard
					weather={weather}
					setCity={setCity}
					isValidCity={isValidCity}
					city={city}
				/>
			)}
		</main>
	);
}

export default App;
