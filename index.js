const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"content-type","Access-Control-Allow-Methods":"POST,OPTIONS"};
const NL=String.fromCharCode(10);
const MODELS=[
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
  "@cf/mistralai/mistral-small-3.1-24b-instruct"
];
export default{async fetch(r,e){
  if(r.method==="OPTIONS")return new Response(null,{headers:cors});
  try{
    const j=await r.json();
    const lines=(j.lines||[]).map(x=>String(x||"").trim()).filter(Boolean).slice(0,8);
    if(!lines.length)return new Response(JSON.stringify({error:"no lines"}),{status:400,headers:cors});
    const sys="You translate Egyptian Arabic subtitle lines into short natural English subtitles. Output ONLY the translations, one per line, in the same order, no numbering, no notes, no quotes. Keep each line under 70 characters.";
    const list=j.model?[j.model]:MODELS;
    let lastErr="";
    for(const m of list){
      try{
        const out=await e.AI.run(m,{messages:[{role:"system",content:sys},{role:"user",content:lines.join(NL)}],max_tokens:512,temperature:0.2});
        const txt=String(out.response||"").trim();
        if(txt)return new Response(JSON.stringify({text:txt,model:m}),{headers:{...cors,"content-type":"application/json; charset=utf-8"}});
        lastErr="empty response from "+m;
      }catch(err){ lastErr=String((err&&err.message)||err); }
    }
    return new Response(JSON.stringify({error:lastErr}),{status:502,headers:{...cors,"content-type":"application/json; charset=utf-8"}});
  }catch(err){
    return new Response(JSON.stringify({error:String((err&&err.message)||err)}),{status:500,headers:{...cors,"content-type":"application/json; charset=utf-8"}});
  }
}};
