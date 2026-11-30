import React,{useEffect,useMemo,useState} from 'react';
import{createRoot}from'react-dom/client';
import'./style.css';
function App(){
 const[products,setProducts]=useState([]),[query,setQuery]=useState(''),[category,setCategory]=useState('All');
 const[cart,setCart]=useState([]),[notice,setNotice]=useState('');
 useEffect(()=>{fetch('/api/products').then(r=>r.json()).then(setProducts).catch(()=>setNotice('Could not load products. Check backend services.'));},[]);
 const shown=useMemo(()=>products.filter(p=>(category==='All'||p.category===category)&&p.name.toLowerCase().includes(query.toLowerCase())),[products,category,query]);
 async function add(p){setCart(old=>[...old,{...p,quantity:1}]);setNotice(`${p.name} added to cart`);}
 async function checkout(){setNotice(cart.length?'Demo checkout: connect an authenticated order flow to complete purchase.':'Your cart is empty.');}
 return <><header><a className="brand" href="/">☁ CloudCart</a><nav><a href="#products">Shop</a><a href="#about">About</a><button className="cartbtn" onClick={()=>document.getElementById('cart').showModal()}>Cart ({cart.length})</button></nav></header>
 <main><section className="hero"><div><p className="eyebrow">EVERYDAY TECH, DELIVERED</p><h1>Find your next<br/><span>favorite thing.</span></h1><p>Explore devices and accessories for work, play and everything in between.</p><a className="primary" href="#products">Explore products</a></div><div className="hero-art">🛍️<span>NEW<br/>ARRIVALS</span></div></section>
 <section id="products"><div className="section-head"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Featured products</h2></div><input aria-label="Search products" placeholder="Search products..." value={query} onChange={e=>setQuery(e.target.value)}/></div>
 <div className="filters">{['All','Mobiles','Laptops','Electronics','Accessories'].map(c=><button className={category===c?'active':''} onClick={()=>setCategory(c)} key={c}>{c}</button>)}</div>
 <div className="grid">{shown.map(p=><article className="card" key={p.id}><div className="product-art">📦</div><p className="category">{p.category}</p><h3>{p.name}</h3><p className="description">{p.description}</p><div className="buy"><b>₹{Number(p.price).toLocaleString('en-IN')}</b><button onClick={()=>add(p)}>Add to cart</button></div></article>)}</div>
 {!shown.length&&<p className="empty">No matching products found.</p>}</section>
 <section id="about" className="about"><h2>Shopping made simple.</h2><p>CloudCart brings products, orders and customer experiences together in one place.</p></section></main>
 <footer>© {new Date().getFullYear()} CloudCart · Demo e-commerce platform</footer>
 <dialog id="cart"><div className="dialog-head"><h2>Your cart</h2><button onClick={()=>document.getElementById('cart').close()}>✕</button></div>{cart.map((p,i)=><p key={i}>{p.name} — ₹{p.price}</p>)}<button className="primary" onClick={checkout}>Continue to checkout</button></dialog>
 {notice&&<button className="toast" onClick={()=>setNotice('')}>{notice} ×</button>}</>;
}
createRoot(document.getElementById('root')).render(<App/>);
