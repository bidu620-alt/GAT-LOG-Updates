(()=>{
  const GREEK_LATIN={α:'a',β:'b',γ:'g',δ:'d',ε:'e',ζ:'z',η:'i',θ:'th',ι:'i',κ:'k',λ:'l',μ:'m',ν:'n',ξ:'x',ο:'o',π:'p',ρ:'r',σ:'s',ς:'s',τ:'t',υ:'y',φ:'f',χ:'ch',ψ:'ps',ω:'o'};
  const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[α-ως]/g,c=>GREEK_LATIN[c]||c).replace(/[^a-z0-9]+/g,' ').trim();
  const compact=v=>norm(v).replace(/[^a-z0-9]/g,'');
  // Aliases reutilizáveis do catálogo oficial de cargas (normalizados por nome/ID).
  const CATALOG_ALIASES={hospitalwaste:['Lixo hospitalar'],hwaste:['Lixo hospitalar'],scrapmetals:['Sucata metálica','Sucata de Metal','Sucata de metal'],arsenic:['Arsênico'],beef:['Carne'],metalcentring:['Centração de metal'],crawlertractor:['Esteira de trator'],potatoes:['BATATA'],windturbinenacelle:['Nacele de Turbina Aeólica'],lpg:['Gas de Cozinha','Gás de cozinha'],asphaltmilleram0880:['Moedor de asfalto'],petfood:['Ração'],industrialcablereel:['Rolo de cabo industrial'],wagonkronegx520:['Vagão Krone GX 520'],squarebalerkronebigpack1290hdpvc:['Enfardadeira quadradas Krone BiG Pack 1290 HDC VC'],fertilizerspreader:['Adubadora'],metalcoil:['Bobina de metal'],metalbeams:['Vigas de metal'],fertilizer:['Adubo'],woodchipper:['Picador de madeira'],windturbinetower:['Torre de Turbina Aeólica'],tractors:['TRATOR']};
  function idVariants(v){
    const raw=compact(v);if(!raw)return [];
    const out=new Set([raw]);
    for(const prefix of ['jobcargo','cargodef','scscargo','cargoid','cargo']){
      if(raw.startsWith(prefix)&&raw.length>prefix.length+2)out.add(raw.slice(prefix.length));
    }
    return [...out];
  }
  const EVENTS=[{
    id:'halloween_2026',
    name:'Halloween 2026',
    title:'Halloween 2026',
    medal:'🎃',
    achievement_enabled:true,
    goal:30,
    manual_completions:{gensey:{count:30,completed:true,reason:'Correção administrativa: evento confirmado como concluído; duas cargas com erro histórico ignoradas.'}},
    cargos:[
      {official:'Dynamite',label:'Dinamite',ids:['dynamite']},
      {official:'Lumber',label:'Madeira serrada',ids:['lumber']},
      {official:'Sawdust Panels',label:'Painéis de serragem',ids:['sawpanels']},
      {official:'Wood Shavings',label:'Cavacos de madeira',ids:['wshavings'],aliases:['Casca de madeira','Aparas de madeira']},
      {official:'Potatoes',label:'Batatas',ids:['potatoes']},
      {official:'Sugar',label:'Açúcar',ids:['sugar']},
      {official:'Beef',label:'Carne bovina',ids:['beef_meat','beef'],aliases:['Carne']},
      {official:'Diesel',label:'Combustível diesel',ids:['diesel']},
      {official:'Petrol',label:'Gasolina',ids:['petrol','gasoline']},
      {official:'Kerosene',label:'Querosene',ids:['kerosene']},
      {official:'LPG',label:'GLP',ids:['lpg']},
      {official:'Fuel Tanker',label:'Tanque de combustível',ids:['fueltanker','fuel_tanker','tanker','fuel_tanks'],aliases:['Caminhão-tanque de combustível','Tanques de combustível']},
      {official:'Live Pigs',label:'Porcos vivos',ids:['live_pigs','pigs'],aliases:['Porcos Vivos']},
      {official:'Hot Chemicals',label:'Produtos químicos quentes',ids:['hchemicals','hot_chemicals','hot_chem'],aliases:['Produtos químicos aquecidos']},
      {official:'Acid',label:'Ácido',ids:['acid']},
      {official:'Arsenic',label:'Arsênico',ids:['arsenic'],aliases:['Arsênio']},
      {official:'Chlorine',label:'Cloro',ids:['chlorine']},
      {official:'Hydrochloric Acid',label:'Ácido clorídrico',ids:['hydrochlor','hydrochloric_acid']},
      {official:'Pesticides',label:'Pesticidas',ids:['pesticide','pesticides']},
      {official:'Sulphuric Acid',label:'Ácido sulfúrico',ids:['sulfuric','sulphuric_acid']},
      {official:'Hospital Waste',label:'Resíduos hospitalares',ids:['hwaste','hospital_waste']},
      {official:'Scrap Metals',label:'Metais de sucata',ids:['scrap_metals'],aliases:['Sucata metálica']},
      {official:'Used Car Batteries',label:'Baterias usadas',ids:['used_battery','used_car_batteries','batteries'],aliases:['Baterias automotivas usadas']},
      {official:'Cement',label:'Cimento',ids:['cement']},
      {official:'Iron Pipes (large)',label:'Tubos de ferro',ids:['iron_pipes']},
      {official:'Glass Panels',label:'Painéis de vidro',ids:['glass','glass_panels']},
      {official:'Coal',label:'Carvão',ids:['coal']},
      {official:'Ore',label:'Minério',ids:['ore']},
      {official:'Low Bed Semi-trailers',label:'Semirreboques prancha baixa',ids:['overweight','low_bed_semi_trailers']},
      {official:'Excavator',label:'Escavadeira',ids:['excavator']}
    ]
  },{
    id:'children_2026', name:'Dia das Crianças 2026', title:'Dia das Crianças 2026', medal:'🎈', achievement_enabled:true,
    start:'2026-10-05T00:00:00-03:00', end:'2026-10-13T00:00:00-03:00', goal:6, sequence:true,
    approved_steps:{gensey:[{index:3,reason:'Etapa 4 aprovada: entrega realizada enquanto a Central estava indisponível e não foi recebida pela Central.'}]},
    cargos:[
      {official:'Toys',label:'Brinquedos',origin:'Porto',destination:'Barcelona',ids:['toys'],aliases:['Brinquedos','Toy']},
      {official:'Chocolate',label:'Chocolate',origin:'Barcelona',destination:'Gênova',destination_aliases:['Genova'],ids:['chocolate'],aliases:['Chocolate']},
      {official:'Chewing Gum',label:'Chicletes',origin:'Gênova',origin_aliases:['Genova'],destination:'Viena',destination_aliases:['Wien'],ids:['chewing_gums','chewing_gum','chewinggum'],aliases:['Chicletes','Chewing Gum']},
      {official:'Milk',label:'Leite',origin:'Viena',origin_aliases:['Wien'],destination:'Varsóvia',destination_aliases:['Warszawa'],ids:['milk'],aliases:['Leite','Milk']},
      {official:'Clothes',label:'Roupas',origin:'Varsóvia',origin_aliases:['Warszawa'],destination:'Budapeste',destination_aliases:['Budapest'],ids:['clothes'],aliases:['Roupas','Clothes']},
      {official:'Yoghurt',label:'Iogurte',origin:'Budapeste',origin_aliases:['Budapest'],destination:'Tessalônica',destination_aliases:['Thessaloniki','Θεσσαλονίκη'],ids:['yoghurt','yogurt'],aliases:['Iogurte','Yogurt','Yoghurt']}
    ]
  },{
  "id": "special_cargo_2026",
  "name": "Carga Especial — Rei das Escoltas",
  "title": "Carga Especial — Rei das Escoltas",
  "achievement_title": "O Rei do Special Transport",
  "medal": "👑",
  "achievement_enabled": true,
  "require_cargo_id": true,
      "goal": 10,
  "min_km": 0,
  "xp_per_cargo": 1000,
  "completion_xp": 5000,
  "completion_title": "Rei das Escoltas",
  "completion_description": "Você não apenas dirige caminhões, você comanda o trânsito e as rodovias.",
  "cargos": [
    {
      "official": "Escadaria para Construção",
      "label": "Escadaria para Construção",
      "ids": [
        "lattice"
      ],
      "min_km": 0,
      "xp": 1000
    },
    {
      "official": "Peça de Caldeira",
      "label": "Peça de Caldeira",
      "ids": [
        "boiler_parts"
      ],
      "min_km": 0,
      "xp": 1000
    },
    {
      "official": "Balde para Escavadeira",
      "label": "Balde para Escavadeira",
      "ids": [
        "ex_bucket"
      ],
      "min_km": 0,
      "xp": 1000
    },
    {
      "official": "Silo Gigante",
      "label": "Silo Gigante",
      "ids": [
        "silo"
      ],
      "min_km": 0,
      "xp": 1000
    },
    {
      "official": "Trocador de Calor",
      "label": "Trocador de Calor",
      "ids": [
        "heat_exch"
      ],
      "min_km": 0,
      "xp": 1000
    },
    {
      "official": "Peça gigante secreta",
      "label": "Peça gigante secreta",
      "ids": [
        "mystery_box"
      ],
      "min_km": 0,
      "xp": 1000
    },
    {
      "official": "Condensador Industrial",
      "label": "Condensador Industrial",
      "ids": [
        "condensator"
      ],
      "min_km": 0,
      "xp": 1000
    },
    {
      "official": "Dispositivo high-tech",
      "label": "Dispositivo de Alta Tecnologia",
      "ids": [
        "mystery_cyl"
      ],
      "min_km": 0,
      "xp": 1000
    },
    {
      "official": "Pneus Gigantes",
      "label": "Pneus Gigantes",
      "ids": [
        "dumper_tire"
      ],
      "min_km": 0,
      "xp": 1000
    },
    {
      "official": "Chassis de Caminhão de Mineração",
      "label": "Chassi de Caminhão",
      "ids": [
        "dumper"
      ],
      "min_km": 0,
      "xp": 1000
    }
  ]
},
{
  "id": "energia_total_2026",
  "name": "Operação Energia Total",
  "title": "Operação Energia Total — Refinaria e Combustíveis",
  "medal": "⚡",
  "achievement_enabled": true,
      "goal": 20,
  "min_km": 1000,
  "xp_per_cargo": 500,
  "completion_xp": 5000,
  "completion_title": "Operação Energia Total",
  "cargos": [
    {
      "official": "Diesel",
      "label": "Diesel",
      "ids": [
        "diesel"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Petrol",
      "label": "Gasolina",
      "ids": [
        "petrol"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Kerosene",
      "label": "Querosene",
      "ids": [
        "kerosene"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Fuel Oil",
      "label": "Óleo combustível",
      "ids": [
        "fuel_oil"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Fuel Tanker",
      "label": "Caminhão-tanque",
      "ids": [
        "fueltanker"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "LPG",
      "label": "GLP",
      "ids": [
        "lpg",
        "lpg_t"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Propane",
      "label": "Propano",
      "ids": [
        "propane"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Acetylene",
      "label": "Acetileno",
      "ids": [
        "acetylene"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Chemical Sorbent",
      "label": "Solvente químico",
      "ids": [
        "chem_sorb_c",
        "chem_sorbent"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Chemicals",
      "label": "Químicos",
      "ids": [
        "chemicals"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Sulphuric Acid",
      "label": "Ácido sulfúrico",
      "ids": [
        "sulfuric",
        "sulfuric_t"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Hydrochloric Acid",
      "label": "Ácido clorídrico",
      "ids": [
        "hydrochlor"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Sodium Hydroxide",
      "label": "Hidróxido de sódio",
      "ids": [
        "sodhydro"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Pesticides",
      "label": "Pesticidas",
      "ids": [
        "pesticide"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Boric Acid",
      "label": "Ácido bórico",
      "ids": [
        "boric_acid"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Brake Fluid",
      "label": "Fluído de freio",
      "ids": [
        "brake_fluid"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Chlorine",
      "label": "Cloro",
      "ids": [
        "chlorine",
        "chlorine_t"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Anhydrous Ammonia",
      "label": "Amônia anidra",
      "ids": [
        "ammonia"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Arsenic",
      "label": "Arsênico",
      "ids": [
        "arsenic"
      ],
      "min_km": 1000,
      "xp": 500
    },
    {
      "official": "Hot Chemicals",
      "label": "Produtos químicos quentes",
      "ids": [
        "hchemicals"
      ],
      "min_km": 1000,
      "xp": 500
    }
  ]
},
{
  "id": "alimentando_cidades_2026",
  "name": "Alimentando as Cidades",
  "title": "Alimentando as Cidades — Cadeia de Alimentos",
  "medal": "🥬",
  "achievement_enabled": true,
  "goal": 20,
  "min_km": 1000,
  "completion_xp": 5000,
  "completion_title": "Alimentando as Cidades",
  "completion_description": "Complete 20 entregas diferentes de alimentos e bebidas com pelo menos 1.000 km cada.",
  "cargos": [
    {
      "official": "Frozen Hake",
      "label": "Merluza congelada",
      "ids": [
        "frozen_hake"
      ],
      "min_km": 1000
    },
    {
      "official": "Frozen Octopi",
      "label": "Polvo congelado",
      "ids": [
        "froz_octopi"
      ],
      "min_km": 1000
    },
    {
      "official": "Ice Cream",
      "label": "Sorvetes",
      "ids": [
        "icecream"
      ],
      "min_km": 1000
    },
    {
      "official": "Peanut Butter",
      "label": "Manteiga de amendoim",
      "ids": [
        "pnut_butter"
      ],
      "min_km": 1000
    },
    {
      "official": "Milk",
      "label": "Leite",
      "ids": [
        "milk",
        "milk_t"
      ],
      "min_km": 1000
    },
    {
      "official": "Yoghurt",
      "label": "Iogurte",
      "ids": [
        "yogurt"
      ],
      "min_km": 1000
    },
    {
      "official": "Cheese",
      "label": "Queijo",
      "ids": [
        "cheese"
      ],
      "min_km": 1000
    },
    {
      "official": "Watermelons",
      "label": "Melancias",
      "ids": [
        "watermelons"
      ],
      "min_km": 1000
    },
    {
      "official": "Canned Beans",
      "label": "Feijão enlatado",
      "ids": [
        "canned_beans"
      ],
      "min_km": 1000
    },
    {
      "official": "Tomatoes",
      "label": "Tomates",
      "ids": [
        "tomatoes"
      ],
      "min_km": 1000
    },
    {
      "official": "Potatoes",
      "label": "Batatas",
      "ids": [
        "potatoes"
      ],
      "min_km": 1000
    },
    {
      "official": "Onions",
      "label": "Cebolas",
      "ids": [
        "onion"
      ],
      "min_km": 1000
    },
    {
      "official": "Apples",
      "label": "Maçãs",
      "ids": [
        "apples",
        "apples_c"
      ],
      "min_km": 1000
    },
    {
      "official": "Canned Tuna",
      "label": "Atum enlatado",
      "ids": [
        "canned_tuna"
      ],
      "min_km": 1000
    },
    {
      "official": "Non-alcoholic Beer",
      "label": "Cerveja sem álcool",
      "ids": [
        "nonalco_beer"
      ],
      "min_km": 1000
    },
    {
      "official": "Bottled Water",
      "label": "Água engarrafada",
      "ids": [
        "bottle_water"
      ],
      "min_km": 1000
    },
    {
      "official": "Sugar",
      "label": "Açúcar",
      "ids": [
        "sugar",
        "sugar_b"
      ],
      "min_km": 1000
    },
    {
      "official": "Flour",
      "label": "Farinha",
      "ids": [
        "flour"
      ],
      "min_km": 1000
    },
    {
      "official": "Canned Sardines",
      "label": "Sardinhas enlatadas",
      "ids": [
        "can_sardines"
      ],
      "min_km": 1000
    },
    {
      "official": "Canned Beef",
      "label": "Carne enlatada",
      "ids": [
        "canned_beef"
      ],
      "min_km": 1000
    }
  ]
}];

  EVENTS.push({"id":"fazenda_bidu_2026","name":"Fazenda do Bidu","title":"Fazenda do Bidu — Do Campo ao Mundo","medal":"🌾","draft":false,"achievement_enabled":true,"require_cargo_id":true,"goal":45,"min_km":500,"repetitions":3,"cargos":[{"official":"Live Cattle","label":"Gado bovino vivo","emoji":"🐄","ids":["live_cattle"],"aliases":["Gado bovino vivo","Gado vivo","Live Cattle"],"catalog_name":"Gado bovino vivo","dlc":"Scandinavia","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Live Pigs","label":"Porcos Vivos","emoji":"🐖","ids":["live_pigs"],"aliases":["Porcos Vivos","Live Pigs","Porcos vivos"],"catalog_name":"Porcos Vivos","dlc":"1.47","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Sheep Wool","label":"Lã de ovelha","emoji":"🐑","ids":["sheep_wool"],"aliases":["Lã de ovelha","Sheep Wool"],"catalog_name":"Lã de ovelha","dlc":"Scandinavia","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Cheese","label":"Queijo","emoji":"🧀","ids":["cheese"],"aliases":["Queijo","Cheese"],"catalog_name":"Queijo","dlc":"Launch","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Milk","label":"Leite","emoji":"🥛","ids":["milk","milk_t"],"aliases":["Leite","Milk"],"catalog_name":"Leite","dlc":"Launch","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Non-alcoholic Beer","label":"Cerveja sem álcool","emoji":"🍺","ids":["nonalco_beer"],"aliases":["Cerveja sem álcool","Non-alcoholic Beer"],"catalog_name":"Cerveja sem álcool","dlc":"Launch","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Beef","label":"Carne","emoji":"🥩","ids":["beef_meat"],"aliases":["Carne","Beef","Carne bovina"],"catalog_name":"Carne","dlc":"Launch","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Pork","label":"Carne de porco","emoji":"🥩","ids":["pork_meat"],"aliases":["Carne de porco","Carne suína","Pork"],"catalog_name":"Carne de porco","dlc":"Scandinavia","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Chicken Meat","label":"Carne de frango","emoji":"🍗","ids":["chicken_meat"],"aliases":["Carne de frango","Chicken Meat"],"catalog_name":"Carne de frango","dlc":"Scandinavia","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Pet Food","label":"Ração","emoji":"🌾","ids":["pet_food","pet_food_c"],"aliases":["Ração","Pet Food","Ração para animais"],"catalog_name":"Ração","dlc":"Scandinavia","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Straw Bales","label":"Fardos de palha","emoji":"🌿","ids":["straw_bales"],"aliases":["Fardos de palha","Straw Bales"],"catalog_name":"Fardos de palha","dlc":"Launch","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Fertilizer","label":"Fertilizante","emoji":"🌱","ids":["fertilizer"],"aliases":["Fertilizante","Adubo","Fertilizer"],"catalog_name":"Fertilizante","dlc":"Launch","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Big-Bags of Seeds","label":"Sacos grandes de sementes","emoji":"🌻","ids":["big_bag_seed"],"aliases":["Sacos grandes de sementes","Big-Bags of Seeds","Big-bags de sementes"],"catalog_name":"Sacos grandes de sementes","dlc":"Launch","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Dry Milk","label":"Leite em pó","emoji":"🥛","ids":["drymilk"],"aliases":["Leite em pó","Dry Milk"],"catalog_name":"Leite em pó","dlc":"Launch","min_km":500,"required_deliveries":3,"pending_catalog":false},{"official":"Young Seedlings","label":"Mudas de plantas","emoji":"🌱","ids":["young_seed"],"aliases":["Mudas de plantas","Mudas jovens","Young Seedlings"],"catalog_name":"Mudas de plantas","dlc":"Launch","min_km":500,"required_deliveries":3,"pending_catalog":false}]});

  // Espelho administrativo do ICE: as cidades são uma prévia, não o direito adquirido
  // nem o progresso oficial. O início é obtido da API pública da Central.
  const ICE_CITIES=[
    ['Akureyri'],['Blönduós','Blonduos'],['Borgarnes'],['Egilsstaðir','Egilsstadir'],
    ['Höfn í Hornafirði','Hofn i Hornafirdi'],['Hólmavík','Holmavik'],
    ['Húsavík','Husavik'],['Ísafjörður','Isafjordur'],['Keflavík','Keflavik'],
    ['Ólafsvík','Olafsvik'],['Patreksfjörður','Patreksfjordur'],
    ['Reykjavík','Reykjavik','Reiquiavique'],['Selfoss'],
    ['Þórshöfn','Thórshöfn','Thorshofn','Thorshavn']
  ];
  EVENTS.push({id:'iceland_2026',name:'Evento ICE',title:'Evento ICE — Expedição Islândia',
    medal:'❄️',kind:'city',goal:14,min_km:200,start:null,
    requires_server_start:true,achievement_enabled:false,
    cargos:ICE_CITIES.map(([official,...aliases])=>({official,label:official,aliases}))});


  EVENTS.push({"id":"verao_2027","name":"Verão na Estrada","title":"Verão na Estrada","achievement_title":"Motorista do Verão","medal":"☀️","achievement_enabled":true,"require_cargo_id":true,"start":"2027-01-01T00:00:00-03:00","end":"2027-02-01T00:00:00-03:00","goal":10,"min_km":0,"completion_title":"Motorista do Verão","completion_description":"Conclua as 10 cargas do Verão na Estrada entre 1 e 31 de janeiro de 2027, sem distância mínima.","cargos":[{"official":"Ice Cream","label":"Sorvete","emoji":"🍦","ids":["icecream"],"min_km":0},{"official":"Bottled Water","label":"Água engarrafada","emoji":"💧","ids":["bottle_water"],"min_km":0},{"official":"Watermelons","label":"Melancias","emoji":"🍉","ids":["watermelons"],"min_km":0},{"official":"Oranges","label":"Laranjas","emoji":"🍊","ids":["oranges"],"min_km":0},{"official":"Apples","label":"Maçãs","emoji":"🍎","ids":["apples","apples_c"],"min_km":0},{"official":"Beverages","label":"Bebidas","emoji":"🥤","ids":["beverages","beverages_c","beverages_t"],"min_km":0},{"official":"Lemonade","label":"Limonada","emoji":"🍋","ids":["limonades"],"min_km":0},{"official":"Juice Concentrate","label":"Suco concentrado","emoji":"🧃","ids":["concen_juice","conc_juice_t"],"min_km":0},{"official":"Yoghurt","label":"Iogurte","emoji":"🥛","ids":["yogurt"],"min_km":0},{"official":"Fresh Fish","label":"Peixe fresco","emoji":"🐟","ids":["fresh_fish"],"min_km":0}]});
  function eventById(id){return EVENTS.find(e=>e.id===id)||null}
  function rawOf(row){
    if(row?.raw_json&&typeof row.raw_json==='object')return row.raw_json;
    try{return JSON.parse(row?.raw_json||'{}')||{}}catch{return {}}
  }
  function completedDelivery(row){
    const raw=rawOf(row);
    const states=[row?.state,row?.status,raw?.state,raw?.status,raw?.mission?.state].map(norm);
    return Number.isFinite(rowTime(row))&&row?.completed!==false&&row?.delivered!==false&&
      !states.some(s=>['cancelled','canceled','rejected','failed','assigned','pending'].includes(s));
  }
  function rowTime(row){const t=Date.parse(row?.delivered_at||row?.completed_at||row?.date||'');return Number.isFinite(t)?t:NaN}
  function catalogAliases(cargo){return [cargo?.official,...(cargo?.ids||[])].flatMap(value=>CATALOG_ALIASES[compact(value)]||[])}
  function cargoMatches(row,cargo,requireId=false){
    const raw=rawOf(row);
    const cargoId=row?.cargo_id||row?.cargoId||row?.cargo_identity?.cargo_id_raw||row?.cargo_identity?.cargo_id||row?.mission?.cargo_id||raw?.cargo_identity?.cargo_id_raw||raw?.cargo_identity?.cargo_id||raw?.mission?.cargo_id||raw?.cargo_id;
    const acceptedIds=(cargo.ids||[]).flatMap(idVariants);
    if(requireId)return acceptedIds.some(x=>idVariants(cargoId).includes(x));
    const rowNames=[
      row?.cargo,row?.cargo_name,row?.cargo_name_raw,row?.name,row?.title,
      row?.cargo_identity?.cargo_name_raw,row?.cargo_identity?.cargo_name
    ].map(norm).filter(Boolean);
    const acceptedNames=[cargo.official,cargo.label,...(cargo.aliases||[]),...catalogAliases(cargo)].map(norm).filter(Boolean);
    if(acceptedNames.some(x=>rowNames.includes(x)))return true;

    const rowIds=[
      row?.cargo_id,row?.cargoId,row?.catalog_id,
      row?.cargo_identity?.cargo_id_raw,row?.cargo_identity?.cargo_id,
      row?.mission?.cargo_id,raw?.cargo_identity?.cargo_id_raw,raw?.cargo_identity?.cargo_id,raw?.mission?.cargo_id,raw?.cargo_id
    ].flatMap(idVariants);
    return acceptedIds.some(x=>rowIds.includes(x));
  }
  function routeMatches(row,cargo){
    const src=norm(row?.source||row?.source_city||row?.origin||row?.origin_city||'');
    const dst=norm(row?.destination||row?.destination_city||'');
    const srcAccepted=[cargo.origin,...(cargo.origin_aliases||[])].map(norm).filter(Boolean);
    const dstAccepted=[cargo.destination,...(cargo.destination_aliases||[])].map(norm).filter(Boolean);
    return srcAccepted.includes(src)&&dstAccepted.includes(dst);
  }
  function progress(profile,eventId){
    const event=eventById(eventId);if(!event)return {count:0,goal:0,completed:false,completedAt:null,matched:new Map()};
    if(eventId==='verao_2027'&&profile?.verao_event?.progress){
      const p=profile.verao_event.progress,matched=new Map();
      for(const c of event.cargos)if(p.cargos?.some(x=>x.official===c.official&&x.completed))matched.set(c.official,{cargo:c,t:p.completedAt});
      return {count:p.count,goal:10,completed:p.completed,completedAt:p.completedAt,matched};
    }
    if(event.kind==='city'){
      const matched=new Map(),goal=event.goal||14;
      const start=Date.parse(event.start||'');
      // Sem marco oficial, não declarar 0/14 nem aceitar viagens históricas.
      if(!Number.isFinite(start))return {count:null,goal,completed:false,matched,preview:true,startUnavailable:true};
      const rows=Array.isArray(profile?.event_history)?profile.event_history:
        (Array.isArray(profile?.deliveries)?profile.deliveries:(Array.isArray(profile?.cargo_history)?profile.cargo_history:[]));
      for(const row of rows){
        const t=rowTime(row),km=Number(row?.distance_km??row?.distance??row?.km);
        if(!completedDelivery(row)||t<start||!Number.isFinite(km)||km<event.min_km)continue;
        const source=norm(row.source||row.source_city||row.origin||row.origin_city||'');
        const destination=norm(row.destination||row.destination_city||'');
        for(const city of event.cargos){
          const variants=[city.official,...(city.aliases||[])].map(norm);
          if(!variants.includes(source)&&!variants.includes(destination))continue;
          if(!matched.has(city.official))matched.set(city.official,{row,t,city});
        }
      }
      // A API administrativa ainda não disponibiliza aquisição e estado oficial por motorista.
      // Não promover prévias de rotas a conquistas ou progresso salvo.
      return {count:matched.size,goal,completed:false,matched,preview:true,
        purchaseUnverified:true,completedAt:null};
    }
    const start=event.start?Date.parse(event.start):-Infinity,end=event.end?Date.parse(event.end):Infinity;
    const rows=Array.isArray(profile?.event_history)?profile.event_history:(Array.isArray(profile?.deliveries)?profile.deliveries:(Array.isArray(profile?.cargo_history)?profile.cargo_history:[]));
    const matched=new Map();
    const steps=[];
    const ordered=[...rows].filter(row=>{const t=rowTime(row);return Number.isFinite(t)&&t>=start&&t<end}).sort((a,b)=>rowTime(a)-rowTime(b));
    if(event.repetitions){
      const cargoCounts=new Map((event.cargos||[]).map(c=>[c.official,0]));
      const seen=new Set();let completedAt=null;
      const history=Array.isArray(profile?.event_history)?profile.event_history:(Array.isArray(profile?.event_deliveries)?profile.event_deliveries:ordered);
      const valid=[...history].filter(row=>{const t=rowTime(row);return Number.isFinite(t)&&t>=start&&t<end}).sort((a,b)=>rowTime(a)-rowTime(b));
      for(const row of valid){
        if(!completedDelivery(row))continue;
        const raw=rawOf(row),id=row.id??row.delivery_id??raw.delivery_id;
        // Server delivery IDs are stable; the fingerprint supports exported histories without IDs.
        const key=id!=null?'id:'+String(id):JSON.stringify([rowTime(row),row.cargo_id||raw?.mission?.cargo_id||'',row.source||'',row.destination||'',row.distance_km??row.distance??row.km]);
        if(seen.has(key))continue;seen.add(key);
        for(const cargo of event.cargos||[]){
          if(cargo.pending_catalog||!cargo.ids?.length)continue;
          const distance=Number(row.distance_km??row.distance??row.km);
          if(!Number.isFinite(distance)||distance<(cargo.min_km??event.min_km??0)||!cargoMatches(row,cargo,event.require_cargo_id))continue;
          const required=Number(cargo.required_deliveries||event.repetitions),n=cargoCounts.get(cargo.official)||0;
          if(n<required){cargoCounts.set(cargo.official,n+1);completedAt=rowTime(row);}
          if(n+1>=required&&!matched.has(cargo.official))matched.set(cargo.official,{row,t:rowTime(row),cargo});
          break;
        }
      }
      const count=[...cargoCounts.values()].reduce((a,b)=>a+b,0),goal=event.goal;
      const completed=(event.cargos||[]).every(c=>!c.pending_catalog&&(cargoCounts.get(c.official)||0)>=Number(c.required_deliveries||event.repetitions));
      return {count,goal,completed,completedAt:completed?completedAt:null,matched,cargoCounts,manual:false,reason:'',historyLimited:!Array.isArray(profile?.event_history)&&!Array.isArray(profile?.event_deliveries)};
    }
    if(event.sequence){
      let expected=0;
      const user=norm(profile?.user||profile?.driver||profile?.account_user||'');
      const approvals=new Map((Array.isArray(event.approved_steps?.[user])?event.approved_steps[user]:[]).map(item=>[Number(item.index),item]));
      const usedApprovals=[];
      const insertApprovedSteps=()=>{
        while(expected>0&&approvals.has(expected)&&event.cargos?.[expected]){
          const cargo=event.cargos[expected],approval=approvals.get(expected);
          const row={source:cargo.origin||'',destination:cargo.destination||'',manual:true};
          matched.set(cargo.official,{row,t:null,cargo,manual:true});
          steps.push({row,t:null,cargo,manual:true,reason:approval.reason||''});
          usedApprovals.push(approval);expected++;
        }
      };
      for(const row of ordered){
        const cargo=event.cargos?.[expected]; if(!cargo) break;
        if(cargoMatches(row,cargo)&&routeMatches(row,cargo)){
          matched.set(cargo.official,{row,t:rowTime(row),cargo}); steps.push({row,t:rowTime(row),cargo}); expected++;
          insertApprovedSteps();
        }
      }
      const goal=Number(event.goal)||event.cargos?.length||0;
      const count=steps.length,completed=count>=goal;
      const override=event.manual_completions?.[user]||null;
      if(override)return {count:Math.min(Number(override.count)||goal,goal),goal,completed:override.completed!==false,completedAt:override.completedAt?Date.parse(override.completedAt):null,matched,manual:true,reason:override.reason||'',steps,completedSteps:count};
      return {count,goal,completed,completedAt:completed?steps[steps.length-1]?.t:null,matched,manual:usedApprovals.length>0,reason:usedApprovals.map(x=>x.reason).filter(Boolean).join(' '),steps,completedSteps:count};
    }
    for(const row of rows){
      const t=rowTime(row);if(!Number.isFinite(t)||t<start||t>=end)continue;
      if(event.require_cargo_id&&!completedDelivery(row))continue;
      for(const cargo of event.cargos||[]){
        if(!matched.has(cargo.official)&&cargoMatches(row,cargo,event.require_cargo_id)&&(!cargo.min_km||Number(row?.distance_km??row?.distance??row?.km??0)>=cargo.min_km))matched.set(cargo.official,{row,t,cargo});
      }
    }
    const goal=Number(event.goal)||event.cargos?.length||0;
    const user=norm(profile?.user||profile?.driver||profile?.account_user||'');
    const override=event.manual_completions?.[user]||null;
    if(override){return {count:Math.min(Number(override.count)||goal,goal),goal,completed:override.completed!==false,completedAt:override.completedAt?Date.parse(override.completedAt):null,matched,manual:true,reason:override.reason||''};}
    const count=Math.min(matched.size,goal);
    const completed=goal>0&&count>=goal;
    const completedAt=completed?Math.max(...[...matched.values()].map(x=>x.t)):null;
    return {count,goal,completed,completedAt,matched,manual:false,reason:''};
  }
  function achievementList(profile){
    return EVENTS.filter(e=>e.achievement_enabled!==false).flatMap(e=>{
      const p=progress(profile,e.id);
      const individual=e.xp_per_cargo?(e.cargos||[]).map(c=>({id:'event_'+e.id+'_'+compact(c.official),eventId:e.id,title:c.label,description:(c.min_km||e.min_km)?'Conclua uma entrega de pelo menos '+(c.min_km||e.min_km)+' km.':'Conclua esta carga especial.',unlocked:p.matched.has(c.official),medal:'🏅',kind:'event_cargo',progress:p.matched.has(c.official)?1:0,goal:1,xp:c.xp||e.xp_per_cargo})):[];
      return [...individual,{
        id:'event_'+e.id,eventId:e.id,title:e.achievement_title||e.title||e.name||e.id,
        description:p.completed?'Evento concluído. Meta '+p.goal+'/'+p.goal+' atingida.':'Complete o evento. Progresso: '+p.count+'/'+p.goal+'.',
        unlocked:p.completed,medal:e.medal||'🏆',kind:'event',progress:p.count,goal:p.goal,completedAt:p.completedAt,xp:e.completion_xp||0,rewardTitle:e.completion_title||'',description:e.completion_description||('Complete o evento. Progresso: '+p.count+'/'+p.goal+'.')
      }];
    });
  }
  window.GATEventRegistry={events:EVENTS,eventById,progress,achievementList,norm,compact,cargoMatches};
})();
