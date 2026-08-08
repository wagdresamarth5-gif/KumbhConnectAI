export default function Hero() {
  return (
    <section className="text-center py-20 bg-slate-900 text-white">
      <h1 className="text-6xl font-bold">
        🚕 Kumbh Connect AI
      </h1>

      <p className="text-xl mt-5 text-gray-300">
        Smart Mobility Platform for Nashik Kumbh Mela
      </p>

      <div className="mt-10 flex justify-center gap-6">
        <button className="bg-orange-500 px-8 py-3 rounded-xl hover:bg-orange-600">
          Book Ride
        </button>

        <button className="bg-blue-600 px-8 py-3 rounded-xl hover:bg-blue-700">
          Live Crowd Map
        </button>
      </div>
    </section>
  );
}