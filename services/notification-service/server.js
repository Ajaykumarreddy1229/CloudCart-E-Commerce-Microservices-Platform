const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const SERVICE = process.env.notification-service || 'notification-service';
const metrics = {requests:0,orders:0,paymentSuccess:0,paymentFailed:0};
app.use((req,res,next)=>{ if(req.path!='/metrics') metrics.requests++; next(); });
app.get('/health',(_req,res)=>res.json({status:'ok',service:SERVICE}));
app.get('/ready',(_req,res)=>res.json({status:'ready'}));
app.get('/metrics',(_req,res)=>{
 res.type('text/plain').send(
  '# HELP service_http_requests_total Total HTTP requests\n'+
  '# TYPE service_http_requests_total counter\n'+`${SERVICE.replace(/-/g,'_')}_http_requests_total ${metrics.requests}\n`+
  `${SERVICE.replace(/-/g,'_')}_orders_created_total ${metrics.orders}\n`+
  `${SERVICE.replace(/-/g,'_')}_payment_success_total ${metrics.paymentSuccess}\n`+
  `${SERVICE.replace(/-/g,'_')}_payment_failed_total ${metrics.paymentFailed}\n`
 );
});
let notifications=[];
app.get('/', (_req,res)=>res.json(notifications));
app.post('/', (req,res)=>{
 const {userId,message}=req.body||{};
 if(!message) return res.status(400).json({error:'message required'});
 const n={id:notifications.length+1,userId:userId||null,message,createdAt:new Date().toISOString()};
 notifications.push(n); res.status(201).json(n);
});
app.listen(PORT,()=>console.log(`${SERVICE} listening on ${PORT}`));
