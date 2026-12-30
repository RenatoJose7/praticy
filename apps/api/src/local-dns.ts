import dns from "node:dns";

/** O fetch do Node usa dns.lookup com opções, inclusive all para conexões duplas. */
export function useSupabaseIPv4(url: string) {
  const host = new URL(url).hostname;
  const previous = dns.lookup;
  const scoped = new Proxy(previous, {
    apply(target, receiver, args) {
      const [name, options] = args;
      if (name === host && options && typeof options === "object" && !options.family) {
        args[1] = { ...options, family: 4 };
      }
      return Reflect.apply(target, receiver, args);
    },
  });
  dns.lookup = scoped;
  return () => {
    if (dns.lookup === scoped) dns.lookup = previous;
  };
}
