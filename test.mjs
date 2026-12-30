import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {verifyLink,extract,merge} from './wechat.mjs';

const url='https://mp.weixin.qq.com/s/Example_1';
const fixture=`<meta property="og:title" content="专业 &amp; 选科">
  <meta content="这是测试摘要" property="og:description">
  <a id="js_name"> 智荟潇湘教育 </a>
  <script>var ct = "1704124800";</script>`;
test('解析微信元数据并转换为北京时间，移除分享参数',()=>{
  assert.deepEqual(extract(fixture,url+'?scene=25#rd'),{
    title:'专业 & 选科',label:'院校解读',date:'2024-01-02',url,image:'campus',summary:'这是测试摘要'
  });
  assert.equal(verifyLink('https://mp.weixin.qq.com/s?__biz=Z&mid=23&idx=1&sn=abc&share=demo#rd'),
   'https://mp.weixin.qq.com/s?__biz=Z&mid=23&idx=1&sn=abc');
});
test('拒绝非微信地址、错别字账号、验证页和无日期文章',()=>{
  for(const src of ['http://mp.weixin.qq.com/s/a','https://example.com/s/a','https://mp.weixin.qq.com/']){
    assert.throws(()=>verifyLink(src));
  }
  assert.throws(()=>extract(fixture.replace('荟','汇'),url),/公众号不匹配/);
  assert.throws(()=>extract('<p>请验证</p>',url),/公众号不匹配/);
  assert.throws(()=>extract(fixture.split('<script>')[0],url),/日期缺失/);
});
test('追加微信文章时保留原有新闻，按原文链接去重并按日期倒排',()=>{
  const existing={url:'https://baijiahao.baidu.com/s?id=123',date:'2024-01-15'};
  const old=extract(fixture,url);
  const fresh={...old,date:'2024-02-01',url:url+'new'};
  const updated={...old,summary:'更新摘要'};
  const result=merge([existing,old],[{...updated,url:url+'?scene=1'},fresh]);
  assert.deepEqual(result,[fresh,existing,updated]);
  assert.deepEqual(merge(result,[fresh]),result);
  const withShortTitle={...old,homeTitle:'首页短标题'};
  assert.equal(merge([withShortTitle],[updated])[0].homeTitle,withShortTitle.homeTitle);
  assert.equal(merge([withShortTitle],[{...updated,title:'原题已变化'}])[0].homeTitle,undefined);
  assert.throws(()=>merge(result,[existing]));
});
const server=process.env.ZHXX_TARGET==='server';
const output=server?'dist-server':'dist';
const special=server||existsSync('server/updates.json')?JSON.parse(readFileSync('server/updates.json','utf8')):[];
const allUpdates=JSON.parse(readFileSync('updates.json','utf8')).concat(server?special:[]);
const revision=readFileSync(output+'/index.html','utf8').match(/href="styles\.css(\?v=[\w-]+)"/)[1];
const plans={
  zhiyuan:{title:'志愿填报服务',items:['文化生志愿填报VIP','艺术生志愿填报VIP','文化生志愿填报一对一','艺术生志愿填报一对一','志愿填报方案制定','志愿填报方案审核']},
  shengya:{title:'生涯规划服务',items:['生涯规划测评','新高考选科','升学过程管理','大学生考研保研','心理辅导','出国深造']},
  zizhu:{title:'自主选拔服务',items:['强基计划','综合评价','高校专项计划','港澳升学','中外合作办学']},
  jiuye:{title:'就业指导服务',items:['国家电网','国家烟草','机场铁路','选调生就业','企事业单位','军队文职']},
  qihang:{title:'启航计划-初高中陪跑',manuals:3},
  yangfan:{title:'扬帆计划-大学陪跑',manuals:3}
};
const planIds=Object.keys(plans);
for(const name of ['index','news','updates','services','teachers','about',...planIds])test(name+' 导航、联系信息和本地资源完整',()=>{
  const html=readFileSync(output+'/'+name+'.html','utf8');
  assert.doesNotMatch(html,/13637493290/);
  assert.equal(html.match(/<h1\b/g)?.length,1);
  assert.equal(html.split('src="assets/logo.png"').length-1,2);
  assert.match(html,/<meta name="theme-color" content="#2b3c74">/);
  assert.doesNotMatch(html,/ZHIHUI XIAOXIANG EDUCATION|#007751|#ffc550/);
  const navs=[...html.matchAll(/<nav\b[^>]*>([\s\S]*?)<\/nav>/g)];
  assert.equal(navs.length,2);
  assert.ok(html.includes('href="styles.css'+revision+'"'));
  assert.ok(html.includes('src="site.js'+revision+'"'));
  assert.doesNotMatch(html,/class="menu"|师资团队/);
  for(const [,url] of html.matchAll(/href="(\w+\.html[^"]*)"/g))assert.ok(url.endsWith(revision),url);
  for(const [,nav] of navs){
    assert.deepEqual([...nav.matchAll(/<a href="([^"]+)"[^>]*>(.+?)<\/a>/g)].map(m=>m.slice(1)),[
      ['index.html'+revision,'首页'],['news.html'+revision,'高考资讯'],['updates.html'+revision,'公司动态'],['services.html'+revision,'产品与服务'],['teachers.html'+revision,'师资力量'],['about.html'+revision,'关于我们']]);
  }
  assert.equal(html.match(/aria-current="page"/g)?.length,1);
  const active=planIds.includes(name)?'services':name;
  assert.ok(navs[0][1].includes('href="'+active+'.html'+revision+'" aria-current="page"'));
  if(name==='teachers') assert.match(html,/<h1>师资力量<\/h1>/);
  // 服务详情从产品与服务栏目进入。首页不恢复旧业务入口，资讯卡片只链接到已核对的原文。
  assert.doesNotMatch(html,/\/zhaopin\/|#admissions|#positions|class="wrap paths"/);
  for(const [link] of html.matchAll(/<(a|button)\b[^>]*>[\s\S]*?<\/\1>/g)){
    if(link.startsWith('<a class="story" ')){
      assert.match(link,/^<a class="story" href="https:\/\/(?:mp\.weixin\.qq\.com\/s[/?]|baijiahao\.baidu\.com\/s\?)/);
    }else{
      assert.doesNotMatch(link,/高考志愿|央国企(?:就业|招聘)/);
    }
  }
  if(name==='index'){
    for(const id of planIds)assert.ok(!html.includes('href="'+id+'.html'),id);
    const hero=html.match(/<section class="hero">([\s\S]*?)<\/section>/)[1];
    assert.deepEqual([...hero.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['news.html'+revision,'about.html'+revision]);
    assert.doesNotMatch(hero,/aria-roledescription="轮播图"|class="slide\b/);
  }
  const address='湖南省长沙市天心区友谊路尚都国际2a栋27楼智荟潇湘';
  assert.equal(html.split('办公地址</dt>').length-1,name==='about'?2:1);
  assert.equal(html.split('data-copy="'+address+'"').length-1,name==='about'?2:1);
  assert.ok(html.includes('办公地址　'+address));
  assert.doesNotMatch(html,/注册地址|鸿运凯旋国际|搜一搜|在微信中搜索公众号/);
  assert.equal(html.split('src="assets/wechat-qr.jpg"').length-1,name==='about'?3:2);
  assert.match(html,/<footer>[\s\S]*?<img [^>]*wechat-qr\.jpg[^>]*>[\s\S]*?<\/footer>/);
  assert.match(html,/<dialog [\s\S]*?<img [^>]*wechat-qr\.jpg[^>]*>[\s\S]*?<\/dialog>/);
  const contactBlocks = name==='about' ? 2 : 1;
  const email = '739597371@qq.com';
  assert.equal(html.split('href="mailto:'+email+'"').length-1,contactBlocks+1);
  assert.equal(html.split('data-copy="'+email+'"').length-1,contactBlocks);
  assert.equal(html.split('>'+email+'</a>').length-1,contactBlocks+1);
  assert.equal(html.match(/href="tel:18692259509"/g)?.length,contactBlocks+1+(name==='services'?1:0));
  assert.equal(html.match(/data-copy="18692259509"/g)?.length,contactBlocks);
  assert.match(html,/<footer>[\s\S]*?咨询电话　18692259509<\/a>/);
  for(const [,file] of html.matchAll(/(?:src|href)="([^":]+)"/g)){
    if(file.startsWith('#'))assert.ok(html.includes('id="'+file.slice(1)+'"'),file);
    else assert.ok(existsSync(output+'/'+file.split('?')[0]),file);
  }
  const company = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  assert.equal(company.email,email);
  assert.equal(company.telephone,'+8618692259509');
  assert.equal(company.address.addressRegion+company.address.addressLocality+company.address.streetAddress,address);
});
test('产品与服务保留两阶段规划概览，六张卡片链接到对应详情页',()=>{
  const html=readFileSync(output+'/services.html','utf8');
  assert.match(html,/<h1>产品与服务<\/h1>[\s\S]*高中升学规划[\s\S]*大学发展规划/);
  const cards=html.match(/<a\b[^>]*class="[^"]*\bplan-card\b[^"]*"[^>]*>[\s\S]*?<\/a>/g)??[];
  assert.equal(cards.length,planIds.length);
  for(const [i,id] of planIds.entries()){
    const card=cards[i];
    assert.ok(card.includes('id="'+id+'"') && card.includes('href="'+id+'.html'+revision+'"'),id);
    assert.ok(card.includes('<h2>'+plans[id].title+'</h2>'),id);
  }
});
for(const [id,{title,items=[],manuals}] of Object.entries(plans))test(title+' 详情、返回链接和咨询按钮完整',()=>{
  const html=readFileSync(output+'/'+id+'.html','utf8');
  const main=html.match(/<main>([\s\S]*?)<\/main>/)[1];
  assert.ok(main.includes('<h1>'+title+'</h1>'));
  const text=main.replace(/<[^>]*>|\s/g,'');
  for(const item of items)assert.ok(text.includes(item),item);
  if(manuals)assert.equal(main.match(/<figure class="manual /g)?.length,manuals);
  const back=main.match(/<a class="plan-back"[^>]*>[\s\S]*?<\/a>/g)??[];
  assert.equal(back.length,2);
  for(const link of back)assert.ok(link.includes('href="services.html'+revision+'"') && link.includes('返回产品与服务'));
  const buttons=main.match(/<button\b[^>]*data-contact[^>]*>[\s\S]*?<\/button>/g)??[];
  assert.equal(buttons.length,2);
  for(const button of buttons)assert.ok(button.includes('咨询'+title.split('-')[0]));
});
test('志愿填报的九步流程和八张现场照片可查看',()=>{
  const html=readFileSync(output+'/zhiyuan.html','utf8');
  const steps=html.match(/<ol\b[^>]*>([\s\S]*?)<\/ol>/)?.[1]??'';
  assert.deepEqual([...steps.matchAll(/<li><strong>(.*?)<\/strong>/g)].map(m=>m[1]),
    ['初次沟通','生涯测评','过程服务','路径推荐','模拟预案','知分填报','填报审核','录取跟踪','入学辅导']);
  const gallery=html.match(/<(\w+)\b[^>]*class="[^"]*\bguidance-photos\b[^"]*"[^>]*>([\s\S]*?)<\/\1>/)?.[2]??'';
  const figures=gallery.match(/<figure\b[\s\S]*?<\/figure>/g)??[];
  assert.equal(figures.length,8);
  const links=new Set();
  for(const figure of figures){
    const url=figure.match(/<a\b[^>]*href="(assets\/[^"]+)"[^>]*>\s*<img\b/)?.[1];
    assert.ok(url,'现场照片缺少大图链接');
    assert.ok(figure.includes('src="'+url+'"'));
    assert.match(figure,/<figcaption>[^<]+<\/figcaption>/);
    links.add(url);
  }
  assert.equal(links.size,8);
});
test('公司动态单独按日期倒序展示，首页只显示最近三条并链接到栏目页',()=>{
  const updates=allUpdates.slice().sort((a,b)=>b.date.localeCompare(a.date));
  const home=readFileSync(output+'/index.html','utf8');
  const page=readFileSync(output+'/updates.html','utf8');
  assert.match(page,/<h1>公司动态<\/h1>/);
  assert.ok(home.match(/<main>([\s\S]*?)<\/main>/)[1].includes('href="updates.html'+revision+'"'));
  for(const [html,items] of [[home,updates.slice(0,3)],[page,updates]]){
    const rows=[...html.matchAll(/<a class="update" href="([^"]+)">([\s\S]*?)<\/a>/g)];
    assert.equal(rows.length,items.length);
    items.forEach(({title,summary,date,page:target,slug},i)=>{
      assert.match(date,/^\d{4}-\d\d-\d\d$/);
      const [,href,body]=rows[i];
      if(slug)assert.equal(href,slug+'.html'+revision);
      else assert.ok(html.includes('href="'+href+'">'+target+'</a>'));
      assert.ok(body.includes('datetime="'+date+'">'+date+'</time>'));
      assert.ok(title && body.includes(title));
      assert.ok(summary && (html===home || body.includes(summary)));
    });
  }
});
test('通用构建不包含独立服务器专用图文',()=>{
  for(const {slug,title} of special){
    for(const page of ['index','updates'])assert.ok(!readFileSync('dist/'+page+'.html','utf8').includes(title));
    assert.ok(!existsSync('dist/'+slug+'.html'));
    assert.ok(!existsSync('dist/assets/updates/'+slug));
  }
});
for(const item of allUpdates.filter(u=>u.slug))test(item.slug+' 活动日期、正文、可放大照片及返回链接完整',()=>{
  const html=readFileSync(output+'/'+item.slug+'.html','utf8');
  assert.ok(html.includes('<title>'+item.title+'｜'));
  assert.ok(html.includes('href="updates.html'+revision+'" aria-current="page"'));
  const article=html.match(/<article class="wrap report">([\s\S]+?)<\/article>/)[1];
  const [year,month,day]=item.date.split('-').map(Number);
  assert.ok(article.includes('datetime="'+item.date+'"') && article.includes(year+'年'+month+'月'+day+'日'));
  assert.ok(article.includes('href="updates.html'+revision+'"'));
  const expected=[item.summary,...item.paragraphs];
  if(item.profile){
    const {title,intro,sections}=item.profile;
    assert.ok(article.includes('<h2 id="profile-title">'+title+'</h2>'));
    expected.push(intro,...sections.flatMap(s=>s.paragraphs??[]));
    assert.deepEqual([...article.matchAll(/<h3>(.*?)<\/h3>/g)].map(m=>m[1]),sections.map(s=>s.heading));
    assert.deepEqual([...article.matchAll(/<li>(.*?)<\/li>/g)].map(m=>m[1]),sections.flatMap(s=>s.items??[]));
  }
  assert.deepEqual([...article.matchAll(/<p>(.*?)<\/p>/g)].map(m=>m[1]),expected);
  const figures=[...article.matchAll(/<figure><a href="([^"]+)"[^>]*>\s*<img src="([^"]+)"/g)];
  assert.equal(figures.length,item.photos.length);
  const photos=new Set();
  for(const [i,[,href,src]] of figures.entries()){
    assert.equal(href,src);
    assert.equal(src,'assets/updates/'+item.slug+'/'+item.photos[i].name+'.jpg');
    assert.ok(article.includes('<figcaption>'+item.photos[i].caption+'</figcaption>'));
    const data=readFileSync(output+'/'+src);
    assert.equal(data.readUInt16BE(),0xffd8);
    photos.add(data.toString('base64'));
  }
  assert.equal(photos.size,item.photos.length);
});
test('服务文案不限定湖南，学校和导师头衔保留原名',()=>{
  const home=readFileSync(output+'/index.html','utf8');
  assert.ok(home.includes('<p>为学生和家长解读大学课程与培养方式</p>'));
  for(const file of ['index','news','updates','services','teachers','about']){
    const html=readFileSync(output+'/'+file+'.html','utf8');
    const description=html.match(/<meta name="description" content="([^"]+)"/)[1];
    assert.doesNotMatch(description,/湖南|省内/);
    for(const [section] of html.matchAll(/<section class="(?:hero|about-panel|wrap stages)"[\s\S]*?<\/section>|<div class="bio">[\s\S]*?<\/div>/g)){
      assert.doesNotMatch(section,/湖南(?!省大学生创业导师)|省内|本省/);
    }
  }
  const teachers=readFileSync(output+'/teachers.html','utf8');
  assert.match(teachers,/湖南大学 EMBA/);
  assert.match(teachers,/湖南省大学生创业导师/);
});
test('首页和公司介绍可访问师资力量，关于我们展示两阶段规划和四项企业文化',()=>{
  for(const name of ['index','about']){
    const main=readFileSync(output+'/'+name+'.html','utf8').match(/<main>([\s\S]*?)<\/main>/)[1];
    assert.ok(main.includes('href="teachers.html'+revision+'">认识我们的老师'));
    if(name==='index'){
      assert.match(main,/教育咨询行业八年/);
      assert.match(main,/湖南省大学生创业导师/);
    }
  }
  const about=readFileSync(output+'/about.html','utf8');
  assert.match(about,/高中阶段[\s\S]*高一[\s\S]*高二[\s\S]*高三[\s\S]*大学阶段[\s\S]*考研或保研[\s\S]*考公、考编/);
  const profile=about.match(/<section class="wrap profile">([\s\S]*?)<\/section>/)[1];
  assert.match(profile,/<h3>服务<\/h3>[\s\S]*三大专项计划[\s\S]*考研保研[\s\S]*<h3>资质<\/h3>[\s\S]*湖南师范大学应用心理硕博实习实践基地[\s\S]*国家高新技术企业[\s\S]*<h3>实力<\/h3>[\s\S]*湖南长沙总部[\s\S]*报效祖国/);
  assert.doesNotMatch(profile,/教育咨询行业八年|高考报名地的招生政策|不作保底录取承诺/);
  const culture=about.match(/<section class="culture">([\s\S]+?)<\/section>/)[1];
  assert.deepEqual([...culture.matchAll(/<dt>(.+?)<\/dt><dd>(.+?)<\/dd>/g)].map(m=>m.slice(1)),[
    ['理念','打破升学就业信息壁垒，用专业赋能成长。'],
    ['使命','帮助每一个孩子实现“金榜题名，稳定就业”的梦想！'],
    ['核心价值观','创新、专业、诚信、共赢。'],
    ['愿景','不辜负每一份家庭的信任与学子的逐梦之心！']
  ]);
});
test('五位老师的照片按姓名和资料编号对应，图片文件各不相同',()=>{
  const team=readFileSync(output+'/teachers.html','utf8');
  const portraits={datang:'大唐老师',chenyan:'陈妍老师',chenxiao:'陈晓老师',tantan:'谭谭老师',tanghongliang:'唐洪亮老师'};
  const images=[];
  const profiles=[...team.matchAll(/<article class="teacher" id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.deepEqual(profiles.map(m=>m[1]),Object.keys(portraits));
  for(const [,id,profile] of profiles){
    const name=portraits[id];
    const src='assets/teachers/'+id+'.webp';
    const photo=profile.match(/<img [^>]+>/g);
    assert.equal(photo?.length,1,name);
    assert.ok(photo[0].includes('src="'+src+'"') && photo[0].includes('alt="'+name+'的照片"'),name);
    assert.ok(profile.includes('>'+name+'</h2>'));
    const bytes=readFileSync(output+'/'+src);
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(!images.some(b=>b.equals(bytes)),name+'的照片重复');
    images.push(bytes);
  }
});
test('老师的称号、资历、分段介绍、服务理念和姓名跳转逐一对应',()=>{
  const team=readFileSync(output+'/teachers.html','utf8');
  const teachers=JSON.parse(readFileSync('teachers.json','utf8'));
  const profiles=team.match(/<article class="teacher"[\s\S]*?<\/article>/g);
  assert.deepEqual(teachers.map(t=>t.role),['智荟潇湘高级讲师','智荟潇湘优秀讲师','智荟潇湘优秀讲师','智荟潇湘优秀讲师','智荟潇湘技术专家']);
  assert.equal(new Set(teachers.map(t=>t.id)).size,teachers.length);
  assert.equal(profiles.length,teachers.length);
  assert.doesNotMatch(team,/undefined/);
  teachers.forEach(({id,name,role,credentials,focus,bio,motto},i)=>{
    assert.ok(team.includes(`href="#${id}">${name}</a>`));
    assert.ok(profiles[i].includes(`id="${id}"`));
    assert.equal(credentials.length,i===0?6:4);
    assert.deepEqual([...profiles[i].matchAll(/<blockquote [^>]+>(.*?)<\/blockquote>/g)].map(m=>m[1]),id==='tanghongliang'?[]:[motto]);
    for(const item of [name,role,...credentials,focus,...bio.split('\n')]){
      assert.ok(item && profiles[i].includes('>'+item+'<'),name+' '+item);
    }
  });
  const tang=teachers.find(t=>t.id==='tanghongliang');
  assert.ok(tang.credentials.includes('大学本科'));
  assert.match(tang.bio,/参与并主导国家“863计划”[^。]*大型互联网软件研发/);
  assert.match(tang.bio,/优秀员工代表受到中央领导的亲切接见/);
});
for(const name of ['index','news'])test(name+' 资讯保留日期与原文链接，不显示公众号或百家号来源',()=>{
  const html=readFileSync(output+'/'+name+'.html','utf8');
  const data=JSON.parse(readFileSync('articles.json','utf8')).sort((a,b)=>b.date.localeCompare(a.date));
  assert.ok(data.length>0);
  assert.equal(new Set(data.map(x=>x.url)).size,data.length);
  const expected=name==='index'?data.slice(0,3):data;
  const cards=html.match(/<article\b[\s\S]*?<\/article>/g)??[];
  assert.equal(cards.length,expected.length);
  for(const [i,{url,date,title,homeTitle}] of expected.entries()){
    const card=cards[i];
    const headline=name==='index' && homeTitle ? homeTitle : title;
    assert.ok(card.includes('<h3>'+headline.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')+'</h3>'));
    assert.ok(card.includes('href="'+url.replaceAll('&','&amp;')+'"'));
    assert.ok(card.includes('datetime="'+date+'"'));
    const byline=card.match(/<div class="byline">([\s\S]*?)<\/div>/)[1];
    assert.equal(byline.replace(/<[^>]*>/g,''),date);
    if(new URL(url).hostname==='mp.weixin.qq.com'){
      assert.equal(verifyLink(url),url,'发布时只保留微信原文链接的公开参数');
    }
  }
});
