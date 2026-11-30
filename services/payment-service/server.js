const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const SERVICE = process.env.payment-service || 'payment-service';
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
let payments=[], id=1;
app.post('/', (req,res)=>{
 const {orderId,amount,cardNumber=''}=req.body||{};
 const success=cardNumber!=='0000';
 const payment={id:id++,orderId,status:success?'SUCCESS':'FAILED',amount:Number(amount||0)};
 payments.push(payment); success?metrics.paymentSuccess++:metrics.paymentFailed++;
 res.status(success?201:402).json(payment);
});
app.get('/', (_req,res)=>res.json(payments));
app.listen(PORT,()=>console.log(`${SERVICE} listening on ${PORT}`));
