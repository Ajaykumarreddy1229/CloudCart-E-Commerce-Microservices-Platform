const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const SERVICE = process.env.order-service || 'order-service';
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
let nextId=1, orders=[];
app.get('/', (_req,res)=>res.json(orders));
app.post('/', (req,res) => {
 const {userId,items=[],cardNumber=''}=req.body||{};
 if(!userId || !Array.isArray(items) || !items.length) return res.status(400).json({error:'userId and items required'});
 const total=items.reduce((s,i)=>s+Number(i.price||0)*Number(i.quantity||1),0);
 const order={id:nextId++,userId:Number(userId),items,status:cardNumber==='0000'?'PAYMENT_FAILED':'CONFIRMED',total};
 orders.push(order); metrics.orders++; res.status(201).json(order);
});
app.listen(PORT,()=>console.log(`${SERVICE} listening on ${PORT}`));
