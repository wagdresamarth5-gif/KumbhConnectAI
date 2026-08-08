import Navbar from "../components/Navbar/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-950 text-white">

        {/* Hero Section */}
        <section className="flex flex-col items-center justify-center py-24">
          <h1 className="text-6xl font-bold">
            🚕 Kumbh Connect AI
          </h1>

          <p className="text-xl mt-6 text-gray-300">
            Smart Mobility Platform for Nashik Kumbh Mela
          </p>

          <div className="mt-10 flex gap-5">
            <button className="bg-orange-500 px-6 py-3 rounded-xl hover:bg-orange-600">
              Book Ride
            </button>

            <button className="bg-blue-600 px-6 py-3 rounded-xl hover:bg-blue-700">
              Live Crowd Map
            </button>
          </div>
        </section>

        {/* Features Section */}
        <section className="max-w-6xl mx-auto py-20 px-6">
          <h2 className="text-4xl font-bold text-center mb-12">
            Our Features
          </h2>

          <div className="grid md:grid-cols-3 gap-8">

            <div className="bg-slate-800 p-8 rounded-2xl shadow-lg hover:scale-105 transition">
              <h3 className="text-2xl font-bold mb-4">
                🚖 Smart Ride Booking
              </h3>

              <p className="text-gray-300">
                AI recommends the fastest ride using traffic,
                crowd density and nearest drivers.
              </p>
            </div>

            <div className="bg-slate-800 p-8 rounded-2xl shadow-lg hover:scale-105 transition">
              <h3 className="text-2xl font-bold mb-4">
                📍 Live Crowd Map
              </h3>

              <p className="text-gray-300">
                View real-time crowd density to avoid
                congested areas during Kumbh Mela.
              </p>
            </div>

            <div className="bg-slate-800 p-8 rounded-2xl shadow-lg hover:scale-105 transition">
              <h3 className="text-2xl font-bold mb-4">
                🚑 Emergency Help
              </h3>

              <p className="text-gray-300">
                Quickly contact nearby hospitals,
                police and emergency services.
              </p>
            </div>

          </div>
        </section>

      </main>
    </>
  );
}