"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import "leaflet/dist/leaflet.css";

export default function Home() {
	const [activeTab, setActiveTab] = useState("cars");

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [userId, setUserId] = useState<number | null>(null);
	const [role, setRole] = useState("");

	const [cars, setCars] = useState<any[]>([]);
	const [bookings, setBookings] = useState<any[]>([]);

	const [brand, setBrand] = useState("");
	const [model, setModel] = useState("");
	const [year, setYear] = useState("");
	const [vin, setVin] = useState("");

	const [adminSelectedDate, setAdminSelectedDate] = useState("");

	const dayRefs = useRef<(HTMLDivElement | null)[]>([]);
	const [selectedCarId, setSelectedCarId] = useState<number | null>(null);
	const [services, setServices] = useState<string[]>([]);
	const [problem, setProblem] = useState("");
	const [date, setDate] = useState("");
	const [authTab, setAuthTab] = useState("login");
	const servicesList = [
		"🛢 Wymiana oleju",
		"🛑 Klocki hamulcowe",
		"📐 Geometria kół",
		"🧰 Filtry",
		"🛞 Zmiana kół",
		"❄️ Klimatyzacja",
	];
	const [isAdmin, setIsAdmin] = useState(true); // na start true
	const [adminBookings, setAdminBookings] = useState<any[]>([]);
	const [workshops, setWorkshops] = useState<any[]>([]);
	const [selectedWorkshopId, setSelectedWorkshopId] = useState<number | null>(
		null,
	);
	const [selectedDate, setSelectedDate] = useState("");
	const [selectedTime, setSelectedTime] = useState("");
	const timeSlots = [
		"08:00",
		"08:30",
		"09:00",
		"09:30",
		"10:00",
		"10:30",
		"11:00",
		"11:30",
		"12:00",
		"12:30",
		"13:00",
		"13:30",
		"14:00",
		"14:30",
		"15:00",
		"15:30",
	];

	const [adminTakenSlots, setAdminTakenSlots] = useState<string[]>([]);

	const MapContainer = dynamic(
		() => import("react-leaflet").then(m => m.MapContainer),
		{ ssr: false },
	);
	const TileLayer = dynamic(
		() => import("react-leaflet").then(m => m.TileLayer),
		{ ssr: false },
	);
	const Marker = dynamic(() => import("react-leaflet").then(m => m.Marker), {
		ssr: false,
	});
	const Popup = dynamic(() => import("react-leaflet").then(m => m.Popup), {
		ssr: false,
	});

	const [takenSlots, setTakenSlots] = useState<string[]>([]);

	const generateDays = () => {
		const days = [];
		const today = new Date();

		for (let i = 0; i < 7; i++) {
			const d = new Date();
			d.setDate(today.getDate() + i);

			const formatted = d.toISOString().split("T")[0];

			days.push({
				label:
					i === 0
						? "Dziś"
						: d.toLocaleDateString("pl-PL", { weekday: "short" }),
				date: formatted,
			});
		}

		return days;
	};

	const loadAdminSlots = async () => {
		const res = await fetch(
			`http://localhost:3000/taken-slots/${adminSelectedDate}/${userId}`,
		);
		setAdminTakenSlots(await res.json());
	};

	const days = generateDays();

	const loadAdminBookings = async () => {
		const res = await fetch(`http://localhost:3000/admin/bookings/${userId}`);
		const data = await res.json();
		setAdminBookings(data);
	};

	const loadWorkshops = async () => {
		const res = await fetch("http://localhost:3000/workshops");
		const data = await res.json();
		setWorkshops(data);
	};

	const loadTakenSlots = async (date: string) => {
		if (!date) return;

		try {
			const res = await fetch(
				`http://localhost:3000/taken-slots/${date}/${selectedWorkshopId}`,
			);
			if (!date || !selectedWorkshopId) return;
			if (!res.ok) throw new Error("Błąd API");

			const data = await res.json();
			setTakenSlots(data);
		} catch (err) {
			console.error(err);
		}
	};

	const updateStatus = async (id: number, status: string) => {
		await fetch(`http://localhost:3000/admin/bookings/${id}`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ status }),
		});

		loadAdminBookings();
	};
	useEffect(() => {
		const savedUserId = localStorage.getItem("userId");
		const savedRole = localStorage.getItem("role");

		if (savedUserId) {
			setUserId(Number(savedUserId));
			setRole(savedRole || "");
		}
	}, []);

	useEffect(() => {
		if (adminSelectedDate) {
			loadAdminSlots();
		}
	}, [adminSelectedDate]);

	useEffect(() => {
		loadWorkshops();
	}, []);

	useEffect(() => {
		const L = require("leaflet");

		delete (L.Icon.Default.prototype as any)._getIconUrl;

		L.Icon.Default.mergeOptions({
			iconRetinaUrl:
				"https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
			iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
			shadowUrl:
				"https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
		});
	}, []);

	const register = async () => {
		const res = await fetch("http://localhost:3000/register", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, password }),
		});
		const data = await res.json();

		setUserId(data.user.id);
		setRole(data.user.role);

		localStorage.setItem("userId", data.user.id);
		localStorage.setItem("role", data.user.role);
	};

	const login = async () => {
		const res = await fetch("http://localhost:3000/login", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, password }),
		});

		if (res.status !== 200) return alert("Błędne dane");

		const data = await res.json();
		setUserId(data.user.id);
		setRole(data.user.role || "user");

		localStorage.setItem("userId", data.user.id);
		localStorage.setItem("role", data.user.role || "user");
	};

	const logout = () => {
		localStorage.removeItem("userId");
		localStorage.removeItem("role");
		setUserId(null);
		setRole("");
	};

	const loadCars = async () => {
		const res = await fetch(`http://localhost:3000/cars/${userId}`);
		setCars(await res.json());
	};

	const loadBookings = async () => {
		const res = await fetch(`http://localhost:3000/bookings/${userId}`);
		setBookings(await res.json());
	};

	const blockSlot = async (time: string) => {
		await fetch("http://localhost:3000/block-slot", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				workshopId: userId, // 🔥 jeśli admin = warsztat
				date: adminSelectedDate,
				time,
			}),
		});

		loadAdminBookings();
	};

	const addCar = async () => {
		await fetch("http://localhost:3000/cars", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ userId, brand, model, year: Number(year), vin }),
		});

		setBrand("");
		setModel("");
		setYear("");
		setVin("");
		loadCars();
	};

	const bookVisit = async () => {
		if (!selectedDate || !selectedTime) {
			return alert("Wybierz datę i godzinę");
		}

		if (!selectedCarId) {
			return alert("Wybierz auto");
		}

		if (!selectedWorkshopId) {
			return alert("Wybierz warsztat"); // 🔥 DODANE
		}

		if (services.length === 0) {
			return alert("Wybierz przynajmniej jedną usługę");
		}

		await fetch("http://localhost:3000/book", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				userId,
				carId: selectedCarId,
				workshopId: selectedWorkshopId, // 🔥 KLUCZOWE
				date: `${selectedDate} ${selectedTime}`,
				services: services.join(", "),
				problem,
			}),
		});

		setServices([]);
		setProblem("");
		setSelectedDate("");
		setSelectedTime("");
		loadBookings();
	};

	const inputClass =
		"w-full p-3 mb-2 border border-gray-300 rounded-lg text-gray-800";

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-800 via-blue-700 to-green-500">
			{/* HEADER */}
			<div className="bg-blue-900 text-white p-4 flex justify-between items-center shadow-lg">
				<div className="flex items-center gap-3">
					<Image src="/logo.png" alt="logo" width={240} height={40} />
					<h1 className="font-bold">QserviceApp</h1>
				</div>

				{userId && (
					<button
						onClick={logout}
						className="bg-red-500 px-4 py-2 rounded hover:bg-red-600"
					>
						Wyloguj
					</button>
				)}
			</div>

			{/* MAIN */}
			<div className="flex">
				{/* SIDEBAR */}
				{userId && role !== "admin" && (
					<div className="w-64 bg-blue-900 text-white p-5 flex flex-col gap-2 min-h-[calc(100vh-64px)]">
						<button
							onClick={() => setActiveTab("cars")}
							className={`text-left px-3 py-2 rounded transition ${
								activeTab === "cars"
									? "bg-white text-blue-900 font-semibold"
									: "hover:bg-blue-700"
							}`}
						>
							🚗 Moje auta
						</button>

						<button
							onClick={() => setActiveTab("bookings")}
							className={`text-left px-3 py-2 rounded transition ${
								activeTab === "bookings"
									? "bg-white text-blue-900 font-semibold"
									: "hover:bg-blue-700"
							}`}
						>
							📅 Wizyty
						</button>
					</div>
				)}

				{/* CONTENT */}
				<div className="flex-1 p-6">
					{!userId ? (
						<div className="max-w-md mx-auto bg-white p-6 rounded-xl">
							{/* TABS */}
							<div className="flex mb-4 border-b">
								<button
									onClick={() => setAuthTab("login")}
									className={`flex-1 py-2 ${
										authTab === "login"
											? "border-b-2 border-blue-600 text-blue-600 font-semibold"
											: "text-gray-500"
									}`}
								>
									Logowanie
								</button>

								<button
									onClick={() => setAuthTab("register")}
									className={`flex-1 py-2 ${
										authTab === "register"
											? "border-b-2 border-green-600 text-green-600 font-semibold"
											: "text-gray-500"
									}`}
								>
									Rejestracja
								</button>
							</div>

							{/* FORM */}
							<input
								className={inputClass}
								placeholder="Email"
								onChange={e => setEmail(e.target.value)}
							/>

							<input
								className={inputClass}
								type="password"
								placeholder="Hasło"
								onChange={e => setPassword(e.target.value)}
							/>

							{authTab === "login" ? (
								<button
									onClick={login}
									className="bg-blue-600 text-white px-4 py-2 rounded w-full mt-2"
								>
									Zaloguj
								</button>
							) : (
								<button
									onClick={register}
									className="bg-green-500 text-white px-4 py-2 rounded w-full mt-2"
								>
									Zarejestruj
								</button>
							)}
						</div>
					) : role === "admin" ? (
						<div className="max-w-4xl mx-auto bg-white/90 backdrop-blur-sm p-6 rounded-xl">
							<h2 className="text-xl font-bold mb-4 text-gray-900">
								Panel warsztatu
							</h2>

							<button
								onClick={loadAdminBookings}
								className="mb-4 text-blue-600"
							>
								Odśwież wizyty
							</button>

							{adminBookings.map(b => (
								<div
									key={b.id}
									className="border border-gray-400 p-4 mb-2 rounded bg-white"
								>
									<p>
										<b>Klient:</b> {b.email}
									</p>
									<p>
										<b>Auto:</b> {b.brand} {b.model} ({b.year})
									</p>

									<p>
										<b>VIN:</b> {b.vin}
									</p>
									<p>
										<b>Usługi:</b> {b.services}
									</p>
									<p>
										<b>Data:</b> {b.date}
									</p>
									<p>
										<b>Status:</b>{" "}
										<span
											className={
												b.status === "gotowe"
													? "text-green-600 font-bold"
													: b.status === "w trakcie"
														? "text-yellow-600 font-bold"
														: "text-gray-600"
											}
										>
											{b.status}
										</span>
									</p>

									<div className="mt-2 flex gap-2">
										<button
											onClick={() => updateStatus(b.id, "w trakcie")}
											className="bg-yellow-500 text-white px-2 py-1 rounded"
										>
											W trakcie
										</button>

										<button
											onClick={() => updateStatus(b.id, "gotowe")}
											className="bg-green-600 text-white px-2 py-1 rounded"
										>
											Gotowe
										</button>
									</div>
								</div>
							))}
						</div>
					) : (
						// 👤 TU WRACA TWÓJ PANEL USERA (TEN CO JUŻ MASZ)
						<div className="max-w-4xl mx-auto bg-white/90 backdrop-blur-sm p-6 rounded-xl">
							{activeTab === "cars" && (
								<>
									<h2 className="text-xl font-bold mb-4 text-gray-900">
										Moje auta
									</h2>

									<input
										className={inputClass}
										placeholder="Marka"
										onChange={e => setBrand(e.target.value)}
									/>
									<input
										className={inputClass}
										placeholder="Model"
										onChange={e => setModel(e.target.value)}
									/>
									<input
										className={inputClass}
										placeholder="Rok"
										onChange={e => setYear(e.target.value)}
									/>
									<input
										className={inputClass}
										placeholder="VIN"
										onChange={e => setVin(e.target.value)}
									/>

									<button
										onClick={addCar}
										className="bg-blue-500 text-white px-4 py-2 rounded"
									>
										Dodaj auto
									</button>

									<button
										onClick={loadCars}
										className="block mt-3 text-blue-600"
									>
										Odśwież
									</button>

									{cars.map(car => (
										<div
											key={car.id}
											className="border border-gray-400 p-3 mt-2 rounded hover:bg-gray-50 transition"
										>
											<p className="text-gray-800">
												{car.brand} {car.model} ({car.year})
											</p>
										</div>
									))}
								</>
							)}

							{activeTab === "bookings" && (
								<>
									<h2 className="text-xl font-bold mb-4 text-gray-900">
										Wizyty
									</h2>

									<div className="h-[300px] rounded-lg overflow-hidden mb-4">
										<MapContainer
											center={[52.2297, 21.0122]}
											zoom={10}
											style={{ height: "100%", width: "100%" }}
										>
											<TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

											{workshops.map(w => (
												<Marker
													key={w.id}
													position={[w.lat, w.lng]}
													eventHandlers={{
														click: () => {
															setSelectedWorkshopId(w.id);
														},
													}}
												>
													<Popup>
														<b>{w.name}</b>
														<br />
														{w.address}
														<br />
														<button
															onClick={() => setSelectedWorkshopId(w.id)}
															className="mt-2 bg-blue-600 text-white px-2 py-1 rounded"
														>
															Wybierz
														</button>
													</Popup>
												</Marker>
											))}
										</MapContainer>
									</div>

									<p className="mb-2 text-gray-700">
										Wybrany warsztat:{" "}
										<b>
											{workshops.find(w => w.id === selectedWorkshopId)?.name ||
												"brak"}
										</b>
									</p>

									<select
										className={inputClass}
										onChange={e => setSelectedCarId(Number(e.target.value))}
									>
										<option>Wybierz auto</option>
										{cars.map(car => (
											<option key={car.id} value={car.id}>
												{car.brand} {car.model}
											</option>
										))}
									</select>

									<div className="grid grid-cols-3 gap-3 mb-4 group">
										{servicesList.map(s => (
											<div
												key={s}
												onClick={() => {
													if (services.includes(s)) {
														setServices(services.filter(item => item !== s));
													} else {
														setServices([...services, s]);
													}
												}}
												className={`cursor-pointer p-4 rounded-lg border text-center transition-all duration-300
        ${
					services.includes(s)
						? "bg-blue-600 text-white scale-105 shadow-lg"
						: "bg-white text-gray-800 border-gray-300"
				}
        group-hover:scale-95 hover:!scale-105 hover:shadow-lg
      `}
											>
												{s}
											</div>
										))}
									</div>

									<p className="text-sm text-gray-600 mb-2">
										Wybrane usługi: {services.length}
									</p>

									<input
										className={inputClass}
										placeholder="Inny problem"
										onChange={e => setProblem(e.target.value)}
									/>

									<p className="text-sm text-gray-500 mb-1">
										Dostępne terminy na 7 dni
									</p>

									<h3 className="mt-4 mb-2 font-semibold text-gray-800">
										Wybierz dzień
									</h3>

									<div className="flex gap-3 overflow-x-auto mb-4 pb-2">
										{days.map((d, index) => {
											const isActive = selectedDate === d.date;

											return (
												<div
													key={d.date}
													ref={el => {
														if (el) {
															dayRefs.current[index] = el;
														}
													}}
													onClick={() => {
														setSelectedDate(d.date);
														loadTakenSlots(d.date);

														// 🔥 auto scroll
														dayRefs.current[index]?.scrollIntoView({
															behavior: "smooth",
															inline: "center",
															block: "nearest",
														});
													}}
													className={`min-w-[80px] px-3 py-2 rounded-xl border cursor-pointer text-center transition-all
	${
		isActive
			? "bg-blue-600 text-white shadow-md scale-105"
			: "bg-gray-100 hover:bg-gray-200 border-gray-300"
	}
`}
												>
													<div className="text-xs uppercase text-gray-600">
														{d.label}
													</div>

													<div className="text-lg font-bold text-gray-900">
														{d.date.split("-")[2]}
													</div>
												</div>
											);
										})}
									</div>

									<h3 className="mt-4 mb-2 font-semibold text-gray-800">
										Wybierz godzinę
									</h3>

									<div className="grid grid-cols-4 gap-3 mt-2">
										{timeSlots.map(t => {
											const now = new Date();
											const selected = new Date(`${selectedDate}T${t}`);

											const isPast =
												selectedDate &&
												selected.toDateString() === now.toDateString() &&
												selected.getHours() <= now.getHours();

											const isTaken = takenSlots.includes(t) || isPast;

											return (
												<div
													key={t}
													onClick={() => !isTaken && setSelectedTime(t)}
													className={`p-3 text-center rounded-xl border font-medium transition-all
					${
						isTaken
							? "bg-gray-200 text-gray-500 line-through opacity-80 cursor-not-allowed"
							: selectedTime === t
								? "bg-green-500 text-white font-bold scale-105 shadow-md"
								: "bg-gray-200 text-gray-900 font-semibold hover:bg-gray-300 cursor-pointer"
					}
				`}
												>
													{t}
												</div>
											);
										})}
									</div>

									<button
										onClick={bookVisit}
										className="bg-green-500 text-white px-6 py-3 rounded-lg mt-6 shadow-md hover:bg-green-600 transition"
									>
										Zarezerwuj
									</button>

									<button
										onClick={loadBookings}
										className="block mt-3 text-blue-600"
									>
										Odśwież
									</button>

									{bookings.map(b => (
										<div
											key={b.id}
											className="border border-gray-400 p-3 mt-2 rounded hover:bg-gray-50 transition"
										>
											<p className="text-gray-800">
												{b.date} - {b.service} ({b.status})
											</p>
										</div>
									))}
								</>
							)}
							{activeTab === "admin" && isAdmin && (
								<div>
									<h2 className="text-xl font-bold mb-4 text-gray-900">
										Panel warsztatu
									</h2>

									<button
										onClick={loadAdminBookings}
										className="mb-4 text-blue-600"
									>
										Odśwież wizyty
									</button>

									{adminBookings.map(b => (
										<div
											key={b.id}
											className="border border-gray-400 p-4 mb-2 rounded bg-white"
										>
											<p>
												<b>Klient:</b> {b.email}
											</p>
											<p>
												<b>Auto:</b> {b.brand} {b.model}
											</p>
											<p>
												<b>Usługi:</b> {b.services}
											</p>
											<p>
												<b>Data:</b> {b.date}
											</p>
											<p>
												<b>Status:</b> {b.status}
											</p>

											<div className="mt-2 flex gap-2">
												<button
													onClick={() => updateStatus(b.id, "w trakcie")}
													className="bg-yellow-500 text-white px-2 py-1 rounded"
												>
													W trakcie
												</button>

												<button
													onClick={() => updateStatus(b.id, "gotowe")}
													className="bg-green-600 text-white px-2 py-1 rounded"
												>
													Gotowe
												</button>
											</div>
										</div>
									))}
								</div>
							)}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
