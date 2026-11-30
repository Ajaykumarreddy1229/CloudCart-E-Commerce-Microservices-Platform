const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const SERVICE = process.env.auth-service || 'auth-service';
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
app.post('/register', (req,res) => {
  const {name,email,password} = req.body || {};
  if (!name || !email || !password) return res.status(400).json({error:'name, email and password required'});
  res.status(201).json({message:'User registered (demo only)',user:{id:1,name,email}});
});
app.post('/login', (req,res) => {
  const {email,password} = req.body || {};
  if (!email || !password) return res.status(400).json({error:'email and password required'});
  res.json({token:'demo-token-not-for-production',user:{id:1,email}});
});
app.listen(PORT,()=>console.log(`${SERVICE} listening on ${PORT}`));
