export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-6 text-center text-[#FAFAFA]">
      <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">404</p>
      <h1 className="mt-2 font-heading text-3xl font-bold">Portfolio not found</h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        This fullnesslabs.online subdomain does not exist or is not currently published.
      </p>
      <a
        href="https://fullnesslabs.online"
        className="mt-6 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
      >
        Visit Fullness Labs
      </a>
    </main>
  );
}
