/**
 * Lê uma variável do `.env`. No Node 22, espaço depois de `NOME=` faz a linha seguinte virar o
 * valor: uma chave secreta sairia como se fosse outra coisa. Melhor parar do que seguir.
 */
export function readEnv(name: string, env = process.env): string | undefined {
  const value = env[name]?.trim();
  const swallowed = value?.match(/^([A-Z][A-Z0-9_]*)=/)?.[1];
  if (swallowed)
    throw new Error(`No .env, apague os espaços depois de "${name}=": eles escondem ${swallowed}.`);
  return value || undefined;
}
