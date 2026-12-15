import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    HeartPulse,
    Bell,
    ArrowRight,
    ArrowLeft,
    FileHeart,
    ShieldCheck,
    Stethoscope,
    BrainCircuit,
    UserRound,
    CloudUpload,
    UserRoundCheck,
    CheckCircle,
    Play,
} from "lucide-react";

const slides = [
    {
        tag: "Your Health, Our Priority",
        title: ["Your Health.", "Your Records.", "Your Control."],
        description: "Manage your medical records, connect with doctors and keep your entire health journey in one place.",
        image: "/images/slide1.jpg",
        button: "Get Started",
        secondary: "Explore Features",
    },
    {
        tag: "Healthcare Made Simple",
        title: ["Smart Healthcare.", "Simplified.", "For Everyone."],
        description: "Access your health information anytime and manage your medical journey with ease.",
        image: "/images/slide2.jpg",
        button: "Get Started",
        secondary: "Explore Features",
    },
    {
        tag: "Care That Connects",
        title: ["Connect With", "Trusted Doctors.", "Anytime."],
        description: "Stay connected with your doctors and make your healthcare experience more convenient.",
        image: "/images/slide3.jpg",
        button: "Get Started",
        secondary: "Explore Features",
    },
    {
        tag: "Your Records, Your Control",
        title: ["Your Medical", "History. Always", "With You."],
        description: "Keep your prescriptions, reports and medical history organised in one secure platform.",
        image: "/images/slide4.jpg",
        button: "Get Started",
        secondary: "Explore Features",
    },
];

const features = [
    {
        icon: FileHeart,
        title: "Lifetime Medical Records",
        description: "Keep all your reports and history in one place.",
    },
    {
        icon: ShieldCheck,
        title: "Patient-Controlled Access",
        description: "You decide who can view your health data.",
    },
    {
        icon: Stethoscope,
        title: "Doctor-Patient Connectivity",
        description: "Consult and communicate with trusted doctors.",
    },
    {
        icon: BrainCircuit,
        title: "Smart AI Document Extraction",
        description: "Turn your reports into structured data.",
    },
];

const steps = [
    {
        icon: UserRound,
        title: "Create Your Account",
        description: "Sign up securely in just a minute.",
    },
    {
        icon: CloudUpload,
        title: "Upload Medical Records",
        description: "Add your reports and health documents.",
    },
    {
        icon: UserRoundCheck,
        title: "Connect with Your Doctor",
        description: "Get expert advice and personalised care.",
    },
    {
        icon: CheckCircle,
        title: "Access Your Health History",
        description: "View and manage your medical records anytime.",
    },
];

function Home() {
    const [activeSlide, setActiveSlide] = useState(0);
    const navigate = useNavigate();
    // for next slide 
    const nextSlide = () => {
        setActiveSlide((prev) => (prev + 1) % slides.length);
    };

    //for prev slide
    const prevSlide = () => {
        setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };

    useEffect(() => {
        const interval = setInterval(nextSlide, 2000);
        return () => clearInterval(interval);
    }, []);

    const currentSlide = slides[activeSlide];

    return (
        <div className="min-h-screen overflow-hidden bg-[#f5faff] text-[#092b65]">

            {/* NAVBAR */}
            <nav className="sticky top-0 z-50 flex items-center justify-between bg-white/90 px-6 py-4 shadow-sm backdrop-blur-md md:px-12">

                <a href="/" className="flex items-center gap-2">
                    <HeartPulse className="h-11 w-11 text-blue-500" strokeWidth={2.5} />
                    <span className="text-2xl font-extrabold tracking-tight md:text-3xl">
                        Health<span className="text-blue-500">Race</span>
                    </span>
                </a>

                <div className="hidden items-center gap-9 font-semibold md:flex">
                    <a href="/" className="transition hover:text-blue-500">
                        Home
                    </a>
                    <a href="#features" className="transition hover:text-blue-500">
                        Features
                    </a>
                    <a href="#about" className="transition hover:text-blue-500">
                        About Us
                    </a>
                    <a href="#contact" className="transition hover:text-blue-500">
                        Contact
                    </a>
                </div>

                <div className="flex items-center gap-3">
                    <button className="hidden rounded-full p-2 hover:bg-blue-50 sm:block">
                        <Bell className="h-6 w-6" />
                    </button>

                    <button  onClick={() => navigate("/login")} className="rounded-full border border-blue-500 px-5 py-2 font-semibold transition hover:bg-blue-50"
                    >Login</button>

                    <button onClick={() => navigate("/register")} className="rounded-xl bg-blue-600 px-5 py-2 text-white hover:bg-blue-700">
                        Get Started
                    </button>
                </div>
            </nav>

            {/* HERO CAROUSEL */}
            <section className="relative mx-3 mt-3 overflow-hidden rounded-3xl bg-blue-100 md:mx-4">
                <div className="relative flex min-h-122.5 items-center bg-cover bg-center transition-all duration-700 md:min-h-135"
                    style={{ backgroundImage: `linear-gradient(90deg,rgba(235,247,255,0.98) 0%,rgba(225,242,255,0.90) 37%,rgba(225,242,255,0.12) 100%),url("${currentSlide.image}")`, }}>

                    <div className="relative z-10 max-w-2xl px-8 py-16 md:ml-24 md:px-0">

                        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-blue-200/70 px-5 py-2 font-semibold text-blue-800">
                            <HeartPulse className="h-5 w-5 text-blue-600" />
                            {currentSlide.tag}
                        </div>

                        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-[#092b65] md:text-6xl">
                            {currentSlide.title.map((line, index) => (
                                <React.Fragment key={index}>
                                    <span className={index === 2 ? "text-blue-500" : ""}>
                                        {line}
                                    </span>
                                    <br />
                                </React.Fragment>
                            ))}
                        </h1>

                        <p className="mt-5 max-w-lg text-base leading-relaxed text-blue-950 md:text-lg">
                            {currentSlide.description}
                        </p>

                        <div className="mt-7 flex flex-wrap gap-4">
                            <button
                                onClick={() => navigate("/register")}
                                className="rounded-full bg-[#092b65] px-7 py-3 font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-blue-700"
                            >
                                {currentSlide.button}
                                <ArrowRight className="ml-1 inline h-4 w-4" />
                            </button>

                            <a
                                href="#features"
                                className="rounded-full border-2 border-blue-500 px-7 py-3 font-bold text-blue-600 transition hover:bg-blue-500 hover:text-white"
                            >
                                <Play className="mr-1 inline h-4 w-4" />
                                {currentSlide.secondary}
                            </a>
                        </div>
                    </div>

                    {/* PREVIOUS BUTTON */}
                    <button
                        onClick={prevSlide}
                        aria-label="Previous slide"
                        className="absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-md transition hover:scale-110"
                    >
                        <ArrowLeft />
                    </button>

                    {/* NEXT BUTTON */}
                    <button
                        onClick={nextSlide}
                        aria-label="Next slide"
                        className="absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-md transition hover:scale-110"
                    >
                        <ArrowRight />
                    </button>

                    {/* DOTS */}
                    <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-3">
                        {slides.map((slide, index) => (
                            <button
                                key={index}
                                onClick={() => setActiveSlide(index)}
                                aria-label={`Go to slide ${index + 1}`}
                                className={`h-3 rounded-full border-2 border-blue-500 transition-all ${activeSlide === index
                                    ? "w-7 bg-blue-500"
                                    : "w-3 bg-white"
                                    }`}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section id="features" className="px-5 py-8 md:px-12">

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                    {features.map((feature, index) => {
                        const Icon = feature.icon;

                        return (
                            <div
                                key={index}
                                className="group flex items-center gap-4 rounded-3xl border border-blue-50 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                            >
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 transition group-hover:bg-blue-500 group-hover:text-white">
                                    <Icon className="h-9 w-9" />
                                </div>

                                <div className="flex-1">
                                    <h3 className="font-bold text-[#092b65]">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                        {feature.description}
                                    </p>
                                </div>

                                <ArrowRight className="h-5 w-5 shrink-0 text-blue-500 transition group-hover:translate-x-1" />
                            </div>
                        );
                    })}

                </div>
            </section>

            {/* HOW IT WORKS */}
            <section id="about" className="px-6 pb-20 pt-8 md:px-12">

                <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_2fr]">

                    <div>
                        <span className="rounded-full bg-blue-100 px-5 py-2 font-bold text-blue-700">
                            Simple Steps
                        </span>

                        <h2 className="mt-5 text-4xl font-extrabold text-[#092b65] md:text-5xl">
                            How It <span className="text-blue-500">Works</span>
                        </h2>

                        <p className="mt-4 max-w-sm text-lg text-slate-600">
                            Get started in just a few easy steps and take control of your health today.
                        </p>

                    </div>

                    <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 xl:grid-cols-4">

                        {steps.map((step, index) => {
                            const Icon = step.icon;

                            return (
                                <div key={index} className="relative text-center">

                                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                                        <Icon className="h-10 w-10" />
                                    </div>

                                    <span className="mx-auto -mt-3 flex h-7 w-7 items-center justify-center rounded-full bg-blue-700 text-sm font-bold text-white">
                                        {index + 1}
                                    </span>

                                    <h3 className="mt-4 font-bold text-[#092b65]">
                                        {step.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                        {step.description}
                                    </p>

                                </div>
                            );
                        })}

                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer id="contact" className="bg-[#092b65] px-8 py-10 text-white md:px-14">

                <div className="flex flex-col justify-between gap-8 md:flex-row">

                    <div>
                        <h2 className="text-3xl font-extrabold">
                            Health<span className="text-cyan-300">Race</span>
                        </h2>
                        <p className="mt-3 max-w-sm text-blue-100">
                            Your health journey, organised and accessible in one secure place.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-bold">Quick Links</h3>
                        <div className="mt-3 flex flex-col gap-2 text-blue-100">
                            <a href="/" className="hover:text-cyan-300">Home</a>
                            <a href="#features" className="hover:text-cyan-300">Features</a>
                            <a href="#about" className="hover:text-cyan-300">About Us</a>
                            <a href="#contact" className="hover:text-cyan-300">Contact</a>
                        </div>
                    </div>

                </div>

                <div className="mt-8 border-t border-blue-400/30 pt-5 text-center text-sm text-blue-200">
                    © 2026 HealthRace. All rights reserved.
                </div>

            </footer>

        </div>
    );
}

export default Home;
