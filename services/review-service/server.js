const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const SERVICE = process.env.review-service || 'review-service';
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
let reviews=[];
app.get('/product/:id', (req,res)=>res.json(reviews.filter(r=>r.productId===Number(req.params.id))));
app.post('/', (req,res)=>{
 const {productId,userId,rating,comment=''}=req.body||{};
 if(!productId || !userId || !Number.isInteger(Number(rating)) || rating<1 || rating>5) return res.status(400).json({error:'productId, userId and rating 1-5 required'});
 const r={id:reviews.length+1,productId:Number(productId),userId:Number(userId),rating:Number(rating),comment};
 reviews.push(r); res.status(201).json(r);
});
app.listen(PORT,()=>console.log(`${SERVICE} listening on ${PORT}`));
