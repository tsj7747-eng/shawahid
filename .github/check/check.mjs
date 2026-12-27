// فحص بلا مكتبات خارجية: صحة الكود، تطابق رقم الإصدار، المفاتيح السرية، والروابط الخارجية المسموح بها
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const root = process.argv[2] || '.', bad = [], T = f => fs.readFileSync(path.join(root, f), 'utf8');
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => ['.git', '.wrangler', 'node_modules'].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk('.'), html = T('index.html'); let n = 0;
for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) { if (/application\/json|type=.module/.test(m[1])) continue; n++; try { new vm.Script(m[2]); } catch (e) { bad.push('خطأ في كود الصفحة: ' + e.message); } }
try { new vm.Script(T('sw.js')); } catch (e) { bad.push('خطأ في sw.js: ' + e.message); }
const v = (html.match(/APP_VER="([\d.]+)"/) || [])[1]; if (JSON.parse(T('version.json')).v !== v) bad.push('version.json لا يطابق APP_VER'); if (!T('sw.js').includes("'shawahid-v" + v.replaceAll('.', '') + "'")) bad.push('اسم الكاش في sw.js لا يطابق الإصدار');
const SECRET = [['مفتاح خاص', /-----BEGIN [A-Z ]*PRIVATE KEY-----/], ['مفتاح JWK خاص', /"?\bd"?\s*:\s*"[A-Za-z0-9_-]{43}"/], ['رمز GitHub', /\bgh[pousr]_[A-Za-z0-9]{36}/], ['مفتاح API', /\b(sk-[A-Za-z0-9_-]{24,}|AIza[0-9A-Za-z_-]{35}|AKIA[0-9A-Z]{16})\b/], ['سر عميل', /client_secret["'\s:=]+[A-Za-z0-9_-]{16,}/i]];
for (const f of files) { if (/(^|[\\/])(\.dev\.vars|\.env|خاص)/.test(f) || /\.(pem|key|p12)$/.test(f)) bad.push('ملف سري في المستودع: ' + f); if (/\.(woff2?|png|jpg|pdf|bcmap|wasm)$/.test(f)) continue; const t = T(f); for (const [k, re] of SECRET) if (re.test(t)) bad.push(`${k} في ${f}`); }
const OK = ['cdn.jsdelivr.net', 'accounts.google.com'], src = [...html.matchAll(/(?:<script[^>]+src=|\.src\s*=\s*)["'](https?:\/\/([^/"']+)[^"']*)/g)]; for (const m of src) if (!OK.includes(m[2])) bad.push('سكربت من موقع غير معروف: ' + m[1]);
for (const m of html.matchAll(/https:\/\/cdn\.jsdelivr\.net\/npm\/([^"'\s]+)/g)) if (!/@\d+\.\d+/.test(m[1])) bad.push('مكتبة بلا رقم إصدار ثابت: ' + m[1]);
if (bad.length) { console.error('❌ ' + [...new Set(bad)].join('\n❌ ')); process.exit(1); } console.log(`✅ سليم: ${n} سكربت، ${files.length} ملف، الإصدار ${v}`);
