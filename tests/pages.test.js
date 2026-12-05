import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
test('Pages retains the offline engine and adds only the opt-in public feed',()=>{const script=p=>read(p).split('<script>')[1].split('</script>')[0];const offline=script('OPEN-CYBER-SENTINEL.html');const hosted=script('docs/index.html');assert.ok(hosted.includes('initIntel({load:loadPublicIntel})'));assert.equal(hosted.slice(0,hosted.indexOf('// Only an explicitly enabled public feed request.')).trim(),offline.slice(0,offline.lastIndexOf('initIntel();')).trim());});
test('Pages has no server files or environment files',()=>assert.deepEqual(readdirSync(new URL('docs/',root)).sort(),['.nojekyll','index.html']));
test('Pages is self-contained with no root-relative resources',()=>{const html=read('docs/index.html');assert.doesNotMatch(html,/<(?:script|link|img)\b[^>]*\b(?:src|href)=["']\//i);assert.doesNotMatch(html,/<a\b[^>]*href=["']\/["']/i);assert.match(html,/connect-src https:\/\/raw\.githubusercontent\.com\/cisagov\/kev-data\/develop\/known_exploited_vulnerabilities\.json https:\/\/raw\.githubusercontent\.com\/Phishing-Database\/Phishing\.Database\/master\/phishing-domains-ACTIVE\.txt;/);});
test('environment files are excluded from Git',()=>{assert.match(read('.gitignore'),/^\.env$/m);assert.match(read('.gitignore'),/^\.env\.\*$/m);assert.ok(!existsSync(new URL('.env',root)));});
