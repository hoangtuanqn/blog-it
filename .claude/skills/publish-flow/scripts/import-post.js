// runs ON the VPS from ~/blog-it/backend: node import-post.js post.json (upsert one post + tags)
require('dotenv').config({path:'.env'});const mysql=require('mysql2/promise');
const {p,tags}=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));
(async()=>{const c=await mysql.createConnection({host:process.env.DB_HOST,port:+process.env.DB_PORT||3306,user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME,charset:'utf8mb4',allowPublicKeyRetrieval:true});
await c.execute(`INSERT INTO posts (id,slug,title,meta_description,lede,category,read_minutes,thumbnail,status,author,content_md,created_at,updated_at,related) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title),meta_description=VALUES(meta_description),lede=VALUES(lede),thumbnail=VALUES(thumbnail),content_md=VALUES(content_md),updated_at=VALUES(updated_at)`,
[p.id,p.slug,p.title,p.meta_description,p.lede,p.category,p.read_minutes,p.thumbnail,p.status,p.author,p.content_md,p.created_at,p.updated_at,p.related]);
const [[r]]=await c.query('SELECT id FROM posts WHERE slug=?',[p.slug]);
await c.execute('DELETE FROM post_tags WHERE post_id=?',[r.id]);
for(const t of tags){await c.execute('INSERT IGNORE INTO tags (name) VALUES (?)',[t]);await c.execute('INSERT IGNORE INTO post_tags (post_id,tag) VALUES (?,?)',[r.id,t]);}
const [all]=await c.query('SELECT slug,status FROM posts');console.log(all);await c.end()})().catch(e=>{console.error(e.message);process.exit(1)});
