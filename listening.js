(()=>{
"use strict";
const LASTFM_API="https://nzduinxmsmmdbonefifi.supabase.co/functions/v1/entertainment-lastfm";
const ATLAS_API="https://nzduinxmsmmdbonefifi.supabase.co/functions/v1/rolyfe-atlas";
const TRENDING_PAGE_SIZE=24;
const MB_API="https://nzduinxmsmmdbonefifi.supabase.co/functions/v1/entertainment-musicbrainz";
const SAVED_KEY="rolyfeJustListening.saved.v1";
const AI_KEY="rolyfeJustListening.atlasEnabled.v1";
const $=id=>document.getElementById(id);
const state={
  trend:"all",tracks:[],trackPage:1,trackPages:1,trackLoading:false,saved:readSaved(),artistGeneration:0,
  aiEnabled:readAIEnabled(),recognition:null,lastSpeech:"",atlasHistory:[],atlasBusy:false,
  preferredVoice:null,currentArtist:null,voiceVolume:65,voiceLanguage:"en-US",artistPickPage:0,
  atlasFocus:"trending",artistSearchQuery:"",artistMatches:[],podcastSearchQuery:"",podcastResults:[]
};
const ARTIST_COLLECTIONS={
  headliners:["The Notorious B.I.G.","2Pac","Nas","Jay-Z","Big Pun","Fat Joe","Dr. Dre","Eminem","Snoop Dogg","Ice Cube","Lil Wayne","Andre 3000","LL Cool J","Beanie Sigel","Jadakiss"],
  pioneers:["Grandmaster Flash","KRS-One","Slick Rick","Kool G Rap","Locksmith","Rakim","AZ","DJ Premier","Doug E. Fresh","Biz Markie","Roxanne Shanté","MC Lyte","Marley B","Marley Marl","D-Nice","Special Ed","Queen Latifah","Big Daddy Kane","Eric B. & Rakim"],
  east:["Jadakiss","The LOX","Styles P","Mobb Deep","Capone-N-Noreaga","Joey Bada$","Nas","AZ","Mic Geronimo","Group Home","Lost Boyz","Keith Murray","Redman","Papoose","RJ Payne","Locksmith"],
  groups:["The Roots","The Pharcyde","Das EFX","Group Home","Lost Boyz","Gang Starr","Brand Nubian","Boot Camp Clik","A Tribe Called Quest","De La Soul","Black Star","The Fugees","OutKast","Cocoa Brovaz","EPMD"],
  west:["Dr. Dre","Eminem","Snoop Dogg","Ice Cube","Kendrick Lamar","D Smoke","Dizzy Wright","Too Short","E-40","The Lady of Rage","Ras Kass","Xzibit","Warren G","Kurupt","The Game"],
  modern:["Locksmith","RJ Payne","D Smoke","Dizzy Wright","Papoose","Dave East","Russ","Joey Bada$","JID","Kendrick Lamar","J. Cole","Black Thought","Sa-Roc","Little Simz","Rapsody"],
  women:["Eve","Sa-Roc","MC Lyte","Roxanne Shanté","Queen Latifah","Lauryn Hill","Rah Digga","Jean Grae","Rapsody","Lady of Rage","Remy Ma","Foxy Brown","Bahamadia","Monie Love","Ladybug Mecca","Noname","Che Noir","Snow Tha Product","Little Simz","Tierra Whack","Doechii","Megan Thee Stallion","Missy Elliott","Nicki Minaj"],
  rap_lyricists:["KRS-One","Slick Rick","Kool G Rap","Rakim","Nas","The Notorious B.I.G.","2Pac","AZ","Big Daddy Kane","Black Thought","Andre 3000","Eminem","Lupe Fiasco","Papoose","Locksmith","RJ Payne","Jadakiss","Styles P","Pharoahe Monch","Royce da 5'9\"","R.A. the Rugged Man","Brother Ali","Masta Ace","Common","Mos Def"],
  rnb_songwriters:["Stevie Wonder","Prince","Sade","D'Angelo","Erykah Badu","Jill Scott","Lauryn Hill","Maxwell","Alicia Keys","Mary J. Blige","Babyface","Smokey Robinson","Marvin Gaye","Curtis Mayfield","Raphael Saadiq","India.Arie","H.E.R.","Frank Ocean","The Weeknd","Miguel","Anderson .Paak","Brandy","Toni Braxton","Keri Hilson","Ne-Yo"],
  reggae_dancehall:["Bob Marley","Peter Tosh","Burning Spear","Beres Hammond","Buju Banton","Damian Marley","Stephen Marley","Chronixx","Protoje","Koffee","Vybz Kartel","Bounty Killer","Beenie Man","Shabba Ranks","Capleton","Sizzla","Toots and the Maytals","Gregory Isaacs","Dennis Brown","Sean Paul","Tarrus Riley","Jah Cure","Mavado","Popcaan","Shenseea"],
  producers:["DJ Premier","Marley Marl","Dr. Dre","Pete Rock","J Dilla","RZA","Q-Tip","Large Professor","Madlib","The Alchemist","Just Blaze","No I.D.","Pharrell Williams","Timbaland","Kanye West","9th Wonder","DJ Khaled","Swizz Beatz","Prince Paul","Easy Mo Bee"],
  era_1975_89:["DJ Kool Herc","Coke La Rock","Grandmaster Flash","Melle Mel","Afrika Bambaataa","Kurtis Blow","Busy Bee","Funky Four Plus One","Treacherous Three","The Cold Crush Brothers","Run-D.M.C.","LL Cool J","KRS-One","Rakim","Big Daddy Kane","Slick Rick","Kool G Rap","MC Lyte","Roxanne Shanté","Queen Latifah","Salt-N-Pepa","Public Enemy","Chuck D","Ice-T","Too Short","Scarface"],
  era_1990s:["Nas","The Notorious B.I.G.","2Pac","Jay-Z","Black Thought","Bahamadia","Lauryn Hill","Mos Def","Talib Kweli","Common","Pharoahe Monch","Jadakiss","Styles P","Ghostface Killah","Raekwon","GZA","Method Man","Redman","Eminem","Andre 3000","Big Pun","Canibus","AZ","Masta Ace","E-40","Snoop Dogg","Ice Cube","Queen Latifah","MC Lyte"],
  era_2000s:["Lupe Fiasco","Kendrick Lamar","J. Cole","Papoose","Royce da 5'9\"","R.A. the Rugged Man","Brother Ali","Elzhi","Phonte","Sean Price","MF DOOM","Aesop Rock","Immortal Technique","Jean Grae","Rapsody","Saigon","Jadakiss","Styles P","Black Thought","Bun B","Scarface","Lil Wayne","T.I.","Killer Mike","Rick Ross"],
  era_2010s:["Kendrick Lamar","J. Cole","Joey Bada$","Denzel Curry","JID","Rapsody","Little Simz","Dave East","Locksmith","RJ Payne","D Smoke","Mick Jenkins","Saba","Noname","Che Noir","Avelino","Ocean Wisdom","Dave","Skepta","Stormzy","Benny the Butcher","Conway the Machine","Westside Gunn","Freddie Gibbs","Run The Jewels"],
  era_2020s:["Little Simz","Rapsody","JID","Kendrick Lamar","Denzel Curry","J. Cole","Doechii","Megan Thee Stallion","Noname","Che Noir","Sa-Roc","Tierra Whack","Rico Nasty","Saba","EarthGang","Benny the Butcher","Conway the Machine","Westside Gunn","RJ Payne","Locksmith","Dave","Little Simz","Central Cee","GloRilla","Loyle Carner"]
};
const STARTER_ARTISTS=Object.values(ARTIST_COLLECTIONS).flat();
function readSaved(){try{const x=JSON.parse(localStorage.getItem(SAVED_KEY)||"[]");return Array.isArray(x)?x:[]}catch(_){return[]}}
function readAIEnabled(){try{return localStorage.getItem(AI_KEY)!=="false"}catch(_){return true}}
function safe(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function stripHTML(value){return String(value||"").replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/\s+/g," ").trim();}
function number(value){const n=Number(value||0);return n? n.toLocaleString("en-US"):"—";}
function asArray(value){if(!value)return[];return Array.isArray(value)?value:[value];}
function imageUrl(item){
  const images=asArray(item?.image);
  const preferred=images.find(x=>x?.size==="extralarge")||images.find(x=>x?.size==="large")||images[images.length-1];
  return preferred?.["#text"]||preferred?.url||"";
}
function openLinkSearch(type,name,artist){
  const q=encodeURIComponent([name,artist].filter(Boolean).join(" "));
  return type==="youtube"?"https://music.youtube.com/search?q="+q:"https://open.spotify.com/search/"+q;
}
function lyricsSearchLink(name,artist){
  return "https://genius.com/search?q="+encodeURIComponent([name,artist].filter(Boolean).join(" "));
}
const ATLAS_LANGUAGES=[
  [
    "en-US",
    "English (United States)",
    "Hello, I’m Atlas, your RO’Lyfe listening guide."
  ],
  [
    "en-GB",
    "English (United Kingdom)",
    "Hello, I’m Atlas, your RO’Lyfe listening guide."
  ],
  [
    "en-CA",
    "English (Canada)",
    "Hello, I’m Atlas, your RO’Lyfe listening guide."
  ],
  [
    "en-AU",
    "English (Australia)",
    "Hello, I’m Atlas, your RO’Lyfe listening guide."
  ],
  [
    "ht-HT",
    "Kreyòl Ayisyen · Haitian Creole",
    "Bonjou, mwen se Atlas, gid ou pou koute sou RO’Lyfe."
  ],
  [
    "fr-FR",
    "Français · French (France)",
    "Bonjour, je suis Atlas, votre guide d’écoute RO’Lyfe."
  ],
  [
    "fr-CA",
    "Français · French (Canada)",
    "Bonjour, je suis Atlas, votre guide d’écoute RO’Lyfe."
  ],
  [
    "es-US",
    "Español · Spanish (United States)",
    "Hola, soy Atlas, tu guía de escucha de RO’Lyfe."
  ],
  [
    "es-MX",
    "Español · Spanish (Mexico)",
    "Hola, soy Atlas, tu guía de escucha de RO’Lyfe."
  ],
  [
    "es-ES",
    "Español · Spanish (Spain)",
    "Hola, soy Atlas, tu guía de escucha de RO’Lyfe."
  ],
  [
    "pt-BR",
    "Português · Portuguese (Brazil)",
    "Olá, sou Atlas, seu guia de áudio da RO’Lyfe."
  ],
  [
    "pt-PT",
    "Português · Portuguese (Portugal)",
    "Olá, sou Atlas, o seu guia de áudio da RO’Lyfe."
  ],
  [
    "it-IT",
    "Italiano · Italian",
    "Ciao, sono Atlas, la tua guida all’ascolto di RO’Lyfe."
  ],
  [
    "de-DE",
    "Deutsch · German",
    "Hallo, ich bin Atlas, dein RO’Lyfe Hörbegleiter."
  ],
  [
    "nl-NL",
    "Nederlands · Dutch",
    "Hallo, ik ben Atlas, je RO’Lyfe luistergids."
  ],
  [
    "sv-SE",
    "Svenska · Swedish",
    "Hej, jag är Atlas, din lyssningsguide för RO’Lyfe."
  ],
  [
    "nb-NO",
    "Norsk · Norwegian",
    "Hei, jeg er Atlas, lytteguiden din for RO’Lyfe."
  ],
  [
    "da-DK",
    "Dansk · Danish",
    "Hej, jeg er Atlas, din lytteguide til RO’Lyfe."
  ],
  [
    "fi-FI",
    "Suomi · Finnish",
    "Hei, olen Atlas, RO’Lyfen kuunteluoppaasi."
  ],
  [
    "pl-PL",
    "Polski · Polish",
    "Cześć, jestem Atlas, twój przewodnik po RO’Lyfe."
  ],
  [
    "ru-RU",
    "Русский · Russian",
    "Привет, я Атлас, твой проводник в RO’Lyfe."
  ],
  [
    "uk-UA",
    "Українська · Ukrainian",
    "Привіт, я Атлас, твій гід у RO’Lyfe."
  ],
  [
    "el-GR",
    "Ελληνικά · Greek",
    "Γεια σας, είμαι ο Atlas, ο οδηγός σας στο RO’Lyfe."
  ],
  [
    "tr-TR",
    "Türkçe · Turkish",
    "Merhaba, ben Atlas, RO’Lyfe dinleme rehberiniz."
  ],
  [
    "ar-SA",
    "العربية · Arabic (Saudi Arabia)",
    "مرحباً، أنا أطلس، دليلك للاستماع في RO’Lyfe."
  ],
  [
    "ar-EG",
    "العربية · Arabic (Egypt)",
    "مرحباً، أنا أطلس، دليلك للاستماع في RO’Lyfe."
  ],
  [
    "he-IL",
    "עברית · Hebrew",
    "שלום, אני אטלס, מדריך ההאזנה שלך ב־RO’Lyfe."
  ],
  [
    "hi-IN",
    "हिन्दी · Hindi",
    "नमस्ते, मैं एटलस हूँ, RO’Lyfe पर आपका सुनने का साथी।"
  ],
  [
    "bn-BD",
    "বাংলা · Bengali",
    "নমস্কার, আমি অ্যাটলাস, RO’Lyfe-এ আপনার শ্রবণসঙ্গী।"
  ],
  [
    "ur-PK",
    "اردو · Urdu",
    "السلام علیکم، میں اٹلس ہوں، RO’Lyfe میں آپ کا ساتھی۔"
  ],
  [
    "pa-IN",
    "ਪੰਜਾਬੀ · Punjabi",
    "ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਮੈਂ ਐਟਲਸ ਹਾਂ, RO’Lyfe ਦਾ ਤੁਹਾਡਾ ਸਾਥੀ।"
  ],
  [
    "ta-IN",
    "தமிழ் · Tamil",
    "வணக்கம், நான் அட்லஸ், RO’Lyfe இல் உங்கள் கேட்கும் வழிகாட்டி."
  ],
  [
    "te-IN",
    "తెలుగు · Telugu",
    "నమస్కారం, నేను అట్లాస్, RO’Lyfe లో మీ వినికిడి మార్గదర్శిని."
  ],
  [
    "zh-CN",
    "普通话 · Mandarin (Mainland China)",
    "你好，我是阿特拉斯，你的 RO’Lyfe 收听向导。"
  ],
  [
    "zh-TW",
    "國語 · Mandarin (Taiwan)",
    "你好，我是阿特拉斯，你的 RO’Lyfe 收聽嚮導。"
  ],
  [
    "yue-HK",
    "廣東話 · Cantonese (Hong Kong)",
    "你好，我係 Atlas，你嘅 RO’Lyfe 收聽嚮導。"
  ],
  [
    "ja-JP",
    "日本語 · Japanese",
    "こんにちは、RO’Lyfeのリスニングガイド、アトラスです。"
  ],
  [
    "ko-KR",
    "한국어 · Korean",
    "안녕하세요, RO’Lyfe의 청취 가이드 아틀라스입니다."
  ],
  [
    "vi-VN",
    "Tiếng Việt · Vietnamese",
    "Xin chào, tôi là Atlas, hướng dẫn viên nghe của bạn trên RO’Lyfe."
  ],
  [
    "th-TH",
    "ไทย · Thai",
    "สวัสดี ฉันคือแอตลาส ผู้ช่วยการฟังของคุณใน RO’Lyfe"
  ],
  [
    "id-ID",
    "Bahasa Indonesia · Indonesian",
    "Halo, saya Atlas, panduan mendengarkan Anda di RO’Lyfe."
  ],
  [
    "ms-MY",
    "Bahasa Melayu · Malay",
    "Hai, saya Atlas, panduan pendengaran anda di RO’Lyfe."
  ],
  [
    "fil-PH",
    "Filipino · Tagalog",
    "Kumusta, ako si Atlas, ang gabay mo sa pakikinig sa RO’Lyfe."
  ],
  [
    "sw-KE",
    "Kiswahili · Swahili",
    "Habari, mimi ni Atlas, mwongozo wako wa kusikiliza kwenye RO’Lyfe."
  ],
  [
    "yo-NG",
    "Yorùbá · Yoruba",
    "Ẹ káàbọ̀, èmi ni Atlas, olùtọ́sọ́nà rẹ lórí RO’Lyfe."
  ],
  [
    "am-ET",
    "አማርኛ · Amharic",
    "ሰላም፣ እኔ አትላስ ነኝ፣ በ RO’Lyfe የእርስዎ መመሪያ።"
  ],
  [
    "af-ZA",
    "Afrikaans",
    "Hallo, ek is Atlas, jou RO’Lyfe-luistergids."
  ]
];
function canonicalVoiceLanguage(value){
  const lang=String(value||"en-US").replace(/_/g,"-").trim();
  try{return Intl.getCanonicalLocales(lang)[0]||"en-US";}catch(_){return /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(lang)?lang:"en-US";}
}
function atlasLanguageEntry(value){
  const lang=canonicalVoiceLanguage(value);
  return ATLAS_LANGUAGES.find(row=>row[0].toLowerCase()===lang.toLowerCase())||
    ATLAS_LANGUAGES.find(row=>row[0].split("-")[0]===lang.split("-")[0]);
}
function languageDisplayName(lang){
  const exact=ATLAS_LANGUAGES.find(row=>row[0].toLowerCase()===String(lang).toLowerCase());
  if(exact)return exact[1];
  try{return new Intl.DisplayNames(["en"],{type:"language"}).of(lang)||lang;}catch(_){return lang;}
}
function voiceSample(lang){
  return atlasLanguageEntry(lang)?.[2]||"Hello, I’m Atlas, your RO’Lyfe listening guide.";
}
function bestDeviceVoice(voices,lang){
  const target=canonicalVoiceLanguage(lang).toLowerCase();
  const base=target.split("-")[0];
  const exact=voices.filter(v=>canonicalVoiceLanguage(v.lang).toLowerCase()===target);
  // Do not substitute Mandarin for Cantonese or switch Chinese writing/region variants.
  const related=base==="zh"||base==="yue"?[]:voices.filter(v=>canonicalVoiceLanguage(v.lang).toLowerCase().split("-")[0]===base);
  const candidates=exact.length?exact:related;
  return candidates.find(v=>/natural|enhanced|premium|google/i.test(v.name))||candidates[0]||null;
}
function readVoices(){
  const synthesizer=window.speechSynthesis;
  const voices=synthesizer?.getVoices?.()||[];
  const select=$("atlasLanguage");
  const current=canonicalVoiceLanguage(state.voiceLanguage);
  const entries=new Map(ATLAS_LANGUAGES.map(row=>[row[0],row[1]]));
  voices.forEach(v=>{
    if(!v.lang)return;
    const language=canonicalVoiceLanguage(v.lang);
    if(!entries.has(language))entries.set(language,languageDisplayName(language)+" · "+language);
  });
  if(!entries.has(current))entries.set(current,languageDisplayName(current)+" · "+current);
  state.voiceLanguage=current;
  state.preferredVoice=bestDeviceVoice(voices,current);
  if(select){
    const installed=[],extra=[];
    for(const [lang,label] of entries){
      const match=bestDeviceVoice(voices,lang);
      const option='<option value="'+safe(lang)+'">'+safe(label)+'</option>';
      (match?installed:extra).push(option);
    }
    select.innerHTML=(installed.length?'<optgroup label="Device voices available">'+installed.join("")+"</optgroup>":"")+
      (extra.length?'<optgroup label="More languages · voice may require installation">'+extra.join("")+"</optgroup>":"");
    select.value=current;
  }
  const support=$("atlasVoiceSupport");
  if(support){
    if(!synthesizer)support.textContent="Speech output is unavailable in this browser. Language remains selected for text chat and supported microphone input.";
    else if(state.preferredVoice){
      const actual=canonicalVoiceLanguage(state.preferredVoice.lang);
      support.textContent=actual.toLowerCase()===current.toLowerCase()
        ?"Device voice available: "+state.preferredVoice.name+"."
        :"Using a matching-language device voice ("+actual+"). The exact accent is not installed.";
    }else support.textContent="Voice not confirmed on this device. Install a matching system voice if speech is unavailable. Text chat can still use this language.";
  }
  return voices;
}
if("speechSynthesis" in window){
  window.speechSynthesis.addEventListener?.("voiceschanged",readVoices);
}
function setVoiceStatus(text){if($("voiceStatus"))$("voiceStatus").textContent=text;}
function say(text){
  state.lastSpeech=text;
  if(!state.aiEnabled)return;
  if(!("speechSynthesis" in window)){setVoiceStatus("Speech voice unavailable on this browser.");return;}
  try{
    const installed=readVoices();
    if(installed.length&&!state.preferredVoice){
      setVoiceStatus("Matching speech voice is not installed on this device.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang=state.preferredVoice?.lang||state.voiceLanguage||"en-US";
    if(state.preferredVoice)utterance.voice=state.preferredVoice;
    utterance.rate=0.96;
    utterance.pitch=1.0;
    utterance.volume=Math.max(0,Math.min(1,state.voiceVolume/100));
    utterance.onstart=()=>setVoiceStatus("Atlas is speaking…");
    utterance.onend=()=>setVoiceStatus("Ready when you are");
    utterance.onerror=()=>setVoiceStatus("Voice unavailable. Check your device's speech voices or choose another language.");
    window.speechSynthesis.speak(utterance);
  }catch(_){setVoiceStatus("Tap Speak to hear Atlas");}
}
function setAtlasMessage(text,speak=false){
  if($("atlasMessage"))$("atlasMessage").textContent=text;
  if(speak&&state.aiEnabled)say(text);
}
function setAIEnabled(enabled){
  state.aiEnabled=Boolean(enabled);
  try{localStorage.setItem(AI_KEY,String(state.aiEnabled));}catch(_){}
  const label=state.aiEnabled?"✦ Atlas ON":"✦ Atlas OFF";
  if($("atlasToggle")){$("atlasToggle").textContent=label;$("atlasToggle").setAttribute("aria-pressed",String(state.aiEnabled));}
  if($("atlasDock")){$("atlasDock").textContent=label;$("atlasDock").classList.toggle("off",!state.aiEnabled);}
  if($("atlasPower")){$("atlasPower").textContent=state.aiEnabled?"AI ON · Turn off":"AI OFF · Turn on";$("atlasPower").classList.toggle("off",!state.aiEnabled);$("atlasPower").setAttribute("aria-pressed",String(state.aiEnabled));}
  if(!state.aiEnabled){
    try{window.speechSynthesis?.cancel();}catch(_){}
    if(state.recognition){try{state.recognition.stop();}catch(_){}state.recognition=null;}
    closeAtlas();
    setVoiceStatus("Atlas is off");
  }else{
    setVoiceStatus("Atlas is on · voice ready");
  }
}
function syncAtlasControls(open){
  const dock=$("atlasDock"),toggle=$("atlasToggle");
  if(dock){
    dock.textContent=!state.aiEnabled?"✦ Atlas OFF":(open?"✦ Atlas ON":"✦ Return to Atlas");
    dock.title=!state.aiEnabled?"Turn Atlas on":(open?"Atlas is open · tap to minimize":"Return to your Atlas conversation");
    dock.setAttribute("aria-label",!state.aiEnabled?"Turn Atlas on":(open?"Minimize Atlas conversation":"Return to Atlas conversation"));
  }
  if(toggle){
    toggle.textContent=state.aiEnabled?"✦ Atlas ON":"✦ Atlas OFF";
    toggle.title=open?"Minimize Atlas conversation":"Open Atlas conversation";
    toggle.setAttribute("aria-label",open?"Minimize Atlas conversation":"Open Atlas conversation");
  }
}
function openAtlas(open=true){
  if(open&&!state.aiEnabled)return;
  $("atlasPanel").classList.toggle("open",open);
  $("atlasPanel").setAttribute("aria-hidden",String(!open));
  $("atlasToggle")?.setAttribute("aria-expanded",String(open));
  $("atlasDock")?.setAttribute("aria-expanded",String(open));
  syncAtlasControls(open);
}
function closeAtlas(){
  $("atlasPanel")?.classList.remove("open");
  $("atlasPanel")?.setAttribute("aria-hidden","true");
  $("atlasToggle")?.setAttribute("aria-expanded","false");
  $("atlasDock")?.setAttribute("aria-expanded","false");
  syncAtlasControls(false);
}
function toggleAtlas(){
  if(!state.aiEnabled){setAIEnabled(true);openAtlas(true);setAtlasMessage("Atlas is back. I'm ready to help you find your next sound.",true);return;}
  openAtlas(!$("atlasPanel").classList.contains("open"));
}
function radio(id){return document.getElementById(id);}
const RADIO_GENRES={
  "hip-hop":["hip-hop","hip hop","rap"],
  "old-school-hip-hop":["old-school-hip-hop","old school hip hop","old school hip-hop","old-school hip-hop","old school","old-school"],
  "rnb":["rnb","r&b","r & b","r and b","rhythm and blues","soul"],
  "neo-soul":["neo-soul","neo soul"],
  "reggae":["reggae","roots reggae"],
  "dancehall":["dancehall","bashment"],
  "soca":["soca","calypso"],
  "kompa-zouk":["kompa-zouk","kompa","konpa","compas","zouk"],
  "afrobeats":["afrobeats","afrobeat"],
  "smooth-jazz":["smooth-jazz","smooth jazz","jazz"],
  "caribbean":["caribbean","island","island music"],
  "lofi":["lofi","lo-fi","chill music"],
  "trap":["trap"],
  "drill":["drill","uk drill"],
  "underground-hip-hop":["underground hip hop","underground-hip-hop","alternative rap"],
  "country":["country","country music"]
};
function radioGenre(value){
  const v=String(value||"").trim().toLowerCase();
  for(const [key,aliases] of Object.entries(RADIO_GENRES))if(aliases.includes(v))return key;
  return "";
}
function launchRadio(genre){
  const launch=radio("rolRadioLauncher"),panel=radio("rolRadioPanel");
  if(launch&&(!panel||!panel.classList.contains("open")))launch.click();
  const select=radio("rolRadioGenre"),wanted=radioGenre(genre);
  if(select&&wanted&&Array.from(select.options).some(option=>option.value===wanted)&&select.value!==wanted){
    select.value=wanted;select.dispatchEvent(new Event("change",{bubbles:true}));
  }
  return !!radio("rolRadioPanel")?.classList.contains("open");
}
// Deterministic, device-local radio controls, independent of the online AI service.
const ATLAS_RADIO_MESSAGES={"en":["The radio panel isn't ready yet. Try the Radio button and ask me again.","I can open radio, choose a genre, go to the next or previous station, pause or resume, tell you the current station, and save a station. Try “open reggae radio” or “next station”. These radio controls work without online AI.","No radio station is selected yet. Ask me to open radio and choose your sound.","The selected station is {name}. The radio player is active.","The selected station is {name}. The radio is not currently playing.","Requested the next station. Give the player a moment to connect.","Requested the previous station. Give the player a moment to connect.","Radio playback is already paused or no station is playing.","Radio paused. Ask me to resume when you're ready.","The radio player is already active.","Requested radio playback. If your browser asks for another tap, press Play in Music Stations.","Choose a radio station first. Then I can save it on this device.","That station is already saved on this device.","Station saved on this device.","I requested the save. Check Saved Stations for confirmation.","Music Stations is open. Pick a station or ask me for a genre.","Music Stations is open, but that genre isn't available in the current radio player. Pick one of the listed genres.","Music Stations is set to {name}. Choose a station and press Play when ready."],"ht":["Radyo a poko pare. Peze bouton Radio a epi mande m ankò.","Mwen ka ouvri radyo a, chwazi yon estil, pase nan estasyon apre oswa anvan an, mete l sou poz, rekòmanse l epi sove yon estasyon. Eseye “louvri radyo reggae” oswa “pwochen estasyon”. Kòmand sa yo mache san AI sou entènèt.","Ou poko chwazi yon estasyon. Mande m ouvri radyo a epi chwazi mizik ou renmen.","Estasyon ou chwazi a se {name}. Radyo a ap jwe.","Estasyon ou chwazi a se {name}. Radyo a pa ap jwe kounye a.","Mwen mande pwochen estasyon an. Tann yon ti moman pou li konekte.","Mwen mande estasyon anvan an. Tann yon ti moman pou li konekte.","Radyo a deja sou poz oswa pa gen estasyon k ap jwe.","Radyo a sou poz. Mande m rekòmanse l lè ou pare.","Radyo a deja ap jwe.","Mwen mande pou radyo a jwe. Si navigatè a mande w peze ankò, peze Play nan Music Stations.","Chwazi yon estasyon anvan. Apre sa mwen ka sove l sou aparèy sa a.","Estasyon sa a deja sove sou aparèy sa a.","Estasyon an sove sou aparèy sa a.","Mwen mande pou sove estasyon an. Tcheke Saved Stations pou konfime.","Music Stations ouvri. Chwazi yon estasyon oswa mande m yon estil mizik.","Music Stations ouvri, men estil sa a pa disponib. Chwazi youn nan estil ki nan lis la.","Music Stations sou {name}. Chwazi yon estasyon epi peze Play lè ou pare."],"fr":["Le panneau radio n’est pas prêt. Appuyez sur Radio et redemandez-moi.","Je peux ouvrir la radio, choisir un genre, passer à la station suivante ou précédente, mettre en pause, reprendre et enregistrer une station. Essayez « ouvre la radio reggae » ou « station suivante ». Ces commandes fonctionnent sans IA en ligne.","Aucune station n’est sélectionnée. Demandez-moi d’ouvrir la radio et choisissez votre style.","La station sélectionnée est {name}. La radio est en cours de lecture.","La station sélectionnée est {name}. La radio n’est pas en cours de lecture.","J’ai demandé la station suivante. Laissez le lecteur se connecter.","J’ai demandé la station précédente. Laissez le lecteur se connecter.","La radio est déjà en pause ou aucune station ne joue.","La radio est en pause. Demandez-moi de reprendre lorsque vous êtes prêt.","La radio est déjà en cours de lecture.","J’ai demandé la lecture. Si le navigateur vous le demande, appuyez sur Play dans Music Stations.","Choisissez d’abord une station. Je pourrai ensuite l’enregistrer sur cet appareil.","Cette station est déjà enregistrée sur cet appareil.","Station enregistrée sur cet appareil.","J’ai demandé l’enregistrement. Vérifiez Saved Stations pour confirmer.","Music Stations est ouvert. Choisissez une station ou demandez-moi un genre.","Music Stations est ouvert, mais ce genre n’est pas disponible. Choisissez un genre de la liste.","Music Stations est réglé sur {name}. Choisissez une station puis appuyez sur Play."],"es":["El panel de radio aún no está listo. Pulsa Radio y vuelve a preguntarme.","Puedo abrir la radio, elegir un género, pasar a la estación siguiente o anterior, pausar, reanudar y guardar una estación. Prueba «abre la radio reggae» o «siguiente estación». Estos controles funcionan sin IA en línea.","Aún no hay una estación seleccionada. Pídeme que abra la radio y elige tu música.","La estación seleccionada es {name}. La radio está reproduciendo.","La estación seleccionada es {name}. La radio no está reproduciendo ahora.","He solicitado la siguiente estación. Dale un momento al reproductor para conectarse.","He solicitado la estación anterior. Dale un momento al reproductor para conectarse.","La radio ya está en pausa o no hay ninguna estación reproduciéndose.","Radio en pausa. Pídeme que la reanude cuando quieras.","La radio ya está reproduciendo.","He solicitado la reproducción. Si tu navegador lo requiere, pulsa Play en Music Stations.","Elige primero una estación. Después puedo guardarla en este dispositivo.","Esa estación ya está guardada en este dispositivo.","Estación guardada en este dispositivo.","He solicitado que se guarde. Consulta Saved Stations para confirmarlo.","Music Stations está abierto. Elige una estación o pídeme un género.","Music Stations está abierto, pero ese género no está disponible. Elige uno de la lista.","Music Stations está configurado en {name}. Elige una estación y pulsa Play."],"pt":["O painel da rádio ainda não está pronto. Toque em Radio e pergunte novamente.","Posso abrir a rádio, escolher um gênero, passar para a estação seguinte ou anterior, pausar, retomar e salvar uma estação. Experimente «abra a rádio reggae» ou «próxima estação». Esses controles funcionam sem IA online.","Nenhuma estação foi selecionada. Peça para abrir a rádio e escolha seu estilo.","A estação selecionada é {name}. A rádio está tocando.","A estação selecionada é {name}. A rádio não está tocando agora.","Solicitei a próxima estação. Aguarde um momento para conectar.","Solicitei a estação anterior. Aguarde um momento para conectar.","A rádio já está pausada ou nenhuma estação está tocando.","Rádio pausada. Peça para retomar quando estiver pronto.","A rádio já está tocando.","Solicitei a reprodução. Se o navegador pedir, toque em Play em Music Stations.","Escolha uma estação primeiro. Depois posso salvá-la neste dispositivo.","Essa estação já está salva neste dispositivo.","Estação salva neste dispositivo.","Solicitei o salvamento. Verifique Saved Stations para confirmar.","Music Stations está aberto. Escolha uma estação ou peça um gênero.","Music Stations está aberto, mas esse gênero não está disponível. Escolha um da lista.","Music Stations está configurado para {name}. Escolha uma estação e toque em Play."]};
const ATLAS_RADIO_PHRASES={"ht":{"help":["bonjou","alo","ede m","ed","sa ou ka fe","koman pou mwen itilize radyo"],"open radio":["louvri radyo","ouvri radyo","montre m radyo"],"next station":["pwochen estasyon","lot estasyon","estasyon apre"],"previous station":["estasyon anvan","estasyon anvan an"],"pause radio":["poz radyo","mete radyo sou poz","pran poz","sispann radyo"],"resume radio":["reprann radyo","rekomanse radyo","jwe radyo"],"save station":["sove estasyon","sove estasyon an","sove estasyon sa a"],"current station":["ki estasyon","ki estasyon kap jwe","ki estasyon k ap jwe"]},"fr":{"help":["bonjour","salut","aide","aide moi","que peux tu faire","comment utiliser la radio"],"open radio":["ouvre la radio","ouvrir la radio","ouvrez la radio","montre la radio"],"next station":["station suivante","la station suivante","prochaine station","passe a la station suivante"],"previous station":["station precedente","la station precedente","reviens a la station precedente"],"pause radio":["pause","pause radio","mets la radio en pause","mettre la radio en pause","arrete la radio"],"resume radio":["reprends la radio","reprendre la radio","joue la radio","relance la radio"],"save station":["enregistre la station","enregistre cette station","sauvegarde la station","sauvegarde cette station"],"current station":["quelle station","station actuelle","quelle station joue"]},"es":{"help":["hola","buenos dias","ayuda","ayudame","que puedes hacer","como uso la radio"],"open radio":["abre la radio","abrir la radio","muestra la radio"],"next station":["siguiente estacion","estacion siguiente","proxima estacion"],"previous station":["estacion anterior","anterior estacion"],"pause radio":["pausa","pausa la radio","pausar la radio","deten la radio"],"resume radio":["reanuda la radio","reanudar la radio","reproduce la radio","pon la radio"],"save station":["guarda la estacion","guarda esta estacion","guardar estacion"],"current station":["que estacion","estacion actual","que estacion esta sonando"]},"pt":{"help":["ola","oi","ajuda","ajude me","o que voce pode fazer","como uso a radio"],"open radio":["abra o radio","abra a radio","abrir o radio","abrir a radio","mostre a radio"],"next station":["proxima estacao","estacao seguinte"],"previous station":["estacao anterior"],"pause radio":["pausa","pause o radio","pause a radio","pausar o radio","pare a radio"],"resume radio":["retome o radio","retome a radio","reproduza a radio","toque a radio"],"save station":["salve a estacao","salve esta estacao","guardar estacao"],"current station":["qual estacao","estacao atual","qual estacao esta tocando"]}};
function radioReplyText(index,name=""){
  const lang=(state.voiceLanguage||"en-US").split("-")[0];
  const lines=ATLAS_RADIO_MESSAGES[lang]||ATLAS_RADIO_MESSAGES.en;
  return lines[index].replace("{name}",String(name));
}
function normalizeLocalRadioRequest(raw){
  const normalized=String(raw||"").trim().toLowerCase().replace(/[!?.,]+$/g,"").trim()
    .replace(/^(?:hey\s+)?atlas[,:]?\s+/,"").replace(/^(?:please\s+|(?:can|could|would)\s+you\s+)/,"").replace(/\s+please$/,"").trim();
  const lang=(state.voiceLanguage||"en-US").split("-")[0];
  const phrases=ATLAS_RADIO_PHRASES[lang];
  if(!phrases)return normalized;
  const plain=normalized.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/^[¿¡]/,"").replace(/[’'-]/g," ").replace(/\s+/g," ").trim();
  for(const [command,options] of Object.entries(phrases))if(options.includes(plain))return command;
  const genrePattern={
    ht:/^(?:louvri|ouvri|jwe|chache|chwazi)\s+(?:radyo\s+)?(.+?)(?:\s+radyo)?$/,
    fr:/^(?:ouvre|ouvrir|ouvrez|joue|cherche|choisis|ecoute)\s+(?:(?:la radio|une radio|des stations|du|de la|le|la)\s+)?(.+?)(?:\s+radio)?$/,
    es:/^(?:abre|abrir|pon|busca|reproduce|elige)\s+(?:(?:la radio|una radio|estaciones|el|la)\s+)?(.+?)(?:\s+radio)?$/,
    pt:/^(?:abra|abrir|toque|procure|escolha)\s+(?:(?:o radio|a radio|uma radio|estacoes|o|a)\s+)?(.+?)(?:\s+radio)?$/
  }[lang];
  const genreMatch=plain.match(genrePattern);
  if(genreMatch&&radioGenre(genreMatch[1]))return "open "+genreMatch[1]+" radio";
  return normalized;
}
function localRadioReply(raw){
  const normalized=normalizeLocalRadioRequest(raw);
  const unavailable=radioReplyText(0);
  const guide=radioReplyText(1);
  const audio=radio("rolRadioAudio");
  if(/^(?:hi|hello|hey)(?: atlas)?$/.test(normalized)||/^(?:help(?: me)?(?: with (?:the )?radio)?|how (?:can you help(?: me)?|do i use (?:the )?radio|can you help me use (?:the )?radio)|what can you do(?: (?:for|with) (?:the )?radio)?|show (?:me )?(?:your )?(?:radio )?commands)$/.test(normalized))return guide;
  if(/^(?:what(?:'s| is) (?:the )?(?:current station|station|radio station|playing|on now)|what station (?:is this|am i listening to)|current station|now playing)$/.test(normalized)){
    const station=radio("rolRadioStation")?.textContent?.trim();
    if(!station||/choose a station/i.test(station))return radioReplyText(2);
    return radioReplyText(audio&&!audio.paused?3:4,station);
  }
  if(/^(?:next(?: radio)? station|next radio|skip(?: to (?:the )?next station)?|change station|switch (?:to (?:the )?)?next station)$/.test(normalized)){
    if(!launchRadio()||!radio("rolRadioNext"))return unavailable;
    radio("rolRadioNext").click();
    return radioReplyText(5);
  }
  if(/^(?:previous(?: radio)? station|previous radio|go back(?: one station)?|last station|back a station)$/.test(normalized)){
    if(!launchRadio()||!radio("rolRadioPrevious"))return unavailable;
    radio("rolRadioPrevious").click();
    return radioReplyText(6);
  }
  if(/^(?:pause|stop)(?: (?:the )?(?:radio|music|station|playback))?$/.test(normalized)){
    if(!audio||audio.paused)return radioReplyText(7);
    audio.pause();updateQuickPlayback();return radioReplyText(8);
  }
  if(/^(?:resume|play|start)(?: (?:the )?(?:radio|music|station|playback))?$/.test(normalized)||normalized==="continue listening"){
    if(!launchRadio())return unavailable;
    if(audio&&!audio.paused)return radioReplyText(9);
    const play=radio("rolRadioPlay");
    if(!play)return unavailable;
    play.click();
    return radioReplyText(10);
  }
  if(/^(?:save|favorite|favourite|bookmark)(?: (?:this|the|current))? (?:radio )?station$/.test(normalized)){
    if(!launchRadio())return unavailable;
    const button=radio("rolRadioSaveStation");
    if(!button||button.disabled)return radioReplyText(11);
    if(button.getAttribute("aria-pressed")==="true")return radioReplyText(12);
    button.click();syncAtlasStationSaveButton();
    return button.getAttribute("aria-pressed")==="true"?radioReplyText(13):radioReplyText(14);
  }
  if(/^(?:open|show|find|browse|launch)(?: me)? (?:the )?(?:live )?(?:radio|music stations|radio stations|stations)$/.test(normalized)||normalized==="radio"||normalized==="radio stations"){
    return launchRadio()?radioReplyText(15):unavailable;
  }
  const genrePhrase=normalized.replace(/^(?:(?:open|show|find|browse|play|select|switch to|listen to|put on)(?: me)?(?: some| the)?\s+)/,"")
    .replace(/\s+(?:radio stations|radio station|stations|radio|music)$/,"").trim();
  const genre=radioGenre(genrePhrase);
  if(genre){
    if(!launchRadio(genre))return unavailable;
    const select=radio("rolRadioGenre");
    if(select?.value!==genre)return radioReplyText(16);
    const label=select.selectedOptions[0]?.textContent||genrePhrase;
    return radioReplyText(17,label);
  }
  return null;
}
function act(action){
  if(action==="previous"){
    const previous=radio("rolRadioPrevious");
    if(previous){previous.click();setAtlasMessage("Going back to the previous radio station.",true);}
    else{launchRadio();setAtlasMessage("Your Music Stations panel is ready. Choose a station to start listening.",true);}
  }else if(action==="pause"){
    const audio=radio("rolRadioAudio"),play=radio("rolRadioPlay");
    if(audio&&!audio.paused){
      audio.pause();
      setAtlasMessage("Radio paused. Tap Resume whenever you're ready.",true);
    }else if(audio&&audio.src){
      audio.play().then(()=>setAtlasMessage("Your station is playing again.",true)).catch(()=>{launchRadio();setAtlasMessage("Tap Play in Music Stations to resume this broadcaster.",true);});
    }else if(play){
      play.click();
      setAtlasMessage("Opening your radio controls. Choose a station if one is not selected yet.",true);
    }else{
      launchRadio();setAtlasMessage("Open Music Stations and choose a station to play.",true);
    }
    updateQuickPlayback();
  }else if(action==="next"){
    const next=radio("rolRadioNext");
    if(next){
      next.click();
      setAtlasMessage("Moving to the next station in your live radio list. It may take a moment to connect.",true);
    }else{launchRadio();setAtlasMessage("Your live radio panel is open. Choose a station and press Play to start the music.",true);}
  }else if(action==="save_station"){
    if(!radio("rolRadioPanel")?.classList.contains("open"))launchRadio();
    const saveButton=radio("rolRadioSaveStation");
    if(!saveButton||saveButton.disabled){
      syncAtlasStationSaveButton();
      setAtlasMessage("Choose or play a station in Music Stations first. Then tap Save station here to keep it on this device.",true);
      return;
    }
    const wasSaved=saveButton.getAttribute("aria-pressed")==="true";
    const stationName=(radio("rolRadioStation")?.textContent||"this station").trim();
    saveButton.click();
    syncAtlasStationSaveButton();
    setAtlasMessage(wasSaved?"Removed "+stationName+" from your saved stations.":"Saved "+stationName+" to your listening list on this device.",true);
  }else if(action==="trending"){
    $("discover").scrollIntoView({behavior:"smooth"});
    loadTrending(state.trend);
    setAtlasMessage("Let's check the popular and trending shelf. You'll find artist and track discovery here, with links to authorized listening services.",true);
  }else if(action==="pick"){
    const menu=$("moodMenu");
    if(menu){menu.open=true;menu.scrollIntoView({behavior:"smooth",block:"center"});}
    setAtlasMessage("What sounds good today? Choose a genre, browse podcasts, or let me surprise you.",true);
  }
}
function syncAtlasStationSaveButton(){
  const button=document.querySelector('[data-atlas-action="save_station"]');
  if(!button)return;
  const source=radio("rolRadioSaveStation");
  const isSaved=source?.getAttribute("aria-pressed")==="true";
  const ready=!!source&&!source.disabled;
  button.textContent=isSaved?"♥ Saved · Remove":"♡ Save station";
  button.setAttribute("aria-pressed",String(isSaved));
  button.classList.toggle("is-saved",isSaved);
  button.title=ready?(isSaved?"Remove the current station from Saved Stations":"Save the current station on this device"):"Choose or play a station in Music Stations first";
}
function observeAtlasStationSaveButton(){
  const attach=()=>{
    const source=radio("rolRadioSaveStation");
    if(!source)return false;
    syncAtlasStationSaveButton();
    const observer=new MutationObserver(syncAtlasStationSaveButton);
    observer.observe(source,{attributes:true,childList:true,characterData:true,subtree:true});
    return true;
  };
  if(attach())return;
  const mountObserver=new MutationObserver(()=>{
    if(attach())mountObserver.disconnect();
  });
  mountObserver.observe(document.body,{childList:true,subtree:true});
}
function updateQuickPlayback(){
  const audio=radio("rolRadioAudio"),button=$("quickPauseToggle"),art=document.querySelector(".hero-art");
  const playing=!!audio&&!audio.paused;
  const hasStation=!!audio&&!!audio.src;
  if(button){
    button.textContent=playing?"Ⅱ Pause":(hasStation?"▶ Resume":"▶ Play");
    button.setAttribute("aria-pressed",String(playing));
    button.setAttribute("aria-label",playing?"Pause radio":"Resume radio");
    button.title=playing?"Pause the current station":(hasStation?"Resume the current station":"Open radio and choose a station");
  }
  if(art)art.classList.toggle("is-playing",playing);
}
function saved(key){return state.saved.some(item=>item.key===key);}
function persistSaved(){try{localStorage.setItem(SAVED_KEY,JSON.stringify(state.saved));}catch(_){setAtlasMessage("I couldn't save that on this device. Your browser storage may be full or disabled.");}}
function addSaved(item){
  const existed=saved(item.key);
  state.saved=state.saved.filter(x=>x.key!==item.key);
  if(!existed)state.saved.unshift({...item,savedAt:Date.now()});
  state.saved=state.saved.slice(0,150);
  persistSaved();renderSaved();renderTracks();renderArtistProfileButtons();
}
function safeHref(value){
  try{
    const url=new URL(String(value||""),window.location.origin);
    return url.protocol==="https:"||url.protocol==="http:"?url.href:"";
  }catch(_){return "";}
}
function renderSaved(){
  $("savedCount").textContent=state.saved.length+" saved";
  $("savedList").innerHTML=state.saved.length?state.saved.map(item=>{
    const href=safeHref(item.url);
    const open=href?'<a class="mini" target="_blank" rel="noopener noreferrer" href="'+safe(href)+'">Open ↗</a>':"";
    return '<div class="saved-row"><span class="track-icon">'+(item.type==="podcast"?"🎙":item.type==="album"?"💿":"♫")+'</span><div class="saved-copy"><strong>'+safe(item.title)+'</strong><small>'+safe(item.subtitle||item.type)+'</small></div><div class="saved-actions">'+open+'<button type="button" data-remove="'+safe(item.key)+'">Remove</button></div></div>';
  }).join(""):'<p class="fine">Your list is waiting for its first favorite. Tap Save or Follow on an item.</p>';
}
function trackKey(track){return "track:"+String(track.name||"").toLowerCase()+"|"+String(track.artist||"").toLowerCase();}
function renderTracks(){
  $("trendingGrid").innerHTML=state.tracks.length?state.tracks.map((track,index)=>{
    const key=trackKey(track),isSaved=saved(key);
    return '<article class="track-card"><div class="track-top"><span class="track-icon">♫</span><span class="rank">#'+(index+1)+'</span></div><h3>'+safe(track.name)+'</h3><p class="muted">'+safe(track.artist||"Artist")+'</p><div class="actions"><button class="mini preview-lookup" type="button" data-preview-track="'+index+'">▶ Find preview</button><a class="mini" target="_blank" rel="noopener noreferrer" href="'+safe(openLinkSearch("spotify",track.name,track.artist))+'">Spotify ↗</a><a class="mini" target="_blank" rel="noopener noreferrer" href="'+safe(openLinkSearch("youtube",track.name,track.artist))+'">YouTube Music ↗</a><a class="mini" target="_blank" rel="noopener noreferrer" href="'+safe(lyricsSearchLink(track.name,track.artist))+'">Lyrics ↗</a><button class="mini '+(isSaved?"saved":"")+'" type="button" data-save-track="'+index+'">'+(isSaved?"♥ Saved":"♡ Save")+'</button></div><div class="preview-slot" id="trend-preview-'+index+'"></div></article>';
  }).join(""):'<div class="empty">No tracks loaded. Try Refresh or choose another genre.</div>';
  const more=$("loadMoreTracks");
  if(more){
    more.hidden=!state.tracks.length||state.trackPage>=state.trackPages;
    more.disabled=state.trackLoading;
    more.textContent=state.trackLoading?"Loading more…":"Load 24 more tracks ↓";
  }
  const readButton=$("atlasReadDiscovery");
  if(readButton)readButton.hidden=!state.tracks.length;
}
async function lastfm(method,extra={}){
  const params=new URLSearchParams({method,limit:String(TRENDING_PAGE_SIZE),...extra});
  const response=await fetch(LASTFM_API+"?"+params.toString(),{headers:{Accept:"application/json"}});
  const body=await response.json();
  if(!response.ok||body.error)throw new Error(body.error||"Last.fm discovery is temporarily unavailable.");
  return body.data||{};
}
async function verifyReggaeTrack(track){
  try{
    const term=[track.artist,track.name].filter(Boolean).join(" ");
    const url="https://itunes.apple.com/search?"+new URLSearchParams({term,entity:"song",media:"music",limit:"8",country:"US"});
    const response=await fetch(url,{headers:{Accept:"application/json"}});
    if(!response.ok)return false;
    const data=await response.json();
    const wantedTitle=normalizeCatalogText(track.name),wantedArtist=normalizeCatalogText(track.artist);
    const match=(data.results||[]).find(item=>{
      const title=normalizeCatalogText(item.trackName),artist=normalizeCatalogText(item.artistName);
      return title===wantedTitle&&(artist===wantedArtist||artist.includes(wantedArtist)||wantedArtist.includes(artist));
    });
    return !!match&&/reggae/i.test(String(match.primaryGenreName||match.genreName||""));
  }catch(_){return false;}
}
async function filterReggaeTracks(list){
  const kept=[];
  let cursor=0;
  const workers=Array.from({length:4},async()=>{
    while(cursor<list.length){
      const index=cursor++,track=list[index];
      if(await verifyReggaeTrack(track))kept[index]=track;
    }
  });
  await Promise.all(workers);
  return kept.filter(Boolean);
}
async function loadTrending(tag=state.trend,append=false){
  if(state.trackLoading)return;
  state.atlasFocus="trending";
  state.trend=tag;
  if(!append){state.trackPage=1;state.trackPages=1;state.tracks=[];}
  else state.trackPage=Math.min(10,state.trackPage+1);
  const page=state.trackPage;
  document.querySelectorAll("[data-trend]").forEach(button=>button.classList.toggle("selected",button.dataset.trend===tag));
  state.trackLoading=true;
  if(!append)$("trendingGrid").innerHTML='<div class="empty">Finding your listening picks…</div>';
  if($("loadMoreTracks")){$("loadMoreTracks").disabled=true;$("loadMoreTracks").textContent="Loading more…";}
  try{
    const query={limit:String(TRENDING_PAGE_SIZE),page:String(page)};
    const payload=tag==="all"?await lastfm("chart.getTopTracks",query):await lastfm("tag.getTopTracks",{...query,tag});
    const root=payload.tracks||payload.toptracks||{};
    const list=asArray(root.track).map(item=>({name:item.name,artist:typeof item.artist==="string"?item.artist:item.artist?.name||""})).filter(item=>item.name);
    // Last.fm tags can be noisy: independently verify Reggae/Dancehall shelf entries against Apple’s catalog genre before showing them.
    const verifiedList=(tag==="reggae"||tag==="dancehall")?await filterReggaeTracks(list):list;
    const seen=new Set(state.tracks.map(track=>trackKey(track)));
    const fresh=verifiedList.filter(track=>!seen.has(trackKey(track)));
    state.tracks=append?[...state.tracks,...fresh]:fresh;
    const totalPages=Number(root["@attr"]?.totalPages||root["@attr"]?.totalpages||0);
    state.trackPages=totalPages?Math.min(10,totalPages):(list.length>=TRENDING_PAGE_SIZE?10:page);
    if(append&&!fresh.length)state.trackPages=page;
    renderTracks();
  }catch(error){
    if(!append)state.tracks=[];
    renderTracks();
    $("trendingGrid").insertAdjacentHTML("beforeend",'<div class="empty">'+safe(error.message)+' Try Refresh or choose another chart.</div>');
  }finally{
    state.trackLoading=false;
    renderTracks();
  }
}

function normalizeCatalogText(value){
  return String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
}
async function findAppleTrack(name,artist){
  const term=[artist,name].filter(Boolean).join(" ");
  const query=new URLSearchParams({term,entity:"song",media:"music",limit:"12",country:"US"});
  const response=await fetch("https://itunes.apple.com/search?"+query.toString(),{headers:{Accept:"application/json"}});
  if(!response.ok)throw new Error("Apple Music preview search is temporarily unavailable.");
  const data=await response.json();
  const wantedTitle=normalizeCatalogText(name),wantedArtist=normalizeCatalogText(artist);
  const results=asArray(data.results);
  const scored=results.map(item=>{
    const title=normalizeCatalogText(item.trackName),performer=normalizeCatalogText(item.artistName);
    let score=0;
    if(title===wantedTitle)score+=5;
    else if(title.includes(wantedTitle)||wantedTitle.includes(title))score+=2;
    if(performer===wantedArtist)score+=6;
    else if(performer.includes(wantedArtist)||wantedArtist.includes(performer))score+=3;
    return {item,score};
  }).filter(result=>result.score>=8).sort((a,b)=>b.score-a.score);
  return scored[0]?.item||null;
}
async function attachApplePreview(slot,button,name,artist){
  if(!slot||button.dataset.previewLoaded==="true")return;
  button.disabled=true;
  button.textContent="Finding preview…";
  try{
    const item=await findAppleTrack(name,artist);
    if(!item){
      slot.innerHTML='<small class="preview-note">No matching Apple Music preview was returned. Use Spotify or YouTube Music to open the track.</small>';
      button.dataset.previewLoaded="true";
      button.textContent="Preview unavailable";
      return;
    }
    const preview=safeHref(item.previewUrl);
    const store=safeHref(item.trackViewUrl);
    const storeLink=store?'<a class="mini apple-store-link" target="_blank" rel="noopener noreferrer" href="'+safe(store)+'">Apple Music ↗</a>':"";
    if(preview){
      slot.innerHTML='<div class="preview-ready"><span class="preview-label">30-SECOND PREVIEW</span><audio class="itunes-preview" controls preload="none" src="'+safe(preview)+'"></audio>'+storeLink+'</div>';
      button.textContent="Preview ready";
    }else{
      slot.innerHTML='<small class="preview-note">Apple Music has this track, but no preview clip is available.</small>'+storeLink;
      button.textContent="No preview clip";
    }
    button.dataset.previewLoaded="true";
  }catch(error){
    slot.innerHTML='<small class="preview-note">'+safe(error.message||"Preview lookup failed.")+'</small>';
    button.textContent="Try preview again";
  }finally{
    button.disabled=false;
  }
}

async function loadPodcastEpisodes(collectionId,button){
  if(!/^\\d{1,15}$/.test(String(collectionId||"")))return;
  const panel=$("podcastEpisodes");
  panel.hidden=false;
  panel.innerHTML='<div class="empty">Loading episodes from the publisher feed…</div>';
  document.querySelectorAll("[data-load-podcast]").forEach(b=>{b.disabled=true;});
  try{
    const response=await fetch("https://nzduinxmsmmdbonefifi.supabase.co/functions/v1/entertainment-podcast-feed?id="+encodeURIComponent(collectionId),{headers:{Accept:"application/xml"}});
    if(!response.ok){
      let message="This show’s public episode feed could not be loaded.";
      try{const data=await response.json();if(data.error)message=data.error;}catch(_){}
      throw new Error(message);
    }
    const xml=await response.text();
    const doc=new DOMParser().parseFromString(xml,"application/xml");
    if(doc.querySelector("parsererror"))throw new Error("The publisher’s feed could not be read.");
    const nodes=[...doc.querySelectorAll("item")].slice(0,20);
    if(!nodes.length)throw new Error("No playable episodes were listed in this publisher feed.");
    const get=(node,selector)=>node.querySelector(selector)?.textContent?.trim()||"";
    const episodes=nodes.map((node,index)=>{
      const enclosure=node.querySelector("enclosure");
      const media=enclosure?.getAttribute("url")||node.querySelector("media\\:content, content")?.getAttribute("url")||"";
      let audio="";
      try{const u=new URL(media);if(u.protocol==="https:")audio=u.href;}catch(_){}
      const rawDescription=get(node,"description")||get(node,"itunes\\:summary")||"";
      const description=rawDescription.replace(/<[^>]*>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;/g,"'").replace(/\\s+/g," ").trim().slice(0,260);
      return {title:get(node,"title")||"Untitled episode",date:get(node,"pubDate"),duration:get(node,"itunes\\:duration"),description,audio,index};
    }).filter(item=>item.audio);
    if(!episodes.length)throw new Error("Episodes were found, but this feed did not provide secure HTTPS audio links.");
    panel.innerHTML='<div class="podcast-episode-head"><div><p class="eyebrow">PUBLISHER FEED</p><h3>Latest episodes</h3><p class="muted">Audio streams directly from the podcast publisher.</p></div><button class="plain" id="closePodcastEpisodes" type="button">Close ×</button></div><div class="episode-list">'+episodes.map((episode,i)=>'<article class="episode-card"><div class="episode-copy"><strong>'+safe(episode.title)+'</strong><small>'+safe(episode.date?new Date(episode.date).toLocaleDateString():"Date not supplied")+(episode.duration?" · "+safe(episode.duration):"")+'</small>'+(episode.description?'<p>'+safe(episode.description)+'</p>':'')+'</div><audio controls preload="none" src="'+safe(episode.audio)+'" aria-label="Play '+safe(episode.title)+'"></audio></article>').join("")+'</div><p class="fine">Up to 20 recent episodes are shown. Availability and playback are controlled by the publisher.</p>';
    panel.querySelectorAll("audio").forEach(audio=>audio.addEventListener("play",()=>panel.querySelectorAll("audio").forEach(other=>{if(other!==audio)other.pause();})));
    $("closePodcastEpisodes").addEventListener("click",()=>{panel.hidden=true;panel.innerHTML="";});
    panel.scrollIntoView({behavior:"smooth",block:"nearest"});
  }catch(error){
    panel.innerHTML='<div class="empty">'+safe(error.message||"Podcast episodes could not be loaded.")+' <button class="plain" id="closePodcastEpisodes" type="button">Close ×</button></div>';
    $("closePodcastEpisodes").addEventListener("click",()=>{panel.hidden=true;panel.innerHTML="";});
  }finally{document.querySelectorAll("[data-load-podcast]").forEach(b=>{b.disabled=false;});}
}

async function searchPodcasts(term){
  if(!String(term||"").trim())return;
  state.atlasFocus="podcasts";
  state.podcastSearchQuery=String(term).trim();
  state.podcastResults=[];
  const readButton=$("atlasReadPodcasts");if(readButton)readButton.hidden=true;
  $("podcastGrid").innerHTML='<div class="empty">Searching podcast listings…</div>';
  $("podcastEpisodes").hidden=true;$("podcastEpisodes").innerHTML="";
  try{
    const query=new URLSearchParams({term:String(term).trim(),media:"podcast",entity:"podcast",limit:"12"});
    const response=await fetch("https://itunes.apple.com/search?"+query.toString(),{headers:{Accept:"application/json"}});
    if(!response.ok)throw new Error("Podcast directory did not respond.");
    const data=await response.json(),items=data.results||[];
    state.podcastResults=items.slice(0,12).map(show=>({title:show.collectionName||"Podcast",publisher:show.artistName||"Publisher",category:show.primaryGenreName||"",releaseDate:show.releaseDate||""}));
    if(!items.length){$("podcastGrid").innerHTML='<div class="empty">No shows found. Try another topic or host.</div>';return;}
    if(readButton)readButton.hidden=false;
    $("podcastGrid").innerHTML=items.map(show=>{
      const key="podcast:"+show.collectionId,url=show.collectionViewUrl||(show.collectionId?"https://podcasts.apple.com/podcast/id"+show.collectionId:"")||show.artistViewUrl||show.feedUrl||"#",openLabel=show.collectionViewUrl||show.collectionId?"Open show directory ↗":show.artistViewUrl?"Visit publisher ↗":"Open show feed ↗",isSaved=saved(key);
      const savedItem=encodeURIComponent(JSON.stringify({key,title:show.collectionName||"Podcast",subtitle:show.artistName||"Publisher",type:"podcast",url}));
      const art=show.artworkUrl600||show.artworkUrl100?'<img class="pod-art" loading="lazy" src="'+safe(show.artworkUrl600||show.artworkUrl100)+'" alt="">':'<div class="pod-art">🎙</div>';
      const episodeButton=show.collectionId?'<button class="mini" type="button" data-load-podcast="'+safe(show.collectionId)+'">▶ Episodes</button>':'';
      return '<article class="pod-card">'+art+'<div class="pod-info"><h3>'+safe(show.collectionName||"Podcast")+'</h3><p class="muted">'+safe(show.artistName||"Publisher")+(show.primaryGenreName?" · "+safe(show.primaryGenreName):"")+'</p></div><div class="actions">'+episodeButton+'<a class="mini" target="_blank" rel="noopener noreferrer" href="'+safe(url)+'">'+openLabel+'</a><button class="mini '+(isSaved?"saved":"")+'" type="button" data-save-pod="'+savedItem+'">'+(isSaved?"♥ Saved":"♡ Follow")+'</button></div></article>';
    }).join("");
  }catch(error){$("podcastGrid").innerHTML='<div class="empty">'+safe(error.message)+'</div>';}
}

/* Artist discovery uses the existing Last.fm Edge Function. */
function initArtistPicks(){
  const category=$("artistCategory")?.value||"headliners";
  const all=ARTIST_COLLECTIONS[category]||ARTIST_COLLECTIONS.headliners;
  const pages=Math.max(1,Math.ceil(all.length/15));
  state.artistPickPage=Math.min(state.artistPickPage,pages-1);
  const names=all.slice(state.artistPickPage*15,state.artistPickPage*15+15);
  $("artistQuickPicks").innerHTML=names.map(name=>'<button class="artist-chip" type="button" data-artist-quick="'+safe(name)+'">'+safe(name)+'</button>').join("");
  const count=$("artistPickCount");
  if(count)count.textContent=names.length+" shown · page "+(state.artistPickPage+1)+" of "+pages;
  const prev=$("artistPickPrev"),next=$("artistPickNext");
  if(prev){prev.disabled=state.artistPickPage===0;prev.hidden=pages===1;}
  if(next){next.disabled=state.artistPickPage>=pages-1;next.hidden=pages===1;}
}
async function searchArtists(query){
  const term=String(query||"").trim();
  if(!term)return;
  state.atlasFocus="artist_search";
  state.artistSearchQuery=term;
  state.artistMatches=[];
  const readButton=$("atlasReadArtists");if(readButton)readButton.hidden=true;
  $("artistProfile").hidden=true;
  $("artistResults").innerHTML='<div class="empty">Checking artist identities…</div>';
  try{
    const [lastResult,mbResult]=await Promise.allSettled([
      lastfm("artist.search",{artist:term}),
      fetch(MB_API+"?"+new URLSearchParams({action:"search",artist:term}),{headers:{Accept:"application/json"}}).then(async response=>{
        const data=await response.json();
        if(!response.ok||data.error)throw new Error(data.error||"MusicBrainz identity search unavailable.");
        return data.artists||[];
      })
    ]);
    const lastData=lastResult.status==="fulfilled"?lastResult.value:null;
    const lastMatches=asArray(lastData?.results?.artistmatches?.artist);
    const mbArtists=mbResult.status==="fulfilled"?asArray(mbResult.value):[];
    const normalized=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
    const identityNameCounts=new Map(),lastfmNameCounts=new Map();
    mbArtists.forEach(item=>{const key=normalized(item.name);identityNameCounts.set(key,(identityNameCounts.get(key)||0)+1);});
    lastMatches.forEach(item=>{const key=normalized(item.name);lastfmNameCounts.set(key,(lastfmNameCounts.get(key)||0)+1);});
    const identities=mbArtists.slice(0,10).map(item=>{
      const key=normalized(item.name);
      const exactMbidMatch=lastMatches.find(match=>item.id&&match.mbid&&String(match.mbid)===String(item.id));
      const uniqueNameMatch=identityNameCounts.get(key)===1&&lastfmNameCounts.get(key)===1
        ?lastMatches.find(match=>normalized(match.name)===key)
        :null;
      return {
        name:item.name||term,
        mbid:item.id||"",
        disambiguation:item.disambiguation||"",
        type:item.type||"",
        area:item.area?.name||item["begin-area"]?.name||"",
        begin:item["life-span"]?.begin||"",
        end:item["life-span"]?.end||"",
        lastfm:exactMbidMatch||uniqueNameMatch
      };
    });
    const sameNameCount=identities.filter(item=>normalized(item.name)===normalized(term)).length;
    state.artistMatches=identities.map(item=>({name:item.name,mbid:item.mbid,disambiguation:item.disambiguation,type:item.type,area:item.area,period:item.begin?(item.end?item.begin+"–"+item.end:"since "+item.begin):"",listeners:item.lastfm?.listeners||null}));
    if(identities.length){
      if(readButton)readButton.hidden=false;
      const note=sameNameCount>1
        ?'<div class="artist-match-note"><strong>More than one artist uses this name.</strong> Choose the correct identity before opening the profile.</div>'
        :'<div class="artist-match-note">Artist identities are matched using MusicBrainz, with Last.fm listening statistics where available.</div>';
      $("artistResults").innerHTML=note+identities.map(item=>{
        const artUrl=imageUrl(item.lastfm||{}),art=artUrl?'<img src="'+safe(artUrl)+'" alt="" loading="lazy">':'<span class="artist-placeholder">♫</span>';
        const details=[item.disambiguation,item.type,item.area,item.begin?(item.end?item.begin+"–"+item.end:"since "+item.begin):""].filter(Boolean);
        const listeners=item.lastfm?.listeners?number(item.lastfm.listeners)+" Last.fm listeners":"MusicBrainz artist identity";
        return '<button type="button" class="artist-result" data-artist-name="'+safe(item.name)+'" data-artist-mbid="'+safe(item.mbid)+'" data-artist-disambiguation="'+safe(item.disambiguation)+'" data-artist-type="'+safe(item.type)+'" data-artist-area="'+safe(item.area)+'" data-artist-begin="'+safe(item.begin)+'">'+art+'<span><strong>'+safe(item.name)+'</strong><small>'+safe(details.join(" · ")||listeners)+'</small><small>'+safe(listeners)+'</small></span></button>';
      }).join("");
      return;
    }
    if(!lastMatches.length){$("artistResults").innerHTML='<div class="empty">No artist match found. Try another spelling or search a related group.</div>';return;}
    state.artistMatches=lastMatches.slice(0,8).map(item=>({name:item.name||term,mbid:item.mbid||"",listeners:item.listeners||null,disambiguation:"",type:"",area:"",period:""}));
    if(readButton)readButton.hidden=false;
    $("artistResults").innerHTML=lastMatches.slice(0,8).map(item=>{
      const image=imageUrl(item),name=item.name||term,mbid=item.mbid||"";
      const art=image?'<img src="'+safe(image)+'" alt="" loading="lazy">':'<span class="artist-placeholder">♫</span>';
      return '<button type="button" class="artist-result" data-artist-name="'+safe(name)+'" data-artist-mbid="'+safe(mbid)+'">'+art+'<span><strong>'+safe(name)+'</strong><small>'+number(item.listeners)+' Last.fm listeners · identity details unavailable</small></span></button>';
    }).join("");
  }catch(error){$("artistResults").innerHTML='<div class="empty">'+safe(error.message)+' Try the artist search again in a moment.</div>';}
}
function renderArtistProfileButtons(){
  document.querySelectorAll("[data-save-artist-album]").forEach(button=>{
    const index=Number(button.dataset.saveArtistAlbum),album=state.currentArtist?.albums?.[index];
    if(!album)return;
    const key="album:"+String(state.currentArtist.name).toLowerCase()+"|"+String(album.name).toLowerCase();
    const isSaved=saved(key);
    button.textContent=isSaved?"♥ Saved":"♡ Save";
    button.classList.toggle("saved",isSaved);
  });
}
async function loadDiscography(name,mbid,generation){
  $("albumCount").textContent="Checking…";
  if(state.currentArtist&&state.currentArtist.name===name)state.currentArtist.albumCountText="Checking…";
  try{
    const query=new URLSearchParams({action:"discography",artist:name});
    if(mbid)query.set("mbid",mbid);
    const response=await fetch(MB_API+"?"+query.toString(),{headers:{Accept:"application/json"}});
    const data=await response.json();
    if(generation!==state.artistGeneration)return;
    if(!response.ok||data.error)throw new Error(data.error||"Discography lookup unavailable.");
    $("albumCount").textContent=number(data.count);
    $("albumCount").title=data.note||"MusicBrainz album and EP release-group count";
    if(state.currentArtist&&state.currentArtist.name===name){state.currentArtist.albumCountText=$("albumCount").textContent;state.currentArtist.albumCountNote=$("albumCount").title;}
  }catch(_){
    if(generation===state.artistGeneration){$("albumCount").textContent="Not indexed";if(state.currentArtist&&state.currentArtist.name===name){state.currentArtist.albumCountText="Not indexed";state.currentArtist.albumCountNote="MusicBrainz did not return a release-group count.";}}
  }
}
async function loadArtist(name,mbid="",identity={}){
  state.atlasFocus="artist_profile";
  const generation=++state.artistGeneration;
  state.currentArtist={name,mbid,identity,albums:[],tracks:[],bio:"",listeners:null,plays:null,albumCountText:"Checking…",albumCountNote:"MusicBrainz album and EP release-group count",relatedArtists:[]};
  $("artistProfile").hidden=false;
  $("artistResults").innerHTML="";
  $("artistName").textContent=name;
  $("artistStats").textContent="Loading artist profile…";
  $("artistBio").textContent="Gathering biography and catalog details…";
  $("artistAvatar").textContent="♫";
  $("artistAvatar").innerHTML="♫";
  $("artistListeners").textContent="—";$("artistPlays").textContent="—";
  $("artistAlbums").innerHTML='<div class="empty">Loading popular albums…</div>';
  $("artistTracks").innerHTML='<div class="empty">Loading top tracks…</div>';
  $("similarArtists").innerHTML="";
  loadDiscography(name,mbid,generation);
  try{
    const artistParams={artist:name,...(mbid?{mbid}:{})};
    const [infoData,albumData,trackData,similarData]=await Promise.all([
      lastfm("artist.getInfo",artistParams),
      lastfm("artist.getTopAlbums",artistParams),
      lastfm("artist.getTopTracks",artistParams),
      lastfm("artist.getSimilar",artistParams)
    ]);
    if(generation!==state.artistGeneration)return;
    const info=infoData.artist||{},stats=info.stats||{},bio=stripHTML(info.bio?.summary||info.bio?.content||"");
    const realName=info.name||name;
    state.currentArtist.name=realName;
    state.currentArtist.mbid=info.mbid||mbid;
    state.currentArtist.albums=asArray(albumData.topalbums?.album);
    state.currentArtist.tracks=asArray(trackData.toptracks?.track);
    state.currentArtist.bio=bio;
    state.currentArtist.listeners=info.listeners||stats.listeners||null;
    state.currentArtist.plays=info.playcount||stats.playcount||null;
    $("artistName").textContent=realName;
    const identityText=[identity.disambiguation,identity.type,identity.area,identity.begin?(identity.end?identity.begin+"–"+identity.end:"since "+identity.begin):""].filter(Boolean).join(" · ");
    $("artistStats").textContent=[identityText,info.listeners?number(info.listeners)+" Last.fm listeners":"",info.streamable?"Artist profile":"Artist catalog"].filter(Boolean).join(" · ");
    $("artistListeners").textContent=number(info.listeners||stats.listeners);
    $("artistPlays").textContent=number(info.playcount||stats.playcount);
    $("artistBio").textContent=[identity.disambiguation?"Selected identity: "+identity.disambiguation:"",identity.area?"Associated area: "+identity.area:"",bio].filter(Boolean).join(" · ")||"No biography was returned for this artist. Explore the albums and tracks below.";
    const artistImage=imageUrl(info);
    if(artistImage)$("artistAvatar").innerHTML='<img src="'+safe(artistImage)+'" alt="'+safe(realName)+'">';
    const albums=state.currentArtist.albums;
    $("artistAlbums").innerHTML=albums.length?albums.slice(0,8).map((album,index)=>{
      const art=imageUrl(album),albumUrl=album.url||openLinkSearch("spotify",album.name,realName);
      const k="album:"+realName.toLowerCase()+"|"+String(album.name||"").toLowerCase(),isSaved=saved(k);
      const cover=art?'<img src="'+safe(art)+'" alt="" loading="lazy">':'<div class="album-art">♫</div>';
      return '<article class="album-card">'+cover+'<strong>'+safe(album.name||"Untitled album")+'</strong><small>'+safe(album.playcount?number(album.playcount)+" Last.fm plays":"Popular release")+'</small><div class="actions"><a class="mini" target="_blank" rel="noopener" href="'+safe(albumUrl)+'">Open ↗</a><button class="mini '+(isSaved?"saved":"")+'" data-save-artist-album="'+index+'" type="button">'+(isSaved?"♥ Saved":"♡ Save")+'</button></div></article>';
    }).join(""):'<div class="empty">Last.fm did not return popular albums for this artist.</div>';
    const tracks=state.currentArtist.tracks;
    $("artistTracks").innerHTML=tracks.length?tracks.slice(0,6).map((track,index)=>{
      const trackObj={name:track.name||"Track",artist:track.artist?.name||realName},k=trackKey(trackObj),isSaved=saved(k);
      return '<article class="track-card"><div class="track-top"><span class="track-icon">♫</span><span class="rank">TRACK '+(index+1)+'</span></div><h3>'+safe(trackObj.name)+'</h3><p class="muted">'+safe(trackObj.artist)+'</p><div class="actions"><button class="mini preview-lookup" type="button" data-preview-artist-track="'+index+'">▶ Find preview</button><a class="mini" target="_blank" rel="noopener noreferrer" href="'+safe(openLinkSearch("spotify",trackObj.name,trackObj.artist))+'">Spotify ↗</a><a class="mini" target="_blank" rel="noopener noreferrer" href="'+safe(lyricsSearchLink(trackObj.name,trackObj.artist))+'">Lyrics ↗</a><button class="mini '+(isSaved?"saved":"")+'" data-save-artist-track="'+index+'">'+(isSaved?"♥ Saved":"♡ Save")+'</button></div><div class="preview-slot" id="artist-preview-'+index+'"></div></article>';
    }).join(""):'<div class="empty">No top tracks were returned for this artist.</div>';
    const similar=asArray(similarData.similarartists?.artist).slice(0,10);
    state.currentArtist.relatedArtists=similar.map(item=>item.name).filter(Boolean);
    $("similarArtists").innerHTML=similar.map(item=>'<button type="button" class="similar-chip" data-similar-artist="'+safe(item.name)+'">'+safe(item.name)+'</button>').join("")||'<span class="muted">No related artists listed.</span>';
    if(!bio) $("artistBio").textContent="No biography was returned for this artist. Their music catalog is below.";
    $("artistProfile").scrollIntoView({behavior:"smooth",block:"start"});
  }catch(error){
    if(generation!==state.artistGeneration)return;
    $("artistStats").textContent="Profile lookup failed";
    $("artistBio").textContent=error.message||"Last.fm could not return this artist.";
    $("artistAlbums").innerHTML='<div class="empty">Artist data is not available right now.</div>';
    $("artistTracks").innerHTML="";
  }
}

function atlasPageContext(){
  const context={section:state.atlasFocus||"trending"};
  if(state.atlasFocus==="artist_profile"&&state.currentArtist){
    const artist=state.currentArtist;
    return {...context,artist:{name:artist.name,identity:[artist.identity?.disambiguation,artist.identity?.type,artist.identity?.area,artist.identity?.begin?(artist.identity?.end?artist.identity.begin+"–"+artist.identity.end:"since "+artist.identity.begin):""].filter(Boolean).join(" · "),biography:artist.bio||$("artistBio")?.textContent||"",profileDetails:$("artistStats")?.textContent||"",albumsAndEPs:$("albumCount")?.textContent||artist.albumCountText||"Not indexed",albumCountSource:$("albumCount")?.title||artist.albumCountNote||"MusicBrainz release-group count",listeners:$("artistListeners")?.textContent||"—",plays:$("artistPlays")?.textContent||"—",popularAlbums:artist.albums.slice(0,8).map(item=>({title:item.name||"Untitled release",plays:item.playcount?number(item.playcount):"Not supplied"})),topTracks:artist.tracks.slice(0,8).map(item=>({title:item.name||"Untitled track",artist:item.artist?.name||artist.name,plays:item.playcount?number(item.playcount):"Not supplied"})),relatedArtists:artist.relatedArtists.slice(0,10)}};
  }
  if(state.atlasFocus==="artist_picks"){
    const category=$("artistCategory")?.value||"headliners";
    const collection=ARTIST_COLLECTIONS[category]||ARTIST_COLLECTIONS.headliners;
    const page=Math.max(0,state.artistPickPage||0);
    return {...context,artistCollection:{category:category.replace(/_/g," "),page:page+1,totalPages:Math.max(1,Math.ceil(collection.length/15)),artists:collection.slice(page*15,page*15+15)}};
  }
  if(state.atlasFocus==="artist_search")return {...context,query:state.artistSearchQuery,results:state.artistMatches.slice(0,10)};
  if(state.atlasFocus==="podcasts")return {...context,query:state.podcastSearchQuery,results:state.podcastResults.slice(0,12)};
  return {...context,chart:{category:state.trend==="all"?"Global":state.trend,page:state.trackPage,totalPages:state.trackPages,loadedTrackCount:state.tracks.length,tracks:state.tracks.slice(0,36).map((item,index)=>({rank:index+1,title:item.name,artist:item.artist}))}};
}
function askAtlasToRead(prompt){
  if(!state.aiEnabled)setAIEnabled(true);
  openAtlas(true);
  sendAtlasMessage(prompt);
}
function appendAtlasChat(role,text){
  const log=$("atlasChatLog");
  if(!log)return;
  const row=document.createElement("div");
  row.className="atlas-chat-message "+(role==="user"?"user":"assistant");
  const label=document.createElement("small");
  label.textContent=role==="user"?"YOU":"ATLAS";
  const body=document.createElement("p");
  body.textContent=String(text||"");
  row.append(label,body);
  log.appendChild(row);
  while(log.children.length>12)log.firstElementChild.remove();
  log.scrollTop=log.scrollHeight;
}
function getSelectedLanguageName(){
  try{
    const code=state.voiceLanguage||"en-US";
    const base=code.split("-")[0];
    const name=base==="ht"?"Haitian Creole":base==="yue"?"Cantonese":(new Intl.DisplayNames(["en"],{type:"language"}).of(base)||base);
    return name+" ("+code+")";
  }catch(_){return state.voiceLanguage||"English";}
}
function runAtlasAction(action,value=""){
  const v=String(value||"").trim();
  const trendAliases={"hip-hop":"hip-hop","hip hop":"hip-hop","rap":"hip-hop","old school":"old school hip hop","old-school":"old school hip hop","r&b":"r&b","rnb":"r&b","soul":"neo soul","neo-soul":"neo soul","reggae":"reggae","dancehall":"dancehall","afrobeats":"afrobeats","country":"country","soca":"soca","kompa":"kompa","zouk":"kompa","jazz":"jazz","pop":"pop","rock":"rock","electronic":"electronic","latin":"latin"};
  const radioAliases={"hip-hop":"hip-hop","hip hop":"hip-hop","rap":"hip-hop","old school":"old-school-hip-hop","old-school":"old-school-hip-hop","r&b":"rnb","rnb":"rnb","soul":"neo-soul","neo-soul":"neo-soul","reggae":"reggae","dancehall":"dancehall","afrobeats":"afrobeats","country":"country","soca":"soca","kompa":"kompa-zouk","zouk":"kompa-zouk","jazz":"smooth-jazz"};
  if(action==="next_station"){
    if(!radio("rolRadioPanel")?.classList.contains("open"))launchRadio();
    radio("rolRadioNext")?.click();
  }else if(action==="open_radio"){
    launchRadio(radioAliases[v.toLowerCase()]||"");
  }else if(action==="set_genre"){
    launchRadio(radioAliases[v.toLowerCase()]||"");
    const tag=trendAliases[v.toLowerCase()];
    if(tag){loadTrending(tag);$("discover").scrollIntoView({behavior:"smooth"});}
  }else if(action==="set_trend"){
    const tag=trendAliases[v.toLowerCase()]||v.toLowerCase();
    const allowed=["hip-hop","old school hip hop","r&b","neo soul","reggae","dancehall","afrobeats","country","soca","kompa","jazz","pop","rock","electronic","latin"];
    loadTrending(allowed.includes(tag)?tag:"all");
    $("discover").scrollIntoView({behavior:"smooth"});
  }else if(action==="show_trending"||action==="surprise"){
    const tag=action==="surprise"?"all":(trendAliases[v.toLowerCase()]||"all");
    loadTrending(tag);
    $("discover").scrollIntoView({behavior:"smooth"});
  }else if(action==="search_artist"){
    if(v){$("artistQuery").value=v;searchArtists(v);$("artist-vault").scrollIntoView({behavior:"smooth"});}
    else{$("artist-vault").scrollIntoView({behavior:"smooth"});$("artistQuery").focus();}
  }else if(action==="search_podcast"){
    $("podcasts").scrollIntoView({behavior:"smooth"});
    if(v){$("podcastQuery").value=v;searchPodcasts(v);}else $("podcastQuery").focus();
  }else if(action==="open_saved"){
    $("my-list").scrollIntoView({behavior:"smooth"});
  }else if(action==="open_lyricists"){
    const category=$("artistCategory");
    if(category){category.value=["women","rnb_songwriters","reggae_dancehall","producers"].includes(v)?v:"rap_lyricists";state.artistPickPage=0;initArtistPicks();}
    $("artist-vault").scrollIntoView({behavior:"smooth"});
  }else if(action==="save_station"){
    if(!radio("rolRadioPanel")?.classList.contains("open"))launchRadio();
    const saveButton=radio("rolRadioSaveStation");
    if(saveButton&&!saveButton.disabled){saveButton.click();return true;}
    return false;
  }
  return true;
}
async function sendAtlasMessage(raw){
  const message=String(raw||"").trim();
  if(!message||state.atlasBusy||!state.aiEnabled)return;
  state.atlasHistory.push({role:"user",content:message});
  state.atlasHistory=state.atlasHistory.slice(-8);
  appendAtlasChat("user",message);
  $("atlasChatInput").value="";
  state.atlasBusy=true;
  $("atlasSend").disabled=true;
  setVoiceStatus("Atlas is thinking…");
  try{
    const localReply=localRadioReply(message);
    if(localReply!==null){
      state.atlasHistory.push({role:"assistant",content:localReply});
      state.atlasHistory=state.atlasHistory.slice(-8);
      appendAtlasChat("assistant",localReply);
      setAtlasMessage(localReply,true);
      setVoiceStatus("Radio guide · local controls");
      return;
    }
    const response=await fetch(ATLAS_API,{
      method:"POST",
      headers:{"Content-Type":"application/json","Accept":"application/json"},
      body:JSON.stringify({messages:state.atlasHistory,language:getSelectedLanguageName(),pageContext:atlasPageContext()}),
      ...(typeof AbortSignal!=="undefined"&&typeof AbortSignal.timeout==="function"?{signal:AbortSignal.timeout(25000)}:{})
    });
    const body=await response.json().catch(()=>({}));
    if(response.status===503&&body.code==="OPENAI_API_KEY_MISSING"){
      throw new Error("Atlas's online AI chat isn't configured right now. Radio commands still work: try opening a genre, next station, pause, resume or save station.");
    }
    if(!response.ok){
      if(response.status===429||Number(body.upstream_status)===429)throw new Error("Atlas's online AI chat has reached a service limit. Radio commands still work: try “open reggae radio”, “next station”, “pause radio” or “save station”.");
      throw new Error("Atlas's online AI chat is temporarily unavailable. Radio commands still work: try “open radio” or “next station”.");
    }
    let reply=String(body.reply||"I’m here. Tell me what you would like to listen to.");
    const action=String(body.action||"none");
    const value=String(body.value||"");
    const executed=runAtlasAction(action,value);
    if(action==="save_station"&&!executed)reply="Choose or play a radio station first, and then I'll add it to your Saved Stations shelf.";
    state.atlasHistory.push({role:"assistant",content:reply});
    state.atlasHistory=state.atlasHistory.slice(-8);
    appendAtlasChat("assistant",reply);
    setAtlasMessage(reply,true);
    setVoiceStatus(action==="none"?"Ready when you are":"Done · "+action.replace(/_/g," "));
  }catch(error){
    const friendly=error.name==="TimeoutError"||error.name==="AbortError"||error instanceof TypeError
      ?"Atlas's online AI chat isn't responding. Radio commands still work: try “open radio” or “next station”."
      :error.message||"Atlas's online AI chat is temporarily unavailable. Radio commands still work.";
    state.atlasHistory.push({role:"assistant",content:friendly});
    state.atlasHistory=state.atlasHistory.slice(-8);
    appendAtlasChat("assistant",friendly);
    setAtlasMessage(friendly,true);
    setVoiceStatus("Online AI limited · radio guide available");
  }finally{
    state.atlasBusy=false;
    $("atlasSend").disabled=false;
    $("atlasChatInput").focus({preventScroll:true});
  }
}
function beginVoiceInput(){
  if(!state.aiEnabled){setVoiceStatus("Turn Atlas on to use voice commands.");return;}
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){setVoiceStatus("Voice input is not supported here. Use the buttons.");say("Voice commands aren't available in this browser. You can still use my quick choices.");return;}
  try{
    if(state.recognition){try{state.recognition.stop();}catch(_){}state.recognition=null;}
    const recognition=new Recognition();state.recognition=recognition;
    recognition.lang=state.voiceLanguage||"en-US";recognition.interimResults=false;recognition.maxAlternatives=1;
    setVoiceStatus("Listening…");
    recognition.onresult=event=>{
      const words=String(event.results?.[0]?.[0]?.transcript||"").trim();
      if(words){setVoiceStatus("Heard: "+words);sendAtlasMessage(words);}
      else setVoiceStatus("I didn't catch that. Try again.");
    };
    recognition.onerror=event=>setVoiceStatus(event.error==="not-allowed"?"Microphone permission was not granted.":"Voice input stopped.");
    recognition.onend=()=>{state.recognition=null;if($("voiceStatus")?.textContent==="Listening…")setVoiceStatus("Ready when you are");};
    recognition.start();
  }catch(_){setVoiceStatus("Microphone could not start. Try a button instead.");}
}
function renderArtistPicks(){initArtistPicks();}
function closeProjectMenu(){
  const menu=$("projectsMenu");if(menu)menu.open=false;
}
function bind(){
  $("atlasToggle").addEventListener("click",toggleAtlas);
  $("atlasDock").addEventListener("click",toggleAtlas);
  $("closeAtlas").addEventListener("click",closeAtlas);
  $("atlasPower").addEventListener("click",()=>setAIEnabled(!state.aiEnabled));
  $("atlasSpeak").addEventListener("click",()=>say(state.lastSpeech||voiceSample(state.voiceLanguage)));
  $("atlasTalk").addEventListener("click",beginVoiceInput);
  $("atlasChatForm").addEventListener("submit",event=>{event.preventDefault();sendAtlasMessage($("atlasChatInput").value);});
  $("atlasReadArtist")?.addEventListener("click",()=>askAtlasToRead("Read this artist spotlight to me. Explain the identity, biography, the displayed album/EP count, listeners, plays, popular releases, top tracks and related artists. Clearly distinguish the data providers."));
  $("atlasReadPicks")?.addEventListener("click",()=>{state.atlasFocus="artist_picks";askAtlasToRead("Read this artist collection to me. Introduce the collection's role, then read the artist names shown on this page. Do not invent biographies or statistics that are not in the displayed results.");});
  $("atlasReadArtists")?.addEventListener("click",()=>askAtlasToRead("Read these artist search matches to me. Explain the identity details and only report listener statistics when they are reliably matched to the selected artist. Help distinguish artists with the same name."));
  $("atlasReadDiscovery")?.addEventListener("click",()=>askAtlasToRead("Read the current discovery chart to me. Tell me which chart this is, what tracks and artists are listed, and the page/rank details available."));
  $("atlasReadPodcasts")?.addEventListener("click",()=>askAtlasToRead("Read these podcast search results to me. Tell me the show names, publishers and categories that are actually listed."));
  $("atlasLanguage").addEventListener("change",()=>{
    state.voiceLanguage=canonicalVoiceLanguage($("atlasLanguage").value);
    readVoices();
    try{window.speechSynthesis?.cancel();}catch(_){}
    if(state.recognition){try{state.recognition.stop();}catch(_){} state.recognition=null;}
    state.lastSpeech=voiceSample(state.voiceLanguage);
    setVoiceStatus("Language selected. Tap Speak to test Atlas’s voice.");
    try{localStorage.setItem("rolyfeJustListening.atlasLanguage.v1",state.voiceLanguage);}catch(_){} 
  });
  $("atlasVolume").addEventListener("input",()=>{
    state.voiceVolume=Number($("atlasVolume").value);
    $("atlasVolumeValue").textContent=state.voiceVolume+"%";
    try{localStorage.setItem("rolyfeJustListening.atlasVolume.v1",String(state.voiceVolume));}catch(_){}
  });
  $("artistCategory").addEventListener("change",()=>{state.artistPickPage=0;initArtistPicks();});
  $("artistPickPrev").addEventListener("click",()=>{state.artistPickPage=Math.max(0,state.artistPickPage-1);initArtistPicks();});
  $("artistPickNext").addEventListener("click",()=>{state.artistPickPage++;initArtistPicks();});
  $("startRadio").addEventListener("click",()=>{launchRadio();setAtlasMessage("Live radio is ready. Choose a station and press Play when you're ready.",true);});
  $("refreshTrending").addEventListener("click",()=>loadTrending(state.trend));
  $("loadMoreTracks").addEventListener("click",()=>loadTrending(state.trend,true));
  document.querySelectorAll("[data-trend]").forEach(button=>button.addEventListener("click",()=>loadTrending(button.dataset.trend)));
  document.querySelectorAll("[data-atlas-action]").forEach(button=>button.addEventListener("click",()=>act(button.dataset.atlasAction)));
  observeAtlasStationSaveButton();
  // Media events are captured because HTMLMediaElement play/pause events do not bubble.
  ["play","playing","pause","ended","emptied"].forEach(type=>document.addEventListener(type,updateQuickPlayback,true));
  updateQuickPlayback();
  $("trendingGrid").addEventListener("click",event=>{
    const preview=event.target.closest("[data-preview-track]");
    if(preview){
      const index=Number(preview.dataset.previewTrack),track=state.tracks[index];
      if(track)attachApplePreview($("trend-preview-"+index),preview,track.name,track.artist);
      return;
    }
    const button=event.target.closest("[data-save-track]");if(!button)return;
    const track=state.tracks[Number(button.dataset.saveTrack)];if(!track)return;
    addSaved({key:trackKey(track),title:track.name,subtitle:track.artist,type:"track",url:openLinkSearch("spotify",track.name,track.artist)});
  });
  $("podcastSearchForm").addEventListener("submit",event=>{event.preventDefault();searchPodcasts($("podcastQuery").value);});
  document.querySelectorAll("[data-podcast-query]").forEach(button=>button.addEventListener("click",()=>{$("podcastQuery").value=button.dataset.podcastQuery;searchPodcasts(button.dataset.podcastQuery);}));
  $("podcastGrid").addEventListener("click",event=>{
    const episodeButton=event.target.closest("[data-load-podcast]");if(episodeButton){loadPodcastEpisodes(episodeButton.dataset.loadPodcast,episodeButton);return;}
    const button=event.target.closest("[data-save-pod]");if(!button)return;
    try{addSaved(JSON.parse(decodeURIComponent(button.dataset.savePod)));}catch(_){}
  });
  $("savedList").addEventListener("click",event=>{
    const button=event.target.closest("[data-remove]");if(!button)return;
    state.saved=state.saved.filter(item=>item.key!==button.dataset.remove);persistSaved();renderSaved();renderTracks();
  });
  $("artistSearchForm").addEventListener("submit",event=>{event.preventDefault();searchArtists($("artistQuery").value);});
  $("artistQuickPicks").addEventListener("click",event=>{
    const button=event.target.closest("[data-artist-quick]");if(!button)return;
    $("artistQuery").value=button.dataset.artistQuick;searchArtists(button.dataset.artistQuick);
  });
  $("artistResults").addEventListener("click",event=>{
    const button=event.target.closest("[data-artist-name]");if(!button)return;
    const identity={
      disambiguation:button.dataset.artistDisambiguation||"",
      type:button.dataset.artistType||"",
      area:button.dataset.artistArea||"",
      begin:button.dataset.artistBegin||""
    };
    loadArtist(button.dataset.artistName,button.dataset.artistMbid||"",identity);
  });
  $("closeArtistProfile").addEventListener("click",()=>{$("artistProfile").hidden=true;});
  $("artistAlbums").addEventListener("click",event=>{
    const button=event.target.closest("[data-save-artist-album]");if(!button)return;
    const album=state.currentArtist?.albums?.[Number(button.dataset.saveArtistAlbum)];if(!album)return;
    const name=state.currentArtist.name,k="album:"+name.toLowerCase()+"|"+String(album.name||"").toLowerCase();
    addSaved({key:k,title:album.name||"Album",subtitle:name+" · Album",type:"album",url:album.url||openLinkSearch("spotify",album.name,name)});
  });
  $("artistTracks").addEventListener("click",event=>{
    const preview=event.target.closest("[data-preview-artist-track]");
    if(preview){
      const index=Number(preview.dataset.previewArtistTrack),track=state.currentArtist?.tracks?.[index];
      if(track){
        const obj={name:track.name||"Track",artist:track.artist?.name||state.currentArtist.name};
        attachApplePreview($("artist-preview-"+index),preview,obj.name,obj.artist);
      }
      return;
    }
    const button=event.target.closest("[data-save-artist-track]");if(!button)return;
    const track=state.currentArtist?.tracks?.[Number(button.dataset.saveArtistTrack)];if(!track)return;
    const obj={name:track.name||"Track",artist:track.artist?.name||state.currentArtist.name};
    addSaved({key:trackKey(obj),title:obj.name,subtitle:obj.artist,type:"track",url:openLinkSearch("spotify",obj.name,obj.artist)});
  });
  document.addEventListener("play",event=>{
    if(event.target?.classList?.contains("itunes-preview")){
      document.querySelectorAll("audio.itunes-preview").forEach(audio=>{if(audio!==event.target)audio.pause();});
    }
  },true);
  $("similarArtists").addEventListener("click",event=>{
    const button=event.target.closest("[data-similar-artist]");if(!button)return;
    $("artistQuery").value=button.dataset.similarArtist;searchArtists(button.dataset.similarArtist);
  });
  document.querySelectorAll("[data-pick]").forEach(button=>button.addEventListener("click",()=>{
    const genre=button.dataset.pick;
    $("moodMenu").open=false;
    if(genre==="podcasts"){$("podcasts").scrollIntoView({behavior:"smooth"});$("podcastQuery").focus();setAtlasMessage("Let's find a podcast for you.",true);}
    else if(genre==="surprise me"){loadTrending("all");$("discover").scrollIntoView({behavior:"smooth"});setAtlasMessage("Surprise. Here are popular tracks to explore.",true);}
    else{
      const trendTags={"old-school-hip-hop":"old school hip hop","neo-soul":"neo soul","smooth jazz":"smooth jazz","kompa-zouk":"kompa","r&b":"r&b"};
      loadTrending(trendTags[genre]||genre);
      $("discover").scrollIntoView({behavior:"smooth"});
      launchRadio(genre);
      setAtlasMessage("I've set the discovery shelf to "+button.textContent+". You can also choose a matching live radio station.",true);
    }
  }));
  $("dismissWelcome").addEventListener("click",()=>$("welcomeToast").hidden=true);
  $("backToTop").addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
  window.addEventListener("scroll",()=>{
    $("backToTop").classList.toggle("visible",window.scrollY>420);
  },{passive:true});
  document.addEventListener("click",event=>{
    const menu=$("projectsMenu");if(menu?.open&&!menu.contains(event.target))closeProjectMenu();
  });
  document.addEventListener("keydown",event=>{if(event.key==="Escape"){closeProjectMenu();closeAtlas();$("moodMenu").open=false;}});
}
function tuneRadioLabels(){
  const title=document.querySelector(".rol-radio-title");if(title)title.textContent="🎧 RO’Lyfe Music Stations";
  const subtitle=document.querySelector(".rol-radio-sub");if(subtitle)subtitle.textContent="Island stations, Hip-Hop, R&B and more · Save favorites & listen while you play";
}
function welcomeSequence(){
  window.setTimeout(()=>{
    if($("welcomeToast"))$("welcomeToast").hidden=false;
  },900);
  window.setTimeout(()=>{
    if($("welcomeToast"))$("welcomeToast").hidden=true;
  },6500);
  if(state.aiEnabled){
    setAtlasMessage("Welcome to RO’Lyfe JUST LISTENING. I'm Atlas, your listening guide. Tap the Atlas button whenever you'd like help finding a station, artist, track or podcast.");
  }else{
    setAtlasMessage("Atlas is off. Turn it on whenever you'd like a listening guide.");
  }
  window.setTimeout(tuneRadioLabels,1000);
}
function init(){
  try{
    const savedVolume=localStorage.getItem("rolyfeJustListening.atlasVolume.v1");
    if(savedVolume!==null&&savedVolume.trim()!==""){
      const stored=Number(savedVolume);
      if(Number.isFinite(stored)&&stored>=0&&stored<=100)state.voiceVolume=stored;
    }
    state.voiceLanguage=canonicalVoiceLanguage(localStorage.getItem("rolyfeJustListening.atlasLanguage.v1")||"en-US");
  }catch(_){}
  readVoices();
  bind();renderSaved();renderArtistPicks();
  $("atlasVolume").value=String(state.voiceVolume);
  $("atlasVolumeValue").textContent=state.voiceVolume+"%";
  setAIEnabled(state.aiEnabled);
  loadTrending("all");
  welcomeSequence();
}
init();
})();