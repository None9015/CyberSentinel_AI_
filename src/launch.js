import {existsSync} from 'node:fs';
import {execFile} from 'node:child_process';
import {settings} from './config/settings.js';
import {createApp} from './app.js';
try {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const config={...settings(),host:'127.0.0.1'};
  const server=createApp(config);
  const listen=port=>new Promise((resolve,reject)=>{const fail=e=>{server.off('listening',ready);reject(e);};const ready=()=>{server.off('error',fail);resolve();};server.once('error',fail);server.once('listening',ready);server.listen(port,config.host);});
  try {await listen(config.port);} catch(e){if(e.code!=='EADDRINUSE')throw e;console.log(`Port ${config.port} is busy; choosing a free local port.`);await listen(0);}
  const url=`http://127.0.0.1:${server.address().port}/`;
  console.log(`Cyber Sentinel AI is ready: ${url}\nKeep this window open. Press Ctrl+C to stop.`);
  server.on('error',e=>console.error('Server error:',e.code||'unknown'));
  if(process.platform==='win32'&&!process.argv.includes('--no-open'))execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],e=>{if(e)console.log('Browser could not be opened automatically. Open the URL above manually.');});
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{server.close(()=>process.exit(0));setTimeout(()=>process.exit(1),5000).unref();});
} catch(e){console.error('Startup failed:',e.code||e.message);process.exitCode=1;}
