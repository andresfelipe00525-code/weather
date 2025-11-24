const Loader = () => {
	const hour = new Date().getHours();
	return (
		<div
			className={`flex ${
				hour < 18 ? 'border-yellow-400' : 'border-indigo-500'
			} flex-col items-center gap-4`}
		>
			<div className="w-10 h-10 border-4  border-t-transparent rounded-full animate-spin"></div>
			<p className="text-indigo-300">Cargando clima ...</p>
		</div>
	);
};
export default Loader;
