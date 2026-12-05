const http = require("node:http");
const user={id:"11111111-0000-0000-0000-000000000001",aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
http.createServer((req,res)=>{
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Access-Control-Allow-Headers","*");
  res.setHeader("Access-Control-Allow-Methods","GET,POST,OPTIONS");
  res.setHeader("Content-Type","application/json");
  if(req.method==="OPTIONS"){res.writeHead(204).end();return;}
  if(req.method==="POST"&&req.url==="/auth/v1/token?grant_type=password") {
    res.end(JSON.stringify({access_token:"fixture-member",refresh_token:"fixture-refresh",token_type:"bearer",expires_in:3600,user}));
    return;
  }
  if(req.url!=="/auth/v1/user"){res.writeHead(404).end("{}");return;}
  const token=req.headers.authorization;
  if(token==="Bearer fixture-member"||token==="Bearer fixture-anonymous"){res.end(JSON.stringify({...user,is_anonymous:token.endsWith("anonymous")}));return;}
  res.writeHead(401).end(JSON.stringify({message:"Invalid token"}));
}).listen(3976,"127.0.0.1");
