(()=>{
  const CATALOG_URL='ets2-official-cargos.json?v=scs-2027-20261206';
  const GRID='workCatalogGrid',STATUS='workCatalogStatus';
  let items=[],visible=80,completionFilter='all',query='',catalogTotal=0,passengerCount=0;

  const clean=v=>String(v||'').trim();
  const norm=v=>clean(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rx=v=>String(v).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const currentLive=()=>{try{return typeof lastLive!=='undefined'?lastLive:null}catch(_){return null}};
  const liveCargo=t=>{try{if(typeof cargoOf==='function')return clean(cargoOf(t))}catch(_){}return clean(t?.cargo_name||t?.cargo||t?.telemetry?.job?.cargoName)};
  const liveSource=t=>{try{if(typeof sourceOf==='function')return clean(sourceOf(t))}catch(_){}return clean(t?.source_city||t?.source||t?.telemetry?.job?.sourceCity)};
  const liveDestination=t=>{try{if(typeof destinationOf==='function')return clean(destinationOf(t))}catch(_){}return clean(t?.destination_city||t?.destination||t?.telemetry?.job?.destinationCity)};
  const isFresh=t=>{try{if(typeof fresh==='function')return fresh(t)}catch(_){}const d=Date.parse(t?.updated_at||'');return Number.isFinite(d)&&Date.now()-d<45000};
  const liveOnJob=t=>!!(t&&isFresh(t)&&liveCargo(t));

  // Tradução somente visual. O nome oficial original continua preservado em item.name.
  const PT_TERMS={
    'Agricultural Telehandler':'Manipulador telescópico agrícola','Autonomous Tractor':'Trator autônomo','Cotton Harvester':'Colheitadeira de algodão','Crawler Tractor':'Trator de esteiras','Disc Harrows':'Grades de discos','Disk Mower':'Segadeira de discos','Forage Harvester':'Colheitadeira de forragem','Log Harvester':'Colheitadeira florestal','Mower Conditioner':'Segadeira condicionadora','Round Baler':'Enfardadeira de fardos redondos','Square Baler':'Enfardadeira de fardos quadrados','Fertilizer Spreader':'Distribuidor de fertilizante','Rotary Rakes':'Enleiradores rotativos','Auger Wagon':'Carreta graneleira com rosca','Telescopic Handler':'Manipulador telescópico','Wheel Loader':'Pá carregadeira','Backhoe Loader':'Retroescavadeira','Skid-Steer Loader':'Minicarregadeira','Excavator':'Escavadeira','Underground Loader':'Carregadeira subterrânea','Articulated Hauler':'Caminhão articulado','Crawler Carrier':'Transportador de esteiras','Electric Mini Excavator':'Mini escavadeira elétrica','Forestry Crawler Excavator':'Escavadeira florestal de esteiras','Mini Excavator':'Mini escavadeira','Mobile Crane':'Guindaste móvel','Rock Bucket':'Caçamba para rocha','Haul Truck Chassis':'Chassi de caminhão fora de estrada','Excavator Bucket':'Caçamba de escavadeira','Site Dumper':'Dumper de obra','Electric Dumpster':'Dumper elétrico','Asphalt Miller':'Fresadora de asfalto','Mobile Crusher':'Britador móvel','Mobile Screener':'Peneira móvel','Mobile Stacker':'Empilhador móvel','Mobile Traction Winch':'Guincho de tração móvel','Material Handler':'Manipulador de materiais','Log Stacker':'Empilhador de toras','Rough Terrain Forklift':'Empilhadeira todo-terreno','Forklifts':'Empilhadeiras','Forklift':'Empilhadeira','Dozer Crawl':'Trator de esteiras','Compactor':'Compactador','Roller':'Rolo compactador','Driller':'Perfuratriz','Mulcher':'Triturador florestal','Skidder':'Trator florestal arrastador','Forwarder':'Trator florestal transportador','Planter':'Plantadeira','Sprayer':'Pulverizador','Tractors':'Tratores','Tractor':'Trator',
    'Diesel Generators':'Geradores a diesel','Fuel Tanker':'Caminhão-tanque de combustível','Fuel Tanks':'Tanques de combustível','Fuel Oil':'Óleo combustível','Food Oil':'Óleo alimentício','Motor Oil':'Óleo de motor','Olive Oil':'Azeite de oliva','Coconut Oil':'Óleo de coco','Kerosene':'Querosene','LPG':'GLP','Petrol':'Gasolina','Propane':'Propano',
    'Almond':'Amêndoa','Apples':'Maçãs','Basil':'Manjericão','Canned Beans':'Feijão enlatado','Canned Beef':'Carne bovina enlatada','Canned Pork':'Carne suína enlatada','Canned Sardines':'Sardinhas enlatadas','Canned Tuna':'Atum enlatado','Beans':'Feijão','Beef':'Carne bovina','Pork':'Carne suína','Chicken Meat':'Carne de frango','Cauliflower':'Couve-flor','Chewing Gums':'Chicletes','Fish Fingers':'Palitos de peixe','Grapes':'Uvas','Olive Trees':'Oliveiras','Olives':'Azeitonas','Onions':'Cebolas','Oranges':'Laranjas','Packaged Food':'Alimentos embalados','Pears':'Peras','Pet Food':'Ração para animais','Potatoes':'Batatas','Salmon Fillet':'Filé de salmão','Tomatoes':'Tomates','Carrots':'Cenouras','Peas':'Ervilhas','Plums':'Ameixas','Garlic':'Alho','Fresh Herbs':'Ervas frescas','Honey':'Mel','Nuts':'Nozes','Watermelons':'Melancias',
    'Beverages':'Bebidas','Bottled Water':'Água engarrafada','Carbonated Water':'Água gaseificada','Canned Iced Coffee':'Café gelado enlatado','Empty Wine Barrels':'Barris de vinho vazios','Empty Wine Bottles':'Garrafas de vinho vazias','Juice Concentrate':'Concentrado de suco','Non-alcoholic Beer':'Cerveja sem álcool','Lemonade':'Limonada','Maple Syrup':'Xarope de bordo',
    'Logs':'Toras','Lumber':'Madeira serrada','Packed Lumber':'Madeira serrada embalada','Sawdust Panels':'Painéis de serragem','Wood Bark':'Casca de madeira','Wood Chipper':'Picador de madeira','Wood Shavings':'Aparas de madeira','Wooden Beams':'Vigas de madeira','Containerized Trees':'Árvores em contêineres','IBC Containers':'Contêineres IBC','Large Containers':'Contêineres grandes',
    'Campervans':'Motorhomes','Cars':'Carros','Luxury SUVs':'SUVs de luxo','Pickups':'Picapes','Train Undercarriage':'Chassi ferroviário','Used Car Batteries':'Baterias automotivas usadas','Vans':'Vans','Motorcycle Tyres':'Pneus de motocicleta','Motorcycles':'Motocicletas','Scooters':'Scooters','Carbon Black Powder':'Pó de negro de fumo',
    'Acetylene':'Acetileno','Anhydrous Ammonia':'Amônia anidra','Arsenic':'Arsênio','Boric Acid':'Ácido bórico','Brake Fluid':'Fluido de freio','Chemical Granules':'Grânulos químicos','Chemical Sorbent':'Sorbente químico','Hot Chemicals':'Produtos químicos aquecidos','Hydrochloric Acid':'Ácido clorídrico','Sulphuric Acid':'Ácido sulfúrico','Chemicals':'Produtos químicos','Chlorine':'Cloro','Fertilizer':'Fertilizante','Pesticides':'Pesticidas','Acid':'Ácido',
    'Bricks':'Tijolos','Cement':'Cimento','Chimney Systems':'Sistemas de chaminé','Concrete Beams':'Vigas de concreto','Concrete Centring':'Escoramento de concreto','Concrete Stairs':'Escadas de concreto','Construction Staircase':'Escadaria de construção','Granite Cubes':'Blocos de granito','Gravel':'Cascalho','Marble Blocks':'Blocos de mármore','Marble Slab':'Placa de mármore','Roof Tiles':'Telhas','Sand':'Areia','Sandwich Panels':'Painéis sanduíche',
    'Aluminium Ingots':'Lingotes de alumínio','Aluminium Profiles':'Perfis de alumínio','Copper Roof Gutters':'Calhas de cobre','Heavy Metals':'Metais pesados','Iron Pipes':'Tubos de ferro','Metal Beams':'Vigas metálicas','Metal Cans':'Latas metálicas','Metal Centring':'Escoramento metálico','Metal Coil':'Bobina metálica','Steel Cord':'Cordão de aço','Office Paper':'Papel de escritório','Computer Processors':'Processadores de computador','High-Tech Device':'Dispositivo de alta tecnologia','Electronics':'Eletrônicos','Furniture':'Móveis','Tableware':'Louças','Glass Panels':'Painéis de vidro','Packed Glass':'Vidro embalado','Backflow Preventers':'Válvulas de retenção','Gas Pipeline Parts':'Peças de gasoduto','Large Tubes':'Tubos grandes','Plastic Pipes':'Tubos plásticos','High Voltage Cables':'Cabos de alta tensão','Industrial Cable Reel':'Bobina de cabo industrial',
    'Aircraft Tyres':'Pneus de aeronave','Boiler Part':'Peça de caldeira','Compact Generators':'Geradores compactos','Giant Silo':'Silo gigante','Heat Exchanger':'Trocador de calor','Huge Tyres':'Pneus gigantes','Industrial Condenser':'Condensador industrial','Mobile Air Compressor':'Compressor de ar móvel','Pressure Tank':'Tanque de pressão','Reservoir Tank':'Tanque reservatório','Truck Tyres':'Pneus de caminhão','Wind Turbine Blade':'Pá de turbina eólica','Wind Turbine Nacelle':'Nacele de turbina eólica','Wind Turbine Tower':'Torre de turbina eólica','Locomotive':'Locomotiva','Transformer':'Transformador','Tyres':'Pneus',
    'Coal':'Carvão','Ore':'Minério','Barley':'Cevada','Big-Bags of Seeds':'Big-bags de sementes','Dryers':'Secadores','Flour':'Farinha','Rice':'Arroz','Rye':'Centeio','Wheat':'Trigo','Young Seedlings':'Mudas jovens','Live Cattle':'Gado vivo','Live Pigs':'Porcos vivos','Sheep Wool':'Lã de ovelha','Stone Wool':'Lã de rocha','Straw Bales':'Fardos de palha','Coconut Milk':'Leite de coco','Cottage Cheese':'Queijo cottage','Dry Milk':'Leite em pó','Goat Cheese':'Queijo de cabra','Peanut Butter':'Manteiga de amendoim','Soy Milk':'Leite de soja','Cheese':'Queijo','Milk':'Leite','Yoghurt':'Iogurte',
    'Hospital Waste':'Lixo hospitalar','Medical Equipment':'Equipamentos médicos','Medical Vaccines':'Vacinas médicas','Scrap Metals':'Metais de sucata','Used Plastics':'Plásticos usados','Luxury Yacht':'Iate de luxo','Service Boat':'Barco de serviço','Yacht':'Iate','Helicopter':'Helicóptero','Fresh Fish':'Peixe fresco','Frozen Hake':'Pescada congelada','Frozen Octopi':'Polvos congelados','Ice Cream':'Sorvete',
    'Air Conditioners':'Ar-condicionados','Airmail':'Correio aéreo','Ammunition':'Munição','Atlantic Cod Fillet':'Filé de bacalhau-do-atlântico','Batteries':'Baterias','Brake Pads':'Pastilhas de freio','Clothes':'Roupas','Contaminated Material':'Material contaminado','Corks':'Rolhas','Cut Flowers':'Flores cortadas','Cyanide':'Cianeto','Disinfectant':'Desinfetante','Dynamite':'Dinamite','Electrical Wiring':'Fiação elétrica','Empty Barrels':'Barris vazios','Empty Pallets':'Paletes vazios','Empty Spool':'Carretel vazio','Excavated Soil':'Solo escavado','Exhaust Systems':'Sistemas de escapamento','Explosives':'Explosivos','Fireworks':'Fogos de artifício','Floor Panels':'Painéis de piso','Fluorine':'Flúor','Graphite Grease':'Graxa de grafite','Grass Rolls':'Rolos de grama','Guard Rails':'Defensas metálicas','Gummy Bears':'Balas de goma','Harvesting Bins':'Caixas de colheita','High Pressure Slide Valves':'Válvulas deslizantes de alta pressão','Horse Trailer':'Reboque para cavalos','Lamb Stomachs':'Estômagos de cordeiro','Liver Paste':'Patê de fígado','Low Bed Semi-trailers':'Semirreboques prancha baixa','Mason Jars':'Potes de conserva','Massive Tech Part':'Peça tecnológica de grande porte','Mercuric Chloride':'Cloreto de mercúrio','Natural Rubber':'Borracha natural','Nylon Cord':'Cordão de náilon','Oil Filters':'Filtros de óleo','Outdoor Floor Tiles':'Pisos externos','Performance Forks':'Garfos de alto desempenho','Plant Substrate':'Substrato para plantas','Plastic Film Rolls':'Rolos de filme plástico','Plastic Granules':'Grânulos plásticos','Plumbing Supplies':'Materiais hidráulicos','Polystyrene Boxes':'Caixas de poliestireno','Post Packages':'Encomendas postais','Potassium Hydroxide':'Hidróxido de potássio','Potted Flowers':'Flores em vasos','Precast Stairs':'Escadas pré-moldadas','Protective Clothing':'Roupas de proteção','Reflective Posts':'Balizadores refletivos','Reinforcing Bars':'Barras de aço para reforço','Roofing Felt':'Manta asfáltica','Rooflights':'Claraboias','Salt & Spices':'Sal e especiarias','Sausages':'Salsichas','Scaffolding':'Andaimes','Sealed Bearings':'Rolamentos vedados','Shock Absorbers':'Amortecedores','Smoked Eel':'Enguia defumada','Smoked Sprats':'Espadilhas defumadas','Sodium Hydroxide':'Hidróxido de sódio','Sodium Hypochlorite':'Hipoclorito de sódio','Spherical Valves':'Válvulas esféricas','Square Tubing':'Tubos quadrados','Stone Dust':'Pó de pedra','Stones':'Pedras','Toys':'Brinquedos','Tracks':'Faixas','Train Axles':'Eixos ferroviários','Transmissions':'Transmissões','Truck Batteries':'Baterias de caminhão','Truck Rims':'Rodas de caminhão','Trucks':'Caminhões','Used Packaging':'Embalagens usadas','Ventilation Shaft':'Duto de ventilação','Wall Panels':'Painéis de parede','Water Tank':'Tanque de água','Wheels with Volvo Rims':'Rodas com aros Volvo','White Phosphorus':'Fósforo branco','Work Clothes':'Roupas de trabalho',
    'Generators':'Geradores','Compressor':'Compressor','Caviar':'Caviar','Chocolate':'Chocolate','Pasta':'Massa','Sugar':'Açúcar','Magnesium':'Magnésio','Neon':'Neônio','Nitrocellulose':'Nitrocelulose','Nitrogen':'Nitrogênio','Oil':'Óleo','Potassium':'Potássio','Prosciutto':'Presunto cru','Pumps':'Bombas','Radiators':'Radiadores','Silica':'Sílica','Sodium':'Sódio','Sulphur':'Enxofre','Vinegar':'Vinagre','Hydrogen':'Hidrogênio','Ethane':'Etano','Ketchup':'Ketchup','Lavender':'Lavanda','Mozzarella':'Mussarela','Pesto':'Pesto','Gnocchi':'Nhoque','Lead':'Chumbo','large':'grandes','small':'pequenos'
  };
  const PT_DLC={'Launch':'Jogo base','Farm Machinery':'Máquinas Agrícolas','Forest Machinery':'Máquinas Florestais','Heavy Cargo Pack':'Pacote de Cargas Pesadas','High Power Cargo Pack':'Pacote de Cargas de Alta Potência','Special Transport':'Transporte Especial','Volvo Construction Equipment':'Equipamentos de Construção Volvo','Bobcat Cargo Pack':'Pacote de Cargas Bobcat','JCB Equipment Pack':'Pacote de Equipamentos JCB','KRONE Agriculture Equipment':'Equipamentos Agrícolas KRONE','Feldbinder Trailer Pack':'Pacote de Reboques Feldbinder','Krone Trailer Pack':'Pacote de Reboques Krone'};
  const PT_PAIRS=Object.entries(PT_TERMS).sort((a,b)=>b[0].length-a[0].length);
  function toPt(name){let out=clean(name);PT_PAIRS.forEach(([en,pt])=>{out=out.replace(new RegExp('\\b'+rx(en)+'\\b','gi'),pt)});return out}
  function dlcPt(dlc){let out=clean(dlc);Object.entries(PT_DLC).sort((a,b)=>b[0].length-a[0].length).forEach(([en,pt])=>{out=out.replace(new RegExp(rx(en),'gi'),pt)});return out}

  function injectStyle(){
    if(document.getElementById('gatFullCargoCatalogStyle'))return;
    const s=document.createElement('style');s.id='gatFullCargoCatalogStyle';s.textContent=`
.full-cargo-toolbar{display:flex;align-items:center;gap:10px;margin:14px 0 16px}.full-cargo-search{flex:1;min-width:0;border:1px solid #27445d;border-radius:11px;background:#09131d;color:#eef7ff;padding:11px 13px;font:700 11px/1.2 "Segoe UI",sans-serif;outline:none}.full-cargo-search:focus{border-color:#3187c2;box-shadow:0 0 0 3px rgba(49,135,194,.12)}.full-cargo-filter{border:1px solid #27445d;border-radius:11px;background:#09131d;color:#eef7ff;padding:11px 13px;font:700 11px/1.2 "Segoe UI",sans-serif;max-width:100%}.full-cargo-filter:focus-visible{outline:2px solid #3187c2;outline-offset:2px}.full-cargo-count{white-space:nowrap;color:#7893a9;font-size:10px;font-weight:800}.full-cargo-live{margin:12px 0 16px;border:1px solid #24628f;border-radius:14px;background:linear-gradient(135deg,#0a1a27,#081119);padding:14px 16px;display:none}.full-cargo-live.show{display:block}.full-cargo-live.match{border-color:#21855c}.full-cargo-live-head{display:flex;justify-content:space-between;gap:12px;align-items:center}.full-cargo-live-head b{font-size:10px;color:#79c9ff;letter-spacing:.05em}.full-cargo-live-head span{font-size:9px;color:#62e5b0;font-weight:900}.full-cargo-live-name{font-size:18px;color:#fff;font-weight:950;margin:7px 0 4px}.full-cargo-live-route{font-size:10px;color:#8499ad}.full-cargo-live-result{margin-top:10px;padding-top:10px;border-top:1px solid #17344a;font-size:10px;color:#89a0b4}.full-cargo-live.match .full-cargo-live-result{color:#68e2ad}.full-cargo-card.current{outline:2px solid #2b9a68;box-shadow:0 0 0 3px rgba(43,154,104,.12)}.full-cargo-card .cargo-body small{display:flex;gap:6px;flex-wrap:wrap}.full-cargo-card .cargo-body h3{font-size:13px;line-height:1.3}.cargo-dlc{color:#80a9c8}.cargo-weight{color:#8298aa}.full-cargo-more{grid-column:1/-1;display:flex;justify-content:center;padding:12px}.full-cargo-more button{border:1px solid #2a5d80;border-radius:9px;background:#0d2232;color:#7fc9ff;padding:10px 16px;font-size:10px;font-weight:900;cursor:pointer}.full-cargo-empty{grid-column:1/-1;padding:22px;border:1px dashed #294052;border-radius:12px;color:#7890a6;text-align:center;font-size:11px}@media(max-width:700px){.full-cargo-toolbar{align-items:stretch;flex-direction:column}.full-cargo-count{padding-left:2px}}
`;
    document.head.appendChild(s);
  }

  function patchCopy(total){
    const workCard=document.querySelector('.work-driver-card');
    const eyebrow=workCard?.querySelector('.card-title .eyebrow');if(eyebrow)eyebrow.textContent='CATÁLOGO COMPLETO DE CARGAS';
    const title=document.getElementById('workTitle');if(title&&!liveOnJob(currentLive()))title.textContent='Aguardando carga do ETS2';
    const market=document.getElementById('workMarket');if(market)market.textContent='Todos os mercados';
    const min=document.getElementById('workMinKm');if(min)min.textContent='Sem distância mínima';
    const weight=document.getElementById('workWeight');if(weight)weight.textContent='Peso > 0';
    const freedom=document.getElementById('workFreedom');if(freedom&&!liveOnJob(currentLive()))freedom.textContent='Qualquer carga oficial do ETS2';
    const lead=workCard?.querySelector(':scope > .lead');if(lead)lead.textContent='Pegue uma carga normalmente no ETS2. O BiduLog Telemetria identifica o nome real da carga; não é mais necessário escolher categoria no site.';
    const owner=document.getElementById('workOwnerMessage');if(owner)owner.textContent='A carga é reconhecida pela telemetria. Cada entrega concluída entra no histórico; a Central avalia os Pontos BiduLog separadamente.';
    const head=document.querySelector('.work-catalog-section .catalog-head');
    const he=head?.querySelector('.eyebrow');if(he)he.textContent='CARGAS OFICIAIS ETS2';
    const h2=head?.querySelector('h2');if(h2)h2.textContent='Todas as cargas do jogo em português';
    const p=head?.querySelector('p');if(p)p.textContent='Lista única com '+total+' cargas oficiais exibidas em português. A busca aceita português e também o nome oficial original, sem alterar a Telemetria ou a Central.';
    const rule=head?.querySelector('.catalog-rule');if(rule&&!rule.querySelector('#catalogCollectionCount'))rule.innerHTML='<b>COLEÇÃO</b><span id="catalogCollectionCount" aria-label="Cargas da coleção concluídas" aria-live="polite">—/'+total+'</span><b>SEM MÍN.</b><span>KM REAIS</span>';
    const progressTitle=document.querySelector('.monthly-progress-card h2');if(progressTitle)progressTitle.textContent='Coleção de cargas';
    const progressLead=document.querySelector('.monthly-progress-card .lead');if(progressLead)progressLead.textContent='Cada tipo de carga concluído entra uma vez na coleção. Repetir uma carga continua valendo no histórico, km, XP e Pontos BiduLog, mas não aumenta a coleção novamente.';
  }

  function ensureToolbar(){
    const section=document.querySelector('.work-catalog-section'),grid=document.getElementById(GRID);if(!section||!grid)return;
    let bar=document.getElementById('fullCargoToolbar');if(bar)return;
    bar=document.createElement('div');bar.id='fullCargoToolbar';bar.className='full-cargo-toolbar';
    bar.innerHTML='<input id="fullCargoSearch" class="full-cargo-search" type="search" autocomplete="off" placeholder="Pesquisar carga em português..." aria-label="Pesquisar todas as cargas do ETS2"><select id="fullCargoFilter" class="full-cargo-filter" aria-label="Filtrar cargas por conclusão"><option value="all">Todas as cargas</option><option value="completed">Completas</option><option value="incomplete">Não completas</option></select><span id="fullCargoCount" class="full-cargo-count"></span>';
    grid.insertAdjacentElement('beforebegin',bar);
    const filter=document.getElementById('fullCargoFilter');filter.value=completionFilter;filter.addEventListener('change',()=>{completionFilter=filter.value;visible=80;render()});
    const input=document.getElementById('fullCargoSearch');input.addEventListener('input',()=>{query=input.value;visible=80;render()});
  }

  function ensureLiveBox(){
    let box=document.getElementById('fullCargoLiveBox');if(box)return box;
    box=document.createElement('div');box.id='fullCargoLiveBox';box.className='full-cargo-live';
    const anchor=document.querySelector('.work-live');if(anchor)anchor.insertAdjacentElement('afterend',box);
    return box;
  }

  function exactMatch(name,t){return GatCargoIdentity.unique(items,{cargo_name:name,cargo_id:GatCargoIdentity.idOf(t)})}

  function renderLive(){
    const box=ensureLiveBox();if(!box)return;
    const t=currentLive(),cargo=liveCargo(t);if(!liveOnJob(t)||!cargo){box.className='full-cargo-live';box.innerHTML='';const title=document.getElementById('workTitle');if(title)title.textContent='Aguardando carga do ETS2';return}
    const src=liveSource(t),dst=liveDestination(t),match=exactMatch(cargo,t),display=match?.namePt||cargo;
    box.className='full-cargo-live show'+(match?' match':'');
    box.innerHTML='<div class="full-cargo-live-head"><b>CARGA ATUAL • BiduLog TELEMETRIA</b><span>● AO VIVO</span></div><div class="full-cargo-live-name">'+esc(display)+'</div><div class="full-cargo-live-route">'+esc(src||'Origem detectada')+' → '+esc(dst||'Destino detectado')+'</div><div class="full-cargo-live-result">'+(match?'✓ Carga encontrada no catálogo oficial'+(match.dlc?' • '+esc(dlcPt(match.dlc)):''):'Carga detectada pela telemetria. O catálogo visual não altera nem rejeita o nome recebido do jogo.')+'</div>';
    const title=document.getElementById('workTitle');if(title)title.textContent='Trabalho atual • '+display;
    const freedom=document.getElementById('workFreedom');if(freedom)freedom.textContent=display;
    document.querySelectorAll('.full-cargo-card.current').forEach(el=>el.classList.remove('current'));
    if(match){const card=document.querySelector('[data-cargo-key="'+CSS.escape(match.id)+'"]');if(card)card.classList.add('current')}
  }

  function flatCatalog(data){
    const out=[];const titles=data?.category_titles||{};const cats=data?.categories||{};
    Object.entries(cats).forEach(([category,rows])=>{if(!Array.isArray(rows))return;rows.forEach((row,i)=>{const name=clean(row?.name);if(!name)return;out.push({id:category+'-'+i,name,namePt:clean(row?.name_pt)||toPt(name),cargoIds:Array.isArray(row?.cargo_ids)?row.cargo_ids:[],aliases:Array.isArray(row?.aliases)?row.aliases:[],dlc:clean(row?.dlc),weight:clean(row?.weight),cargoVariants:Array.isArray(row?.cargo_variants)?row.cargo_variants:[],category,title:clean(titles[category])})})});
    const coach=data?.passenger_transport;
    if(coach&&Array.isArray(coach.services))coach.services.forEach((job,i)=>{
      const name=clean(job?.name);if(!name)return;
      out.push({id:'passageiros-'+i,name,namePt:clean(job?.name_pt)||name,cargoIds:[],aliases:[],dlc:'Coaches',weight:'',category:'passageiros',title:clean(coach.title)||'Passageiros',passenger:true});
    });
    return out.sort((a,b)=>a.namePt.localeCompare(b.namePt,'pt-BR',{sensitivity:'base'}));
  }

  function filtered(){
    const qn=norm(query),done=window.GatCargoCompletion?.completedIds()||new Set();
    return items.filter(x=>(completionFilter==='all'||(completionFilter==='completed'?done.has(x.id):!done.has(x.id)))&&(!qn||norm(x.namePt+' '+x.name+' '+(x.aliases||[]).join(' ')+' '+x.cargoIds.join(' ')+' '+x.dlc+' '+dlcPt(x.dlc)+' '+x.title+' '+x.category).includes(qn)));
  }

  function officialUnitMass(item){
    const variants=item.cargoVariants||[];if(!variants.length)return '';
    const masses=[...new Set(variants.map(v=>Number(v.mass_per_unit_kg)).filter(x=>Number.isFinite(x)&&x>0))];
    return masses.length===1?masses[0].toLocaleString('pt-BR',{maximumFractionDigits:3})+' kg/unid.':'Peso por variante';
  }

  function render(){
    const root=document.getElementById(GRID);if(!root)return;ensureToolbar();const rows=filtered(),show=rows.slice(0,visible),liveName=liveCargo(currentLive()),liveNorm=norm(liveName);root.textContent='';
    const count=document.getElementById('fullCargoCount');if(count)count.textContent=(query||completionFilter!=='all'?rows.length+' encontradas • ':'')+(catalogTotal||items.length)+' cargas + '+passengerCount+' serviços de passageiros';
    if(!show.length){root.innerHTML='<div class="full-cargo-empty">Nenhuma carga encontrada com essa busca e filtro.</div>';renderLive();return}
    show.forEach((item,index)=>{const current=exactMatch(liveName,currentLive())?.id===item.id;const card=document.createElement('article');card.className='cargo-card full-cargo-card'+(current?' current':'');card.dataset.cargoKey=item.id;card.dataset.cargoIds=JSON.stringify(item.cargoIds);card.dataset.cargoAliases=JSON.stringify(item.aliases);card.dataset.cargoVariantWeight=item.weight;card.title=(item.passenger?'Serviço oficial do DLC Coaches: ':'Nome oficial SCS: ')+item.name;card.innerHTML='<div class="cargo-visual"><span class="cargo-number">#'+String(index+1).padStart(3,'0')+'</span><span class="cargo-state">'+(item.passenger?'COACHES':'OFICIAL')+'</span><span class="cargo-icon">'+(item.passenger?'🚌':'🚚')+'</span></div><div class="cargo-body"><small>'+(item.dlc?'<span class="cargo-dlc">'+esc(dlcPt(item.dlc))+'</span>':'<span class="cargo-dlc">Jogo base / oficial</span>')+(officialUnitMass(item)?'<span class="cargo-weight">• '+esc(officialUnitMass(item))+'</span>':item.weight?'<span class="cargo-weight">• '+esc(item.weight)+' t</span>':'')+'</small><h3>'+esc(item.namePt)+'</h3><div class="cargo-meta"><span>'+(item.passenger?'TRANSPORTE DE PASSAGEIROS':'CARGA REAL ETS2')+'</span><span>'+(item.passenger?'CÓDIGO DE TELEMETRIA PENDENTE':'CATÁLOGO EM PORTUGUÊS')+'</span></div></div>';root.appendChild(card)});
    if(rows.length>show.length){const more=document.createElement('div');more.className='full-cargo-more';more.innerHTML='<button type="button">MOSTRAR MAIS ('+(rows.length-show.length)+')</button>';more.querySelector('button').onclick=()=>{visible+=80;render()};root.appendChild(more)}
    renderLive();
  }

  async function load(){
    injectStyle();ensureToolbar();const status=document.getElementById(STATUS);if(status)status.textContent='Carregando catálogo de cargas em português...';
    try{const r=await fetch(CATALOG_URL,{cache:'no-store'}),data=await r.json();if(!r.ok)throw new Error('HTTP '+r.status);items=flatCatalog(data);GatCargoIdentity.setCatalog(items);catalogTotal=Number(data?.total_entries)||items.length;passengerCount=Array.isArray(data?.passenger_transport?.services)?data.passenger_transport.services.length:0;patchCopy(catalogTotal);render();if(status)status.textContent=catalogTotal+' cargas oficiais + '+passengerCount+' serviços de passageiros • nomes em português • busca PT/EN.'}
    catch(_){items=[];catalogTotal=0;patchCopy(0);if(status)status.textContent='Não foi possível carregar o catálogo oficial agora.';render()}
  }

  window.addEventListener('gat-cargo-completion-change',()=>{visible=80;render()});
  document.addEventListener('DOMContentLoaded',load);
  window.addEventListener('gat-account-change',()=>setTimeout(()=>{patchCopy(catalogTotal||items.length);render()},300));
  setInterval(()=>{if(items.length){patchCopy(catalogTotal||items.length);renderLive()}},1000);
})();

