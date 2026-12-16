// usage (from repo root): node .claude/skills/publish-flow/scripts/export-post.js <slug> <out.json>
const path=require('path').resolve('backend')+'/';
require(path+'node_modules/dotenv').config({path:path+'.env'});
const mysql=require(path+'node_modules/mysql2/promise');
(async()=>{const c=await mysql.createConnection({host:process.env.DB_HOST,port:+process.env.DB_PORT||3306,user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME,charset:'utf8mb4',allowPublicKeyRetrieval:true,dateStrings:true});
const [[p]]=await c.query("SELECT * FROM posts WHERE slug=?",[process.argv[2]]);const [t]=await c.query("SELECT tag FROM post_tags WHERE post_id=?",[p.id]);
p.related=typeof p.related==='string'?p.related:JSON.stringify(p.related);
require('fs').writeFileSync(process.argv[3],JSON.stringify({p,tags:t.map(x=>x.tag)}));await c.end()})();
