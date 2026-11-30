const express=require('express');
const {createProxyMiddleware}=require('http-proxy-middleware');
const app=express();
const targets={
 auth:process.env.AUTH_URL||'http://auth-service',
 users:process.env.USER_URL||'http://user-service',
 products:process.env.PRODUCT_URL||'http://product-service',
 inventory:process.env.INVENTORY_URL||'http://inventory-service',
 cart:process.env.CART_URL||'http://cart-service',
 orders:process.env.ORDER_URL||'http://order-service',
 payments:process.env.PAYMENT_URL||'http://payment-service',
 shipping:process.env.SHIPPING_URL||'http://shipping-service',
 notifications:process.env.NOTIFICATION_URL||'http://notification-service',
 reviews:process.env.REVIEW_URL||'http://review-service'
};
app.get('/health',(_q,s)=>s.json({status:'ok',service:'api-gateway'}));
app.get('/ready',(_q,s)=>s.json({status:'ready'}));
app.get('/metrics',(_q,s)=>s.type('text/plain').send('# TYPE api_gateway_http_requests_total counter\napi_gateway_http_requests_total 1\n'));
for(const [path,target] of Object.entries(targets)){
 app.use('/api/'+path,createProxyMiddleware({target,changeOrigin:true,pathRewrite:{['^/api/'+path]:'/'} }));
}
app.use((_q,s)=>s.status(404).json({error:'Route not found'}));
app.listen(process.env.PORT||3000,()=>console.log('API Gateway listening'));
