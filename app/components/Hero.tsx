import React from "react";

function Hero() {
  return (
    <section
      className="relative min-h-screen overflow-hidden border border-neutral-200 bg-[#f7f7f3] bg-cover bg-center bg-no-repeat text-neutral-950"
      style={{ backgroundImage: "url('/hero.webp')" }}
    >
      <div className="absolute inset-0 bg-white/18" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/90 to-white/0" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-white/88 to-white/0" />
      <div className="absolute inset-y-0 left-0 w-[48rem] bg-gradient-to-r from-white/82 via-white/46 to-white/0" />

      <header className="relative z-10 flex items-center justify-between px-5 py-6 sm:px-9 md:px-14 lg:px-20">
        <a
          href="#"
          className="flex items-center gap-3"
          aria-label="AdAgent home"
        >
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-neutral-950 text-sm font-semibold text-white">
            A
          </span>
          <span className="text-xl font-semibold sm:text-2xl">AdAgent</span>
        </a>

        <nav className="hidden items-center gap-8 text-sm font-medium text-neutral-700 md:flex">
          <a href="#features" className="transition hover:text-neutral-950">
            Features
          </a>
          <a href="#pricing" className="transition hover:text-neutral-950">
            Pricing
          </a>
          <a href="#blog" className="transition hover:text-neutral-950">
            Blog
          </a>
          <a href="#docs" className="transition hover:text-neutral-950">
            Docs
          </a>
        </nav>

        <a
          href="#generator"
          className="inline-flex h-11 items-center gap-3 rounded-lg bg-neutral-950 px-5 text-sm font-medium text-white transition hover:bg-neutral-800"
        >
          Try for free
        </a>
      </header>

      <div className="relative z-10 flex min-h-[calc(100vh-96px)] items-end px-5 pb-16 pt-20 sm:px-9 sm:pb-20 md:px-14 lg:px-20">
        <div className="w-full max-w-4xl">
          <h1 className="max-w-4xl text-6xl font-medium leading-[0.95] text-neutral-900 sm:text-7xl md:text-8xl lg:text-9xl">
            Ad copy generation at your fingertips
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-neutral-700 sm:text-lg">
            Create sharper ads with AI agents that write, critique, and improve
            every variation before you launch.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <a
              href="#generator"
              className="inline-flex h-12 w-fit items-center gap-3 rounded-lg bg-neutral-950 px-5 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Try for free
            </a>
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label="Open assistant"
        className="absolute bottom-5 right-5 z-10 grid h-12 w-12 place-items-center rounded-full bg-blue-600 text-white shadow-sm transition hover:bg-blue-500"
      >
        <span className="h-4 w-4 rounded-sm border-2 border-white" />
      </button>
    </section>
  );
}

export default Hero;
