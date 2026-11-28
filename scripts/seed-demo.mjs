import {writeFileSync,mkdirSync} from 'node:fs';
import {saveProduct,saveParty} from '../src/lib/erp/masters.ts';
import {createOrder,receiveGoods,recordBill,createSale,postInvoice,recordPayment} from '../src/lib/erp/transactions.ts';

const s={version:1,company:{name:'Meridian Electricals',year:'2026–27',currency:'INR',invoicePrefix:'INV',notifications:true},products:[],customers:[],suppliers:[],orders:[],receipts:[],bills:[],quotes:[],invoices:[],payments:[],salesReturns:[],purchaseReturns:[],movements:[],journal:[],adjustments:[],activity:[]};
const products=[['LED Bulb · 9W','LED-009','Lighting',8500,12500,20,24],['LED Panel · 18W','PNL-018','Lighting',32000,46500,15,12],['Modular Switch · 6A','SW-006','Switchgear',4500,7200,30,120],['Copper Wire · 90m','WR-090','Cables',185000,235000,10,18],['MCB · Single Pole','MCB-032','Protection',16500,24000,15,42],['Extension Board · 4 Way','EXT-004','Accessories',24000,36500,10,8],['LED Tube Light · 20W','TUB-020','Lighting',15500,22500,20,32],['Ceiling Fan · 1200mm','FAN-120','Appliances',145000,195000,8,6]];
products.forEach(([name,sku,category,cost,price,reorder,opening])=>saveProduct(s,{name,sku,category,cost,price,reorder,opening,unit:'pcs',taxRate:0,date:'2026-06-01'}));
['Aarav Hardware','Brightline Stores','City Electricals','Northstar Traders','Sunrise Retail'].forEach((name,i)=>saveParty(s,{name,city:['Pune','Mumbai','Nashik','Nagpur','Thane'][i],phone:'00000 0000'+i,terms:'30 days'},'customers'));
['Lumina Supply Co.','Circuit Wholesale','Atlas Cable Works'].forEach((name,i)=>saveParty(s,{name,city:['Pune','Mumbai','Surat'][i],phone:'00000 0010'+i,terms:'30 days'},'suppliers'));
for(let i=0;i<6;i++){
    const date=`2026-${String(i+6).padStart(2,'0')}-05`,p=s.products[i%3];
    const order=createOrder(s,{supplier:s.suppliers[i%3].id,date,items:[{product:p.id,quantity:70+i*10,rate:p.cost,taxRate:0,discount:0}]});
    const receipt=receiveGoods(s,{order,product:p.id,quantity:70+i*10,date});
    const bill=recordBill(s,{receipt,date,reference:'DEMO-SUP-'+(i+1)});
    recordPayment(s,{direction:'disbursement',reference:bill,amount:Math.round(s.bills.at(-1).total*.6),date,mode:'Bank transfer'});
    const inv=createSale(s,{customer:s.customers[i%5].id,date:`2026-${String(i+6).padStart(2,'0')}-12`,due:`2026-${String(i+6).padStart(2,'0')}-28`,items:[{product:p.id,quantity:20+i*3,rate:p.price,taxRate:0,discount:0}]});
    postInvoice(s,{invoice:inv});
    recordPayment(s,{direction:'receipt',reference:inv,amount:Math.round(s.invoices.at(-1).total*.5),date:`2026-${String(i+6).padStart(2,'0')}-15`,mode:'UPI'});
}
for(let i=0;i<3;i++){
    const p=s.products[i+3],day='2026-11-'+(25+i);
    const id=createSale(s,{customer:s.customers[i].id,date:day,due:'2026-12-15',items:[{product:p.id,quantity:2+i,rate:p.price,taxRate:0,discount:0}]});
    postInvoice(s,{invoice:id});
}
createSale(s,{customer:s.customers[3].id,date:'2026-11-27',due:'2026-12-27',items:[{product:s.products[0].id,quantity:15}]},true);
createOrder(s,{supplier:s.suppliers[0].id,date:'2026-11-27',items:[{product:s.products[5].id,quantity:40},{product:s.products[7].id,quantity:20}]});
s.activity=s.invoices.slice(-5).map((i,n)=>({id:'ACT-'+(n+1),date:i.date,label:'Invoice posted',reference:i.id}));
mkdirSync(new URL('../data/prototype/',import.meta.url),{recursive:true});
writeFileSync(new URL('../data/prototype/demo-data.json',import.meta.url),JSON.stringify(s,null,2));
console.log('Fictional seed generated from the same transaction functions as the UI.');
