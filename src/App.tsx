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

	const loadDefaultWeather = (defaultCity: string) => {
		if (!API_KEY) {
			setIsLoading(false);
			return;
		}

		// Note: The OpenWeather API parameter 'lang=es' (Spanish) remains,
		// as this affects the API response, not the UI strings.
		const url = `https://api.openweathermap.org/data/2.5/weather?q=${defaultCity}&appid=${API_KEY}&units=metric&lang=es`;

		axios
			.get<WeatherResponse>(url)
			.then((res) => {
				setWeather(res.data);
				setIsValidCity(false);
				setBackground(res.data.weather[0].main);
				setErrorMsg(null);
			})
			.catch(() => {
				setErrorMsg(`Could not load the default location (${defaultCity}).`);
			})
			.finally(() => setIsLoading(false));
	};

	const getLocation = () => {
		const timer = setTimeout(() => setCallToActionMsg(true), 3000);

		const success = (position: GeolocationPosition) => {
			clearTimeout(timer);
			setCoords({
				lat: position.coords.latitude,
				lon: position.coords.longitude,
			});
		};

		const error = (err: GeolocationPositionError) => {
			clearTimeout(timer);

			console.error(`Geolocation Error: CODE(${err.code}) - ${err.message}`);

			let errorMessage = '';
			if (err.code === err.TIMEOUT) {
				errorMessage =
					'The timeout for obtaining the location has expired. Please try again.';
			} else if (err.code === err.PERMISSION_DENIED) {
				errorMessage = 'Location permission denied. Please accept permissions.';
			} else {
				errorMessage =
					'We could not find your location. Loading a default location.';
			}

			setErrorMsg(errorMessage);

			loadDefaultWeather('London');
		};

		navigator.geolocation.getCurrentPosition(success, error, {
			enableHighAccuracy: true,
			timeout: 15000,
			maximumAge: 0,
		});

		return () => clearTimeout(timer);
	};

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
				setErrorMsg('We have no access to your location'); // This was already in English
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

	const objStyles = {
		backgroundImage: `url(/image/${background}.webp)`,
	};

	return (
		<main
			style={objStyles}
			className="min-h-screen flex justify-center items-center bg-slate-900 text-white flex-col"
		>
			<h1 className="text-4xl font-bold mb-12">🌦 Weather App</h1>

			{isLoading && !weather && (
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
				<div className="p-4 bg-red-600 rounded-lg text-center mx-4">
					<p className="font-bold">Error:</p>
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
