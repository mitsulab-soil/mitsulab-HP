(()=>{
 let hour='sunset';
 try{hour=['day','sunset','night'][sessionStorage.getItem('island-light')]||hour}catch{}
 document.documentElement.dataset.isleLight=hour;
 const n=new URLSearchParams(location.search).get('exhibit');
 const door=document.querySelector('.isle-trail.port .door');
 if(door&&/^[2-4]$/.test(n))door.href='index.html#room-port-'+n;
})();
