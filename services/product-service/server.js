const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const SERVICE = process.env.product-service || 'product-service';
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
let products = [
 {id:1,name:'Laptop Pro 15',category:'Laptops',price:89999,description:'Powerful demo laptop'},
 {id:2,name:'Wireless Mouse',category:'Accessories',price:1499,description:'Wireless mouse'}
];
app.get('/', (req,res) => {
 const q=(req.query.q||'').toLowerCase(), category=req.query.category;
 res.json(products.filter(p => (!q || p.name.toLowerCase().includes(q)) && (!category || p.category===category)));
});
app.get('/:id', (req,res) => {
 const p=products.find(x=>x.id===Number(req.params.id));
 p ? res.json(p) : res.status(404).json({error:'Product not found'});
});
app.post('/', (req,res) => {
 const {name,category='Electronics',price,description=''}=req.body||{};
 if(!name || !Number.isFinite(Number(price))) return res.status(400).json({error:'name and numeric price required'});
 const p={id:Date.now(),name,category,price:Number(price),description}; products.push(p); res.status(201).json(p);
});
app.listen(PORT,()=>console.log(`${SERVICE} listening on ${PORT}`));
