import dns from "node:dns";

// Windows often fails Atlas SRV lookups (`querySrv ECONNREFUSED`) because the
// system DNS can't resolve SRV records. Point Node's resolver at Google +
// Cloudflare public DNS and prefer IPv4.
dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

console.log("🔧 DNS configured (Google + Cloudflare, IPv4-first)");
