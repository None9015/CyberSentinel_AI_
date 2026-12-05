import {createApp} from './app.js';
import {settings} from './config/settings.js';
const config=settings();const server=createApp(config);server.on('error',()=>{console.error('Unable to start Cyber Sentinel; check host and port.');process.exitCode=1;});server.listen(config.port,config.host,()=>console.log(`Cyber Sentinel AI website: http://${config.host}:${config.port}`));for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{server.close(()=>process.exit(0));setTimeout(()=>process.exit(1),5000).unref();});
