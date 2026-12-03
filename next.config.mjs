/** @type {import('next').NextConfig} */
const nextConfig = {
  // Oculta el botón de Next.js ("N / Issues") que solo aparece en desarrollo.
  devIndicators: false,
  // Next 16 genera AGENTS.md por su cuenta; aquí las reglas para agentes viven en CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
