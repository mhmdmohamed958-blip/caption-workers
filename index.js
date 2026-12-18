const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"content-type","Access-Control-Allow-Methods":"POST,OPTIONS"};
const NL=String.fromCharCode(10);
export default{async fetch(r,e){
  if(r.method==="OPTIONS")return new Response(null,{headers:cors});
  try{
    const j=await r.json();
    const lines=(j.lines||[]).map(x=>String(x||"").trim()).filter(Boolean).slice(0,8);
    if(!lines.length)return new Response(JSON.stringify({error:"no lines"}),{status:400,headers:cors});
    const sys="You translate Egyptian Arabic subtitle lines into short natural English subtitles. Output ONLY the translations, one per line, in the same order, no numbering, no notes, no quotes. Keep each line under 70 characters.";
    const out=await e.AI.run("@cf/meta/llama-3.1-8b-instruct",{messages:[{role:"system",content:sys},{role:"user",content:lines.join(NL)}],max_tokens:512,temperature:0.2});
    const txt=String(out.response||"").trim();
    return new Response(JSON.stringify({text:txt}),{headers:{...cors,"content-type":"application/json; charset=utf-8"}});
  }catch(err){
    return new Response(JSON.stringify({error:String((err&&err.message)||err)}),{status:500,headers:{...cors,"content-type":"application/json; charset=utf-8"}});
  }
}};
