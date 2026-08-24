let recognition=null,isListening=false,currentItems=[],searchRecognition=null;
let selectedLanguage="en-IN";

document.addEventListener("DOMContentLoaded",()=>{loadItems();setupSearchInput();});

async function loadItems(){
 try{
  const r=await fetch("/api/items");
  if(!r.ok)throw Error("Unable to load items");
  currentItems=await r.json();renderItems();
 }catch(e){console.error(e);showError("Could not load your shopping list.");}
}

function renderItems(){
 const c=document.getElementById("shoppingList"),count=document.getElementById("itemCount");
 if(!c)return;
 if(!currentItems?.length){
  c.innerHTML=`<div class="empty-state"><div class="empty-icon">🛒</div><h3>Your list is empty</h3><p>Use your voice to add your first item.</p></div>`;
  if(count)count.textContent="0 items";return;
 }
 const active=currentItems.filter(x=>!x.completed),done=currentItems.filter(x=>x.completed);
 if(count)count.textContent=`${active.length} ${active.length===1?"item":"items"}`;
 c.innerHTML=[...active,...done].map(createItemHTML).join("");
}

function createItemHTML(item){
 const completed=item.completed?"completed":"",checked=item.completed?"checked":"";
 return `<div class="shopping-item ${completed}" data-id="${item.id}">
 <button class="item-check ${checked}" onclick="toggleItem(${item.id})">${item.completed?"✓":""}</button>
 <div class="item-icon">${getCategoryEmoji(item.category)}</div>
 <div class="item-details"><h3>${escapeHTML(item.name)}</h3><span>${escapeHTML(item.category||"Other")}</span></div>
 <div class="quantity-control"><button onclick="changeQuantity(${item.id},-1)">−</button><strong>${item.quantity}</strong><button onclick="changeQuantity(${item.id},1)">+</button></div>
 <button class="delete-button" onclick="deleteItem(${item.id})">×</button></div>`;
}

async function addItem(name,quantity=1){
 name=String(name||"").trim();
 if(!name)return showError("Please provide a product name.");
 try{
  const r=await fetch("/api/items",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,quantity})});
  const data=await r.json();
  if(!r.ok)throw Error(data.error||"Could not add item");
  await loadItems();showConfirmation(`${name} added to your list`);
 }catch(e){console.error(e);showError(e.message||"Could not add item.");}
}

async function deleteItem(id){
 try{
  const r=await fetch(`/api/items/${id}`,{method:"DELETE"});
  if(!r.ok)throw Error("Could not delete item");
  await loadItems();showConfirmation("Item removed");
 }catch(e){console.error(e);showError("Could not remove item.");}
}

async function toggleItem(id){
 try{
  const r=await fetch(`/api/items/${id}/toggle`,{method:"PATCH"});
  if(!r.ok)throw Error("Could not update item");
  await loadItems();
 }catch(e){console.error(e);showError("Could not update item.");}
}

async function changeQuantity(id,amount){
 const item=currentItems.find(x=>x.id===id);
 if(!item)return;
 const quantity=item.quantity+amount;
 if(quantity<1)return deleteItem(id);
 await modifyQuantity(id,quantity);
}

async function modifyQuantity(id,quantity){
 try{
  const r=await fetch(`/api/items/${id}`,{
   method:"PATCH",headers:{"Content-Type":"application/json"},
   body:JSON.stringify({quantity})
  });
  if(!r.ok)throw Error("Could not change quantity");
  await loadItems();
 }catch(e){console.error(e);showError("Could not change quantity.");}
}

function getCategoryEmoji(category){
 return {Dairy:"🥛",Produce:"🍎",Bakery:"🍞",Snacks:"🍫",Beverages:"☕",Other:"🛒"}[category]||"🛒";
}

function startListening(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR)return showError("Voice recognition is not supported. Please use Google Chrome.");
 if(isListening)return stopListening();

 recognition=new SR();
 Object.assign(recognition,{continuous:false,interimResults:true,lang:selectedLanguage,maxAlternatives:1});

 recognition.onstart=()=>{
  isListening=true;updateMicState(true);
  setVoiceStatus("Listening...");
  setVoiceText("I'm listening. Tell me what you need.");
 };

 recognition.onresult=e=>{
  let final="",interim="";
  for(let i=e.resultIndex;i<e.results.length;i++){
   const text=e.results[i][0].transcript;
   e.results[i].isFinal?final+=text:interim+=text;
  }
  const text=(final||interim).trim();
  if(text)setVoiceText(`"${text}"`);
  if(final.trim())processCommand(final.trim());
 };

 recognition.onerror=e=>{
  isListening=false;updateMicState(false);
  const msg={
   "not-allowed":"Microphone permission was denied. Allow microphone access in Chrome.",
   "no-speech":"No speech detected. Please speak clearly.",
   "audio-capture":"Microphone could not be detected."
  }[e.error]||`Voice recognition error: ${e.error}`;
  showError(msg);
 };

 recognition.onend=()=>{
  isListening=false;updateMicState(false);setVoiceStatus("Tap to speak");
 };

 try{recognition.start();}
 catch(e){console.error(e);isListening=false;updateMicState(false);}
}

function stopListening(){
 if(recognition&&isListening)recognition.stop();
 isListening=false;updateMicState(false);
}

function updateMicState(listening){
 const b=document.getElementById("micButton");
 if(b)b.classList.toggle("listening",listening);
}

function setVoiceStatus(text){
 const e=document.getElementById("micStatus");
 if(e)e.textContent=text;
}

function setVoiceText(text){
 const e=document.getElementById("voiceText");
 if(!e)return;
 e.classList.remove("voice-active");void e.offsetWidth;
 e.textContent=text;e.classList.add("voice-active");
}

async function processCommand(transcript){
 let command=transcript.toLowerCase().trim();
 if(!command)return;
 setVoiceStatus("Understanding...");

 if(command.startsWith("remove ")||command.startsWith("delete ")){
  const name=extractItemName(command.replace(/^(remove|delete)( the)?\s+/,""));
  return removeItemByName(name);
 }

 if(command.includes("change")&&command.includes("quantity")||
    command.includes("increase")||command.includes("decrease"))
  return processQuantityChange(command);

 const quantity=extractQuantity(command);
 let name=removeQuantityWords(extractItemName(command))
  .replace(/^(of|the|some|for)\s+/,"").trim();

 if(!name)return showError("I couldn't identify the product.");
 await addItem(name,quantity);
 setVoiceStatus("Added to your list");
}

function extractQuantity(text){
 const n=text.match(/\b(\d+)\b/);
 if(n&&+n[1]>0&&+n[1]<=100)return +n[1];
 const words={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
 for(const w in words)if(new RegExp(`\\b${w}\\b`,"i").test(text))return words[w];
 return 1;
}

function removeQuantityWords(text){
 return text
 .replace(/\b\d+\b/g," ")
 .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/gi," ")
 .replace(/\b(bottle|bottles|packet|packets|pack|packs|box|boxes|dozen|kg|kgs|kilograms?|g|grams?|l|litres?|liters?|ml|millilitres?|milliliters?)\b/gi," ")
 .replace(/\b(of|the)\b/gi," ")
 .replace(/\s+/g," ").trim();
}

function extractItemName(command){
 let text=command.toLowerCase().trim();
 const prefixes=[
  "i want to buy","i want","i need to buy","i need",
  "please add","please buy","please get me","please get",
  "add me","can you add","add","buy","get","put"
 ];
 for(const p of prefixes){
  if(text.startsWith(p+" ")){text=text.substring(p.length).trim();break;}
 }
 return removeQuantityWords(text).replace(/^(of|the|some|for)\s+/,"").replace(/\s+/g," ").trim();
}

async function removeItemByName(name){
 if(!name)return showError("Please tell me which item to remove.");
 const target=name.toLowerCase().trim();
 const item=currentItems.find(x=>{
  const n=x.name.toLowerCase();
  return n===target||n.includes(target)||target.includes(n);
 });
 if(!item)return showError(`${name} is not in your list.`);
 await deleteItem(item.id);
 setVoiceText(`"${name}" removed from your list.`);
}

async function processQuantityChange(command){
 let quantity=extractQuantity(command);
 const match=command.match(/(?:to|by)\s+(\d+)/);
 if(match)quantity=+match[1];

 let name=command
  .replace(/change|quantity|increase|decrease/gi,"")
  .replace(/to\s+\d+|by\s+\d+/gi,"")
  .replace(/\bfor\b/gi,"").trim();

 name=removeQuantityWords(name);
 if(!name)return showError("Please specify the item.");

 const target=name.toLowerCase();
 const item=currentItems.find(x=>{
  const n=x.name.toLowerCase();
  return n.includes(target)||target.includes(n);
 });

 if(!item)return showError(`${name} is not in your list.`);
 await modifyQuantity(item.id,quantity);
 showConfirmation(`${item.name} quantity changed to ${quantity}`);
}

function setupSearchInput(){
 const input=document.getElementById("searchInput");
 if(input)input.addEventListener("keydown",e=>{
  if(e.key==="Enter")searchProducts();
 });
}

async function searchProducts(customQuery=null){
 const input=document.getElementById("searchInput");
 const query=customQuery!==null?customQuery:input?.value.trim();
 if(!query)return showError("Enter a product to search.");

 try{
  const r=await fetch(`/api/products?q=${encodeURIComponent(query)}`);
  if(!r.ok)throw Error("Search failed");
  renderProducts(await r.json());
 }catch(e){console.error(e);showError("Could not search products.");}
}

function renderProducts(products){
 const c=document.getElementById("productResults");
 if(!c)return;

 if(!products?.length){
  c.innerHTML=`<div class="no-results"><div>🔍</div><h3>No products found</h3><p>Try another product, brand or category.</p></div>`;
  return;
 }

 c.innerHTML=products.map(p=>`
 <div class="product-card">
  <div class="product-image">${getCategoryEmoji(p.category)}</div>
  <div class="product-info">
   <span class="product-category">${escapeHTML(p.category)}</span>
   <h3>${escapeHTML(p.name)}</h3>
   <p>${escapeHTML(p.brand)} · ${escapeHTML(p.unit)}</p>
   <div class="product-meta"><span>★ ${p.rating}</span>${p.organic?'<span class="organic-tag">🌱 Organic</span>':""}</div>
  </div>
  <div class="product-buy"><strong>₹${p.price}</strong>
   <button onclick="addItem('${escapeJS(p.name)}',1)">+ Add</button>
  </div>
 </div>`).join("");
}

function quickSearch(query){
 const input=document.getElementById("searchInput");
 if(input)input.value=query;
 searchProducts(query);
}

function openSearch(){
 const section=document.getElementById("searchSection");
 if(section)section.scrollIntoView({behavior:"smooth",block:"start"});
 setTimeout(()=>document.getElementById("searchInput")?.focus(),500);
}

function startSearchListening(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR)return showError("Voice search requires Google Chrome.");
 if(searchRecognition)return;

 searchRecognition=new SR();
 Object.assign(searchRecognition,{continuous:false,interimResults:false,lang:selectedLanguage});

 searchRecognition.onstart=()=>showConfirmation("Listening for your search...");
 searchRecognition.onresult=e=>{
  const text=e.results[0][0].transcript.trim();
  const input=document.getElementById("searchInput");
  if(input)input.value=text;
  processSearchCommand(text);
 };
 searchRecognition.onerror=()=>showError("Voice search failed.");
 searchRecognition.onend=()=>searchRecognition=null;

 try{searchRecognition.start();}catch(e){searchRecognition=null;}
}

function processSearchCommand(text){
 let query=text.toLowerCase().trim(),maxPrice=null;
 const m=query.match(/(?:under|below|less than)\s+(?:₹|rs\.?|rupees?)?\s*(\d+)/i);
 if(m){maxPrice=+m[1];query=query.replace(m[0],"");}

 const input=document.getElementById("searchInput");
 if(input)input.value=query.trim();

 maxPrice!==null?searchProductsWithPrice(query.trim(),maxPrice):searchProducts(query.trim());
}

async function searchProductsWithPrice(query,maxPrice){
 try{
  const url=`/api/products?q=${encodeURIComponent(query)}&max_price=${encodeURIComponent(maxPrice)}`;
  const r=await fetch(url);
  if(!r.ok)throw Error("Price search failed");
  renderProducts(await r.json());
 }catch(e){console.error(e);showError("Could not complete the search.");}
}

async function getSubstitutes(productName){
 try{
  const r=await fetch(`/api/substitutes?name=${encodeURIComponent(productName)}`);
  if(!r.ok)throw Error("Substitute request failed");
  return await r.json();
 }catch(e){console.error(e);return [];}
}

function showConfirmation(message){showToast(message,"success");}
function showError(message){showToast(message,"error");}

function showToast(message,type="success"){
 document.querySelector(".vox-toast")?.remove();
 const toast=document.createElement("div");
 toast.className=`vox-toast ${type}`;
 toast.innerHTML=`<span class="toast-icon">${type==="success"?"✓":"!"}</span><span>${escapeHTML(message)}</span>`;
 document.body.appendChild(toast);
 setTimeout(()=>{
  toast.classList.add("hide");
  setTimeout(()=>toast.remove(),300);
 },2500);
}

function escapeHTML(value){
 if(value==null)return "";
 return String(value)
  .replace(/&/g,"&amp;").replace(/</g,"&lt;")
  .replace(/>/g,"&gt;").replace(/"/g,"&quot;")
  .replace(/'/g,"&#039;");
}

function escapeJS(value){
 if(value==null)return "";
 return String(value)
  .replace(/\\/g,"\\\\").replace(/'/g,"\\'")
  .replace(/"/g,'\\"').replace(/\n/g,"\\n").replace(/\r/g,"\\r");
}