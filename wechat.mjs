// Local editorial tool. Only public WeChat posts are read. No account credentials.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const account = '智荟潇湘教育';
export function verifyLink(raw) {
  const url = new URL(raw);
  if (url.origin!=='https://mp.weixin.qq.com' || !/^\/s(?:\/[\w-]+)?$/.test(url.pathname)
      || url.username || url.password || (url.pathname==='/s' && !url.searchParams.has('mid'))) {
    throw new Error('需要微信文章的 https://mp.weixin.qq.com/s 链接');
  }
  if(url.pathname.startsWith('/s/'))url.search='';
  else {
    for(const key of [...url.searchParams.keys()]) {
      if(!['__biz','mid','idx','sn'].includes(key))url.searchParams.delete(key);
    }
  }
  url.hash='';
  return url.href;
}
function unescapeText(str='') {
  return str.replace(/&#(x[\da-f]+|\d+);/ig,(_,num)=>String.fromCodePoint(num[0]==='x'?parseInt(num.slice(1),16):Number(num)))
    .replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&nbsp;/g,' ')
    .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
}
export function extract(html,raw) {
  const url=verifyLink(raw);
  const meta=new Map();
  for(const [tag] of html.matchAll(/<meta\b[^>]*>/ig)){
    const attrs={};
    for(const [,name,,value] of tag.matchAll(/(name|property|content)\s*=\s*(["'])(.*?)\2/gis))attrs[name.toLowerCase()]=value;
    meta.set(attrs.property||attrs.name,unescapeText(attrs.content));
  }
  const author=unescapeText(html.match(/<(?:a|span)\b[^>]*\bid=["']js_name["'][^>]*>\s*([^<]*)</i)?.[1])
    || unescapeText(html.match(/\bvar\s+nickname\s*=\s*["']([^"']+)["']/)?.[1]);
  if(author!==account) throw new Error('公众号不匹配，或微信要求验证。未导入。');
  const title=meta.get('og:title')||unescapeText(html.match(/<h1\b[^>]*\bid=["']activity-name["'][^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]*>/g,''));
  const epoch=html.match(/\b(?:var\s+ct|create_time|publish_time)["']?\s*[:=]\s*["']?(\d{10})\b/)?.[1];
  const date=epoch ? new Date(Number(epoch)*1000+8*3600000).toISOString().slice(0,10) :
    html.match(/\b(?:publish_time|publishTime|createTime)\s*=\s*["'](\d{4}-\d{2}-\d{2})/)?.[1];
  if(!title||!date||!Number.isFinite(Date.parse(date)))throw new Error('标题或日期缺失，未导入');
  let label='志愿填报',image='study';
  if(/招聘|就业|求职|国企|央企/.test(title)){label='就业观察';image='power'}
  else if(/大学|院校|专业|学院/.test(title)){label='院校解读';image='campus'}
  return {title,date,label,image,url,summary:meta.get('og:description')||''};
}
export function merge(existing,incoming) {
  const byURL=new Map(existing.map(item=>{
    const url=new URL(item.url).hostname==='mp.weixin.qq.com' ? verifyLink(item.url) : item.url;
    return [url,{...item,url}];
  }));
  for(const item of incoming){
    const url=verifyLink(item.url);
    const previous=byURL.get(url);
    const updated={...item,url};
    if(previous?.homeTitle && previous.title===item.title) updated.homeTitle ??= previous.homeTitle;
    byURL.set(url,updated);
  }
  return [...byURL.values()].sort((a,b)=>b.date.localeCompare(a.date));
}
async function main(args) {
  if(!args.length) throw new Error('用法：node wechat.mjs "微信文章链接" [其他链接...]');
  const newsFile = new URL('articles.json',import.meta.url);
  const current = JSON.parse(readFileSync(newsFile,'utf8'));
  const additions=[];
  for(const url of new Set(args.map(verifyLink))){
    const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw new Error('微信未返回文章，状态码 '+response.status);
    additions.push(extract(await response.text(),url));
  }
  const updated=merge(current,additions);
  writeFileSync(newsFile,JSON.stringify(updated,null,2)+'\n');
  await import('./build.mjs');
  console.log('已更新，高考资讯共 '+updated.length+' 篇文章。发布前请核对分类和摘要。');
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1;});
}
