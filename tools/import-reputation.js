// Import an authorized local PhishTank JSON or one-URL-per-line feed.
// No network calls and no raw phishing URLs are written into the repository.
import {readFileSync,statSync,writeFileSync} from 'node:fs';
import {parseReputationFeed} from '../src/engine/reputation.js';
const filename=process.argv[2];
if(!filename){console.error('Usage: node tools/import-reputation.js PATH_TO_AUTHORIZED_FEED');process.exit(1);}
try{if(statSync(filename).size>10000000)throw Error('Feed too large');const data=parseReputationFeed(readFileSync(filename,'utf8'));const {rejected,...snapshot}=data;writeFileSync(new URL('../src/config/reputation-data.js',import.meta.url),'// Locally imported reputation snapshot; review provider terms before redistribution.\nexport const bundledReputation = Object.freeze('+JSON.stringify(snapshot)+');\n');console.log(`Imported ${snapshot.hashes.length} exact URL hashes; ${rejected} invalid rows skipped. Run npm run build:offline and restart the server.`);}catch{console.error('Import failed. Existing snapshot unchanged. Check file format and size.');process.exit(1);}
