import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextCoreWebVitals,
  {
    // Leer localStorage/Firebase tras montar es la forma segura de hidratar sin desajustes con el servidor.
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
  { ignores: [".next/", "coverage/", "node_modules/", "next-env.d.ts"] },
];

export default config;
