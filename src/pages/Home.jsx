import { Camera, ChevronRight, Cpu, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import DogCard from "../components/DogCard";
import { mockDogs } from "../data/mockData";

function Home() {
  return (
    <div className="page-shell">
      <div className="section-shell space-y-12">
        <section className="grid grid-cols-[1.08fr_0.92fr] items-center gap-10 rounded-[32px] border border-stone-200 bg-white px-12 py-14 shadow-soft">
          <div className="space-y-8">
            <div className="space-y-5">
              <span className="inline-flex rounded-full bg-primary-light px-4 py-2 text-sm font-semibold text-primary">
                AI-powered rescue reporting for Indian cities
              </span>
              <div className="space-y-4">
                <h1 className="max-w-2xl font-display text-5xl font-semibold leading-tight text-stone-900">
                  Every stray deserves a chance at safety.
                </h1>
                <p className="max-w-xl text-lg leading-8 text-stone-600">
                  Spot a dog in distress? Report it in seconds. Our AI notifies the nearest rescue NGO instantly.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link to="/report" className="primary-button px-8">
                Report a Dog
              </Link>
              <Link to="/sos" className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-urgent bg-white px-8 py-3 font-semibold text-urgent hover:bg-red-50">
                Dog Bite SOS
              </Link>
            </div>

            <p className="text-sm text-stone-400">2,341 dogs rescued | 47 NGOs | 12 cities</p>
          </div>

          <div className="overflow-hidden rounded-2xl bg-stone-100">
            <img
              src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800"
              alt="Rescued stray dog looking safe and calm"
              className="h-96 w-full object-cover"
            />
          </div>
        </section>

        <section className="space-y-8">
          <div className="text-center">
            <h2 className="font-display text-[28px] font-semibold text-stone-900">How it works</h2>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {[
              {
                icon: Camera,
                title: "You photograph the dog",
                copy: "Spot a stray in distress. Take a photo and drop a pin.",
              },
              {
                icon: Cpu,
                title: "AI assesses instantly",
                copy: "Claude AI analyzes injury severity and rescue urgency.",
              },
              {
                icon: Truck,
                title: "NGO is notified",
                copy: "The nearest rescue organization gets an auto-drafted alert and dispatches help.",
              },
            ].map((item) => (
              <article key={item.title} className="surface-card border-l-4 border-l-primary p-6">
                <item.icon className="mb-5 h-10 w-10 text-primary" />
                <h3 className="mb-2 text-xl font-semibold text-stone-900">{item.title}</h3>
                <p className="leading-7 text-stone-600">{item.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-[32px] bg-primary-light px-12 py-12">
          <div className="grid grid-cols-2 gap-12">
            <div className="space-y-4">
              <p className="font-display text-6xl font-semibold text-stone-900">20,000+</p>
              <h2 className="font-display text-[28px] font-semibold text-stone-900">Dogs slip through the rescue gap every year.</h2>
              <p className="max-w-xl leading-7 text-stone-700">
                India&apos;s ABC program focuses on sterilization and vaccination, but urgent rescue often depends on scattered community WhatsApp groups and overwhelmed volunteers.
              </p>
              <p className="max-w-xl leading-7 text-stone-700">
                StreetGuard turns a sighting into a structured rescue request so NGOs can act faster, with clearer evidence and more accurate location data.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 self-center">
              {[
                { value: "17,000+", label: "dog bite cases recorded daily across India" },
                { value: "62%", label: "urban strays estimated to be unvaccinated" },
                { value: "1 NGO", label: "often covers thousands of street dogs per district" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/70 bg-white/70 p-5 shadow-sm">
                  <p className="mb-2 text-2xl font-semibold text-stone-900">{stat.value}</p>
                  <p className="text-sm leading-6 text-stone-600">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-[28px] font-semibold text-stone-900">Recent rescues</h2>
            <Link to="/feed" className="inline-flex items-center gap-2 font-semibold text-primary hover:text-primary-dark">
              See all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {mockDogs.map((dog) => (
              <DogCard key={dog.id} dog={dog} />
            ))}
          </div>
        </section>

        <footer className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-8 py-6 text-sm text-stone-600">
          <div>
            <p className="font-display text-2xl font-semibold text-primary">StreetGuard</p>
            <p>Built for Innerve Hackathon 2025</p>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/report" className="hover:text-primary">Report</Link>
            <Link to="/map" className="hover:text-primary">Map</Link>
            <Link to="/feed" className="hover:text-primary">Feed</Link>
            <Link to="/sos" className="text-urgent hover:text-urgent/80">SOS</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default Home;
