// stdin: [nv u32, ni u32, target u32, pos f32*3nv, col f32*3nv, idx u32*ni] дараалал → stdout: [n u32, idx…]
import { pathToFileURL } from 'url'; const { MeshoptSimplifier: M } = await import(pathToFileURL(process.argv[2]).href); await M.ready; M.useExperimentalFeatures = true;
const C = []; for await (const c of process.stdin) C.push(c); const b = Buffer.concat(C), A = b.buffer.slice(b.byteOffset, b.byteOffset + b.length); let o = 0; const out = [];
while (o < A.byteLength) { const [nv, ni, t] = new Uint32Array(A, o, 3); o += 12; const p = new Float32Array(A, o, nv * 3); o += nv * 12; const c = new Float32Array(A, o, nv * 3); o += nv * 12; const i = new Uint32Array(A, o, ni); o += ni * 4; const [r] = M.simplifyWithAttributes(i, p, 3, c, 3, [.35, .35, .35], null, Math.min(ni, t), .12, ['Permissive']); out.push(new Uint32Array([r.length]), r); }
process.stdout.write(Buffer.concat(out.map(x => Buffer.from(x.buffer, x.byteOffset, x.byteLength))));
