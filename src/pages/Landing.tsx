
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  FileTextIcon,
  GlobeIcon,
  InputIcon,
} from "@radix-ui/react-icons";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";

function HeroSection() {
  return (
    <section className="h-[85vh] relative flex flex-col items-center justify-center text-center py-20 overflow-hidden bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200">
      {/* Static blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
      <div className="absolute -bottom-8 left-1/2 w-96 h-96 bg-green-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>

      <h1 className="relative text-5xl md:text-6xl font-bold text-black z-10">
        Organize Your Files Effortlessly
      </h1>
      <p className="relative mt-4 text-lg text-black z-10 max-w-2xl">
        Vectra helps you store, search, and manage your files with ease – anytime, anywhere.
      </p>
    </section>
  );
}

// Feature Section
const features = [
  {
    Icon: FileTextIcon,
    name: "Save your files",
    description: "We automatically save your files as you upload.",
    href: "/",
    cta: "Learn more",
    background: (
      <img
        className="absolute -right-20 -top-20 opacity-60"
        src="https://source.unsplash.com/random/800x600?files"
        alt="Save files"
      />
    ),
    className: "lg:row-start-1 lg:row-end-4 lg:col-start-2 lg:col-end-3",
  },
  {
    Icon: InputIcon,
    name: "Full text search",
    description: "Search through all your files in one place.",
    href: "/",
    cta: "Learn more",
    background: (
      <img
        className="absolute -right-20 -top-20 opacity-60"
        src="https://source.unsplash.com/random/800x600?search"
        alt="Full text search"
      />
    ),
    className: "lg:col-start-1 lg:col-end-2 lg:row-start-1 lg:row-end-3",
  },
  {
    Icon: GlobeIcon,
    name: "Easy Access",
    description: "Anyone can use this platform without any prior experience.",
    href: "/",
    cta: "Learn more",
    background: (
      <img
        className="absolute -right-20 -top-20 opacity-60"
        src="https://source.unsplash.com/random/800x600?languages"
        alt="Multilingual"
      />
    ),
    className: "lg:col-start-1 lg:col-end-2 lg:row-start-3 lg:row-end-4",
  }
];

// Main Landing Page
export default function Landing() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <HeroSection />
      <section className="px-8 py-10">
        <BentoGrid className="lg:grid-rows-3">
          {features.map((feature) => (
            <BentoCard key={feature.name} {...feature} />
          ))}
        </BentoGrid>
      </section>
      <Footer />
    </div>
  );
}
