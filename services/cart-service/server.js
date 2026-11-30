const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const SERVICE = process.env.cart-service || 'cart-service';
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
const carts = new Map();
app.get('/:userId', (req,res) => res.json({userId:Number(req.params.userId),items:carts.get(req.params.userId)||[]}));
app.post('/add', (req,res) => {
 const {userId,productId,name,price,quantity=1}=req.body||{};
 if(!userId || !productId || !name || !Number.isFinite(Number(price))) return res.status(400).json({error:'userId, productId, name and price required'});
 const items=carts.get(String(userId))||[];
 const old=items.find(x=>x.productId===Number(productId));
 if(old) old.quantity+=Number(quantity); else items.push({productId:Number(productId),name,price:Number(price),quantity:Number(quantity)});
 carts.set(String(userId),items); res.status(201).json({userId,items});
});
app.delete('/:userId', (req,res) => { carts.delete(req.params.userId); res.json({cleared:true}); });
app.listen(PORT,()=>console.log(`${SERVICE} listening on ${PORT}`));
