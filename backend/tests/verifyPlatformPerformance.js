import http from 'node:http';
import mongoose from 'mongoose';
import assert from 'node:assert/strict';
import {MongoMemoryServer} from 'mongodb-memory-server';
import {createApp} from '../server.js';
import {performance} from 'node:perf_hooks';
let mongo,server;
try{
 mongo=await MongoMemoryServer.create({instance:{args:['--nounixsocket']}});await mongoose.connect(mongo.getUri());
 server=http.createServer(createApp());await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/api',results=[];let hits=0;
 for(let batch=0;batch<10;batch++)await Promise.all(Array.from({length:5},async(_,i)=>{const p=i%2===0?'/platform/public-status':'/health',start=performance.now(),r=await fetch(base+p);assert.equal(r.status,200);const payload=await r.json();assert(payload.success);if(payload.data?.cacheHit)hits++;results.push(performance.now()-start)}));
 results.sort((a,b)=>a-b);const pct=p=>results[Math.ceil(p*results.length)-1].toFixed(1);
 console.log('PASS: 50 local read-only HTTP requests, concurrency 5, no external load.');
 console.log('Measured in disposable local fixture: p50 '+pct(.5)+' ms; p95 '+pct(.95)+' ms; public-cache hits '+hits+'. Environmental measurements only, no production throughput guarantee.');
}catch(e){console.error(e);process.exitCode=1}finally{if(server)await new Promise(r=>server.close(r));await mongoose.disconnect();if(mongo)await mongo.stop()}
