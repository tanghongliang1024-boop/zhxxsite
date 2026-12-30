import { readFileSync, writeFileSync, cpSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { services as coreServices } from './services.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));

const company = '长沙智荟潇湘教育咨询有限公司';
const brand = '智荟潇湘教育';
const address = '湖南省长沙市天心区友谊路尚都国际2a栋27楼智荟潇湘';
const email = '739597371@qq.com';
const phone = '18692259509';
const files = {
  '首页':'index.html', '高考资讯':'news.html', '公司动态':'updates.html', '产品与服务':'services.html', '师资力量':'teachers.html', '关于我们':'about.html'
};
// 导航改版时同步更新内页、样式和脚本的缓存版本，保留原有页面路径。
const server=process.env.ZHXX_TARGET==='server';
const output=server?'dist-server':'dist';
const revision = 'nav-9-services-4-about-1'+(server?'-report-4':'');
if(server){
 mkdirSync(output,{recursive:true});
 cpSync('dist/assets',output+'/assets',{recursive:true});
 cpSync('dist/site.js',output+'/site.js');
 const styles=readFileSync('dist/styles.css','utf8').replace(/heading\.woff2\?v=[\w-]+/,'heading.woff2?v='+revision);
 writeFileSync(output+'/styles.css',styles+'\n'+readFileSync('server/report.css','utf8'));
}
const links = Object.fromEntries(Object.entries(files).map(([title,file])=>[title,`${file}?v=${revision}`]));
const teachers = JSON.parse(readFileSync('teachers.json','utf8'));
const updates = JSON.parse(readFileSync('updates.json','utf8'));
if(server) updates.push(...JSON.parse(readFileSync('server/updates.json','utf8')));
updates.sort((a,b)=>b.date.localeCompare(a.date));
const articles = JSON.parse(readFileSync('articles.json','utf8')).sort((a,b)=>b.date.localeCompare(a.date));
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const external = 'target="_blank" rel="noopener noreferrer"';
const glyphs = {
  book:'<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15"/>',
  cap:'<path d="m1 9 11-5 11 5-11 5ZM5 11v6q7 5 14 0v-6m3-1v7"/>',
  news:'<path d="M5 20a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1h13v14a2 2 0 0 0 4 0V8h-4M5 20h14M7 9h6M7 13h6M7 16h3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  support:'<path d="M3 12v-1a9 9 0 0 1 18 0v5q0 5-7 5"/><rect x="2" y="10" width="5" height="8" rx="2"/><rect x="17" y="10" width="5" height="8" rx="2"/><path d="M15 21h-3" stroke-width="3"/>',
  more:'<path d="M12 5v14M5 12h14"/>',
  arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  mail:'<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
  phone:'<path d="M6 3H4a2 2 0 0 0-2 2 18 18 0 0 0 17 17 2 2 0 0 0 2-2v-3a2 2 0 0 0-1.6-2l-3.2-.7a2 2 0 0 0-1.9.6L13 16a15 15 0 0 1-5-5l1.2-1.3a2 2 0 0 0 .5-1.9L9 4.6A2 2 0 0 0 7 3Z"/>',
  pin:'<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  message:'<path d="M21.5 11.5c0 5-4 8.5-9.5 8.5-1.3 0-2.7-.2-4-.7l-4.5 1.2 1.2-4.1a8 8 0 0 1-2.2-5C2.5 6.7 6.6 3 12 3s9.5 3.7 9.5 8.5Z"/><path stroke-width="2.5" d="M8 11.5h.01M12 11.5h.01M16 11.5h.01"/>',
  copy:'<rect x="8.5" y="8.5" width="12" height="13" rx="2"/><path d="M5 16H4a1.5 1.5 0 0 1-1.5-1.5v-10a2 2 0 0 1 2-2H15A1.5 1.5 0 0 1 16.5 4v1"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
};
const icon = name => `<svg class="icon icon-${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
const logo = `<a class="brand" href="${links.首页}" aria-label="智荟潇湘教育首页">
  <img width="2038" height="771" src="assets/logo.png" alt="智荟潇湘"></a>`;
function nav(active) {
  return Object.entries(links).map(([title,url])=>`<a href="${url}"${active===title?' aria-current="page"':''}>${title}</a>`).join('\n');
}
function header(active){
 return `<header><div class="wrap bar">${logo}
 <nav id="nav" aria-label="主导航">${nav(active)}</nav>
 <button class="contact" data-contact>${icon('support')}联系我们</button>
 </div></header>`;
}
const copy = (text,name)=>`<button class="copy" data-copy="${text}" aria-label="复制${name}" title="复制${name}">${icon('copy')}</button>`;
const qr = `<img class="wechat-qr" src="assets/wechat-qr.jpg" width="258" height="258" alt="${brand}微信公众号二维码">`;
const contactInfo = `<dl class="contact-info">
 <div><dt>${icon('phone')}咨询电话</dt><dd><a href="tel:${phone}">${phone}</a> ${copy(phone,'咨询电话')}</dd></div>
 <div><dt>${icon('message')}微信公众号</dt><dd class="wechat-info">${qr}<div><strong>${brand}</strong><span>微信扫码或长按识别</span></div></dd></div>
 <div><dt>${icon('mail')}电子邮箱</dt><dd><a href="mailto:${email}">${email}</a> ${copy(email,'邮箱')}</dd></div>
 <div><dt>${icon('pin')}办公地址</dt><dd>${address} ${copy(address,'办公地址')}</dd></div>
</dl>`;
const dialog = `<dialog aria-labelledby="contact-heading">
 <form method="dialog"><button aria-label="关闭">${icon('close')}</button></form>
 <h2 id="contact-heading">联系我们</h2>
 <p>${company}</p>${contactInfo}
 <output role="status" class="feedback"></output>
</dialog>`;
const footer = `<footer>
 <div class="wrap">
 <div class="footer-body"><div>
 <div class="foot-top">${logo}<nav aria-label="页尾导航">${nav()}</nav></div>
 <div class="details"><a href="tel:${phone}">${icon('phone')}咨询电话　${phone}</a>
  <a href="mailto:${email}">${icon('mail')}${email}</a>
  <span>${icon('pin')}办公地址　${address}</span></div>
 </div><figure class="wechat-footer">${qr}<figcaption>扫码关注微信公众号</figcaption></figure></div>
 <div class="copyright">© ${new Date().getFullYear()} ${company}　版权所有</div>
 </div>
</footer>${dialog}`;
const sectionHeading = (cn,en)=> `<div class="heading"><h2>${cn}</h2><span lang="en">${en}</span></div>`;
const swash=`<svg aria-hidden="true" viewBox="0 0 175 20" preserveAspectRatio="none"><path fill="#85c5ff" d="M2 16C24 7 95 -1 148 3C164 4 170 7 173 10C139 7 80 9 10 19L14 17L2 18Z"/><path fill="#b0dcff" d="M26 19Q89 8 157 11Q93 10 26 19"/></svg>`;
const hero = `<section class="hero">
 <img src="assets/hero.webp" class="scene" alt="" fetchpriority="high">
 <div class="wrap hero-content">
  <h1 class="headline">读懂院校与专业<br>让选择更有<span>方向${swash}</span></h1>
  <p>为学生和家长解读大学课程与培养方式</p>
  <div class="actions">
   <a class="action primary" href="${links.高考资讯}">${icon('news')}高考资讯</a>
   <a class="action outline" href="${links.关于我们}">${icon('info')}关于我们</a>
  </div>
 </div>
</section>`;

function card(item, full=false) {
 const {title,homeTitle,date,label,url,image,summary}=item;
 const host = new URL(url).hostname;
 if(!['mp.weixin.qq.com','baijiahao.baidu.com'].includes(host) || !url.startsWith('https://')) throw new Error('无效的新闻来源');
 return `<article data-category="${esc(label)}"><a class="story" href="${esc(url)}" ${external}>
   <div class="cover"><img class="${esc(image)}" src="assets/${esc(image)}.webp" alt=""><span>${esc(label)}</span></div>
   <div class="story-copy"><h3>${esc(full ? title : homeTitle || title)}</h3>
   ${full && summary?`<p>${esc(summary)}</p>`:''}
   <div class="byline"><time datetime="${esc(date)}">${icon('calendar')}${esc(date)}</time></div>
   </div>
 </a></article>`;
}
const reports=updates.filter(item=>item.slug);
const slugs=new Set();
for(const {slug,photos} of reports){
 if(!/^[a-z][a-z0-9-]+$/.test(slug)||slugs.has(slug)||Object.values(files).includes(slug+'.html')) throw new Error('无效或重复的动态地址：'+slug);
 if(!photos?.length||photos.some(photo=>!/^[a-z0-9-]+$/.test(photo.name)||!photo.caption)) throw new Error('请核对动态照片：'+slug);
 slugs.add(slug);
 for(const photo of photos) cpSync(`server/photos/${slug}/${photo.name}.jpg`,`${output}/assets/updates/${slug}/${photo.name}.jpg`);
}
const photoPath=(slug,photo)=>`assets/updates/${slug}/${photo.name}.jpg`;
const photoSize=({width=1706,height=1280})=>`width="${Number(width)}" height="${Number(height)}"`;
function updateRow({date,title,summary,page,slug,photos},full=false){
 const url=slug?`${slug}.html?v=${revision}`:links[page];
 if(!url) throw new Error('公司动态链接无效：'+page);
 return `<li><a class="update" href="${url}">
  <time datetime="${esc(date)}">${esc(date)}</time>
  <div>${full&&slug?`<img class="update-thumb" src="${photoPath(slug,photos[0])}" ${photoSize(photos[0])} alt="">`:''}${full?`<h2>${esc(title)}</h2><p>${esc(summary)}</p>`:`<h3>${esc(title)}</h3>`}</div>
  ${icon('arrow')}
 </a></li>`;
}
const reportParagraphs=(lines=[])=>lines.map(p=>`<p>${esc(p)}</p>`).join('\n');
function reportProfile({title,intro,sections}){
 return `<section class="report-profile" aria-labelledby="profile-title">
  <h2 id="profile-title">${esc(title)}</h2>
  <p>${esc(intro)}</p>
  ${sections.map(({heading,items,paragraphs})=>`<h3>${esc(heading)}</h3>
   ${items?`<ul>${items.map(item=>`<li>${esc(item)}</li>`).join('')}</ul>`:''}
   ${reportParagraphs(paragraphs)}`).join('\n')}
 </section>`;
}
function reportPage({date,title,summary,paragraphs,slug,photos,profile}){
 const [year,month,day]=date.split('-');
 const figure=(photo,lead=false)=>{
  const path=photoPath(slug,photo);
  return `<figure><a href="${path}" ${external} aria-label="查看大图：${esc(photo.caption)}">
   <img src="${path}" ${photoSize(photo)} alt="${esc(photo.caption)}" ${lead?'fetchpriority="high"':'loading="lazy"'}>
  </a><figcaption>${esc(photo.caption)}</figcaption></figure>`;
 };
 return `<article class="wrap report">
  <a class="report-back" href="${links.公司动态}">${icon('arrow')}公司动态</a>
  <h1>${esc(title)}</h1>
  <time datetime="${esc(date)}">${icon('calendar')}${year}年${Number(month)}月${Number(day)}日</time>
  <p>${esc(summary)}</p>
  ${figure(photos[0],true)}
  ${reportParagraphs(paragraphs)}
  ${photos.length>1?`<div class="report-gallery">${photos.slice(1).map(photo=>figure(photo)).join('\n')}</div>`:''}
  ${profile?reportProfile(profile):''}
  <a class="report-back" href="${links.公司动态}">${icon('arrow')}返回公司动态</a>
 </article>`;
}
const intro = `<p>${company}为高中生、大学生和家长提供升学与就业规划服务。团队深耕教育咨询行业八年，汇聚了数十位一线规划老师，其中包括高级学业规划师和湖南省大学生创业导师。</p>`;
const teamLink = `<a class="more brand-link" href="${links.师资力量}">认识我们的老师 ${icon('more')}</a>`;
const home = hero+`
<section class="wrap latest">
 <div class="section-top">${sectionHeading('高考资讯','GAOKAO NEWS')}
  <a class="more" href="${links.高考资讯}">查看更多 ${icon('more')}</a>
 </div>
 <div class="cards">${articles.slice(0,3).map(a=>card(a)).join('')}</div>
</section>
<section class="wrap home-updates">
 <div class="section-top">${sectionHeading('公司动态','COMPANY NEWS')}
  <a class="more" aria-label="查看更多公司动态" href="${links.公司动态}">查看更多 ${icon('more')}</a>
 </div>
 <ul class="updates">${updates.slice(0,3).map(item=>updateRow(item)).join('')}</ul>
</section>
<section class="about-panel">
 <div class="wrap split">
  <img class="river" src="assets/city.webp" loading="lazy" alt="湘江两岸城市风光插图">
  <div>${sectionHeading('关于我们','ABOUT US')}${intro}
  <p>从高一选科、高三择校选专业，到大学期间准备深造和求职，我们结合学生的兴趣、能力和家庭目标，分析每个选择对未来发展的影响。</p>
  <div class="intro-links"><a class="more brand-link" href="${links.关于我们}">了解公司 ${icon('more')}</a>${teamLink}</div></div>
 </div>
</section>`;
const banner=(title,en,img)=>`<section class="banner ${img}-banner"><img alt="" src="assets/${img}.webp"><div class="wrap"><h1>${title}</h1><span lang="en">${en}</span></div></section>`;
const companyNews = banner('公司动态','COMPANY NEWS','study')+`
<div class="wrap archive">
 <ul class="updates">${updates.map(item=>updateRow(item,true)).join('')}</ul>
 <aside>${icon('message')}<div>关注「智荟潇湘教育」微信公众号，了解更多公司动态。</div>
 <button class="contact" data-contact>查看二维码</button></aside>
</div>`;
const categories = ['全部',...new Set(articles.map(item=>item.label))];
const news = banner('高考资讯','GAOKAO NEWS','library')+`
<section class="wrap archive">
 <div class="filters" role="group" aria-label="高考资讯分类">
 ${categories.map((v,i)=>`<button aria-pressed="${!i}">${esc(v)}</button>`).join('')}
 </div>
 <div class="list">${articles.map(a=>card(a,true)).join('')}</div>
 <aside>${icon('message')}<div>关注「智荟潇湘教育」微信公众号，阅读更多教育资讯。</div>
 <button class="contact" data-contact>查看二维码</button></aside>
</section>`;
function teacherProfile({id,name,role,focus,credentials,bio,motto}){
 return `<article class="teacher" id="${esc(id)}" aria-labelledby="${esc(id)}-name">
   <div class="teacher-top">
    <img class="teacher-photo" src="assets/teachers/${esc(id)}.webp" width="128" height="160" alt="${esc(name)}的照片">
    <div><h2 id="${esc(id)}-name">${esc(name)}</h2><p>${esc(role)}</p></div>
   </div>
   <ul class="credentials" aria-label="学历与资历">${credentials.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
   <h3>${esc(focus)}</h3>
   <div class="bio">${bio.split('\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>
   ${motto?`<blockquote aria-label="服务理念">${esc(motto)}</blockquote>`:''}
 </article>`;
}
const team = banner('师资力量','OUR TEAM','campus')+`
<div class="wrap faculty">
 <ul class="teacher-links" aria-label="按姓名查看老师介绍">
  ${teachers.map(t=>`<li><a href="#${esc(t.id)}">${esc(t.name)}</a></li>`).join('')}
 </ul>
 <div class="profiles">${teachers.map(teacherProfile).join('\n')}</div>
 <aside>${icon('message')}<div>想和老师聊聊选科、择校或求职计划？可以致电或通过微信公众号联系我们。</div>
 <button class="contact" data-contact>联系老师</button></aside>
</div>`;
const qihang = {
 id: 'qihang',
 title: '启航计划-初高中陪跑',
 cover: ['qihang', 1672, 941],
 alt: '中学生与老师一起讨论学习计划示意图',
 summary: '从学习习惯、时间管理到考试复盘，陪伴初高中学生建立自己的学习计划。',
 intro: '面向希望改善考试成绩或排名、调整学习习惯和方法、学会管理时间的初高中学生，也为亲子沟通遇到困难的家庭提供指导。',
 sections: [
  {
   heading: '初次沟通与评估',
   figure: ['qihang-topics', '中学生常见的十二个学习难题'],
   body: `
    <p>规划师先与家长沟通，了解学生近三次考试的成绩和日常学习状态。沟通可在线上或线下进行。</p>
    <p>学生填写个人档案，梳理学业困难。规划师结合生涯测评，和学生一起了解兴趣、优势与学习动力，选出最需要先解决的问题，制定个性化辅导计划。</p>
    <p class="materials">配套资料包括学生手册、学业困难检核表、生涯测评报告和个性化辅导计划。</p>
   `
  },
  {
   heading: '学习方法与心理支持',
   figure: ['qihang-process', '初次沟通与学习辅导流程'],
   body: `
    <dl>
     <div><dt>目标与时间管理</dt><dd>把升学目标拆成学期目标、阶段任务和每日安排。针对拖延、分心等情况，先选一两个容易改善的环节，练习按计划完成任务。</dd></div>
     <div><dt>预习、听课与复习</dt><dd>预习时标出疑问，上课用康奈尔笔记法或思维导图记录重点，课后通过主动回忆和分散练习巩固知识。</dd></div>
     <div><dt>学科诊断与考试复盘</dt><dd>整理错题、分析失分原因，结合月考的得分情况、时间分配和答题策略，找出薄弱知识点，安排针对性练习。</dd></div>
     <div><dt>考前情绪与人际沟通</dt><dd>通过呼吸调节和放松练习缓解考试紧张。练习倾听、表达和处理同伴冲突，帮助家长与孩子改善沟通，必要时组织家庭会议。</dd></div>
    </dl>
    <p class="materials">配套资料包括目标管理表、学习计划表、笔记与错题模板、学科诊断报告和月考总结报告。</p>
   `
  },
  {
   heading: '每日记录、每周和每月复盘',
   figure: ['qihang-followup', '月考总结与日常跟踪辅导'],
   body: `
    <dl>
     <div><dt>每天</dt><dd>学生完成当天的学习任务，记录完成情况和遇到的问题，及时反馈。</dd></div>
     <div><dt>每周</dt><dd>规划师与学生回顾学习进度，针对困难调整学习方法和安排，共同确定下周目标。</dd></div>
     <div><dt>每月</dt><dd>回顾目标完成情况和学习方法的实际效果，明确下个月的重点任务和改进方向。</dd></div>
    </dl>
    <p class="materials">配套资料包括每日学习情况表、周计划与复盘表和月度沟通总结报告。</p>
   `
  }
 ]
};
const yangfan = {
 id: 'yangfan',
 title: '扬帆计划-大学陪跑',
 cover: ['yangfan', 1672, 941],
 alt: '大学生在图书馆交流课程内容示意图',
 summary: '从大一选课与绩点规划开始，逐步准备保研、考研、留学或就业。',
 intro: '从大一入学开始，规划师和学生一起梳理专业课程、学分要求和绩点目标，安排每学期的学习任务。随着兴趣和目标逐渐明确，再选择保研、考研、留学或就业方向。',
 sections: [
  {
   heading: '大一学业托管与校园适应',
   figure: ['yangfan-topics', '大学生陪跑计划六大板块'],
   body: `
    <dl>
     <div><dt>入学规划</dt><dd>结合学生的兴趣、专业和升学就业意向，解读本科培养方案，明确毕业学分、必修与选修要求、绩点和综合测评规则。</dd></div>
     <div><dt>课程与绩点</dt><dd>根据课程难度、学分和考试方式制定每周学习计划。通过高等数学同步精讲、英语和数学答疑以及一对一辅导，帮助学生掌握课程重点。</dd></div>
     <div><dt>学习跟进</dt><dd>跟进作业完成情况和课程进度，及时提醒学生调整安排。每月通过微信或电话向家长反馈学习情况，学期末与学生、家长一起复盘成绩，安排假期任务。</dd></div>
    </dl>
    <p class="materials">校园适应指导包括宿舍关系、学习压力和专业适应等问题。</p>
   `
  },
  {
   heading: '英语、证书、竞赛与科研',
   body: `
    <dl>
     <div><dt>语言与证书</dt><dd>根据班型安排大学英语四级、外刊精读或雅思课程。结合专业方向筛选证书，规划普通话、计算机等级考试等备考任务。</dd></div>
     <div><dt>竞赛与科研</dt><dd>结合专业、时间投入和发展目标选择竞赛，了解报名和组队要求。指导学生联系导师、了解课题组，学习文献检索、论文选题、写作和学术规范。</dd></div>
     <div><dt>成长档案</dt><dd>整理成绩单、证书、奖项和实践经历。结合学生的兴趣和时间安排，分析参加班委、学生会或社团工作的选择。</dd></div>
    </dl>
   `
  },
  {
   heading: '学业托管班型与专项辅导',
   figure: ['yangfan-classes', '大一学业托管班型对照表'],
   body: `
    <dl>
     <div><dt>大一学业托管 A 班、B 班</dt><dd>A 班提供 20 节绩点一对一辅导，B 班提供 30 节，每节 45 分钟。B 班另有论文写作进阶课程和竞赛课十选一。</dd></div>
     <div><dt>转专业专项班</dt><dd>核对目标专业的成绩门槛、考试、面试和材料要求，指导申请流程，安排笔试辅导和模拟面试，由专属学管师跟进答疑。</dd></div>
     <div><dt>中外合作班（4+0）</dt><dd>提供英语四级、外刊精读和雅思听、说、读、写课程。</dd></div>
     <div><dt>留学班</dt><dd>提供雅思系统课程和 10 节雅思一对一辅导，每节 45 分钟，另有实习申请和志愿服务活动指导。</dd></div>
    </dl>
    <p class="materials">三个专项班均提供 30 节绩点一对一辅导，每节 45 分钟。需要现场指导的实操类课程，如声乐、表演、美术、体育等，不提供绩点一对一辅导。</p>
   `
  },
  {
   heading: '保研、考研、留学与就业',
   figure: ['yangfan-paths', '大学生升学与就业方向'],
   body: `
    <dl>
     <div><dt>保研</dt><dd>可从大一、大二或大三开始规划，围绕学业成绩、科研和竞赛经历准备夏令营、预推免和九月推免。</dd></div>
     <div><dt>考研</dt><dd>提供公共课、专业课学习指导，按需求制定备考计划，并安排复试和调剂辅导。</dd></div>
     <div><dt>留学</dt><dd>围绕申请目标规划语言学习、科研和实践经历，指导学生准备申请材料。</dd></div>
     <div><dt>就业</dt><dd>大一、大二侧重行业与岗位探索，大三、大四及研究生阶段可按求职目标安排简历优化、网申、笔试和模拟面试辅导。</dd></div>
    </dl>
   `
  }
 ]
};
const plans=[...coreServices,qihang,yangfan];
function planCover([name,width,height],alt=''){
 return `<img src="assets/${name}.webp" width="${width}" height="${height}" alt="${esc(alt)}" ${alt?'fetchpriority="high"':'loading="lazy"'}>`;
}
function planCard({id,title,summary,cover}){
 return `<a class="plan-card" id="${id}" href="${id}.html?v=${revision}">
  ${planCover(cover)}
  <div><h2>${esc(title)}</h2><p>${esc(summary)}</p>
  <span class="more">查看服务详情 ${icon('arrow')}</span></div>
 </a>`;
}
function planFigure([name,caption]){
 const src=`assets/plans/${name}.webp`;
 return `<figure class="manual ${name}">
  <a href="${src}" ${external} aria-label="查看大图：${caption}">
   <img src="${src}" alt="${caption}" loading="lazy">
   <span>${caption} · 查看大图</span>
  </a>
 </figure>`;
}
function serviceSection({heading,items,note}){
 return `<section class="service-group">
  <h2>${esc(heading)}</h2>
  <dl>${items.map(([name,description,options])=>`<div>
   <dt>${esc(name)}</dt>
   <dd>${esc(description)}${options?`<ul>${options.map(option=>`<li>${esc(option)}</li>`).join('')}</ul>`:''}</dd>
  </div>`).join('\n')}</dl>
  ${note?`<p class="materials">${esc(note)}</p>`:''}
 </section>`;
}
function guidanceFlow(steps){
 return `<section class="guidance-flow">
  <h2>文化生志愿填报流程</h2>
  <div class="guidance-content">
   <ol>${steps.map(([label,description])=>`<li><strong>${esc(label)}</strong><p>${esc(description)}</p></li>`).join('\n')}</ol>
   <div class="guidance-photos">
    ${steps.filter(step=>step[2]).map(([label,,photo])=>{
     const src=`assets/plans/zhiyuan-${photo}.webp`;
     return `<figure><a href="${src}" ${external} aria-label="查看大图：${esc(label)}">
      <img src="${src}" alt="${esc(label)}现场" width="523" height="257" loading="lazy">
     </a><figcaption>${esc(label)}</figcaption></figure>`;
    }).join('\n')}
   </div>
  </div>
  <p class="materials">以上为文化生志愿填报的主要流程，具体服务内容以服务合同约定为准。</p>
 </section>`;
}
function planPage({title,cover,alt,intro,sections,steps}){
 const back=`<a class="plan-back" href="${links.产品与服务}">${icon('arrow')}返回产品与服务</a>`;
 const contact=`<button class="contact" data-contact>${icon('support')}咨询${title.split('-')[0]}</button>`;
 return `<article class="wrap plan">
  ${back}
  <div class="plan-intro">
   <div><h1>${esc(title)}</h1><p>${esc(intro)}</p>${contact}</div>
   ${planCover(cover,alt)}
  </div>
  ${sections.map(section=>section.items?serviceSection(section):`<section class="plan-section">
   <div><h2>${esc(section.heading)}</h2>${section.body}</div>
   ${section.figure?planFigure(section.figure):''}
  </section>`).join('\n')}
  ${steps?guidanceFlow(steps):''}
  <aside>${back}${contact}</aside>
 </article>`;
}
const services = banner('产品与服务','PRODUCTS &amp; SERVICES','study')+`
<div class="wrap services">
 <div class="plan-catalog">${plans.map(planCard).join('\n')}</div>
 <section>
  <h2>${icon('book')}高中升学规划</h2>
  <dl>
   <div><dt>高一选科</dt><dd>结合学生的兴趣和目标专业的选科要求，比较不同科目组合，了解各组合可以报考的专业。</dd></div>
   <div><dt>高二升学准备</dt><dd>比较不同升学途径的报名条件和准备时间，梳理接下来需要完成的事项。</dd></div>
   <div><dt>高三择校与志愿填报</dt><dd>根据考生位次、招生政策和往年录取数据筛选院校与专业，安排“冲、稳、保”志愿梯度，逐项检查专业调剂、滑档和退档风险。</dd></div>
  </dl>
 </section>
 <section>
  <h2>${icon('cap')}大学发展规划</h2>
  <dl>
   <div><dt>学业与职业方向</dt><dd>结合所学专业、个人兴趣和职业目标，梳理大学期间的学习重点。</dd></div>
   <div><dt>考研与保研</dt><dd>对照目标院校的要求，梳理备考或申请所需的材料，安排各阶段的准备时间。</dd></div>
   <div><dt>就业准备</dt><dd>针对考公、考编和央国企求职，核对岗位的专业和学历要求，制定备考与求职计划。</dd></div>
  </dl>
 </section>
 <aside>${icon('message')}<div>想了解哪项服务适合你？欢迎致电 <a href="tel:${phone}">${phone}</a> 咨询。</div>
 <button class="contact" data-contact>联系我们</button></aside>
</div>`;
const about = banner('关于我们','ABOUT US','city')+`
<section class="wrap profile">
 ${sectionHeading('公司介绍','INTRODUCTION')}
 <div class="profile-service">
  <h3>服务</h3>
  <p>智荟潇湘成立以来，一直秉承着“专业、诚信、温暖、成长”的核心价值观，致力于为青少年提供科学专业的生涯规划服务，并以此为核心，拓展出多元化的青少年升学咨询服务产品，囊括新高考选科、志愿填报指导、三大专项计划、综合评价、强基计划、港澳升学、艺术高考、高职单招、定向培养军士、中外合作办学、出国留学、大学生涯规划营、大学生陪跑计划、考研保研等升学规划服务。</p>
 </div>
 <img class="river" src="assets/study.webp" alt="图书馆里的学习场景插图">
 <div class="profile-row">
  <h3>资质</h3>
  <p>智荟潇湘拥有一支专业素养深厚、咨询经验丰富、学历层次顶尖的专业团队，已帮助上万名青少年实现升学理想，不仅成为湖南师范大学应用心理硕博实习实践基地、湖北工业大学国际学院湖南省招生中心，还被评选为中国网教育升学规划论坛副会长单位、新高考规划行业联盟常务委员（主席）单位、国家高新技术企业、中国经济促进会教育发展委员会副主任单位。</p>
 </div>
 <div class="profile-row">
  <h3>实力</h3>
  <p>除了湖南长沙总部外，还在河北、湖北、陕西、江西、怀化、衡阳、湘潭等地成立了子公司。在未来，智荟潇湘将运用最专业的生涯发展理念和咨询培训体系，影响更多的中国青少年，帮助他们在喜欢和擅长的领域发挥出最大的潜能，引领他们发挥出最大的能量，成长为国之栋梁，服务社会，报效祖国。</p>
 </div>
 ${teamLink}
</section>
<section class="wrap stages" aria-label="不同阶段的规划服务">
 <div><h2>${icon('book')}高中阶段</h2>
 <p>高一，结合兴趣和专业选科要求确定科目组合。高二，比较不同升学途径，提前做好准备。高三，根据考生位次筛选院校和专业，按“冲、稳、保”安排志愿梯度，逐项排查扎堆填报、位次倒挂、专业调剂、滑档和退档风险。</p></div>
 <div><h2>${icon('cap')}大学阶段</h2>
 <p>我们根据学生的学业基础、个人特点和家庭期望，把大学期间的学习计划与职业目标结合起来。对想继续深造的学生，我们协助制定考研或保研计划。对准备考公、考编或应聘央国企的学生，我们帮助他们核对岗位要求，安排备考和求职时间。</p></div>
</section>
<section class="culture"><div class="wrap">
 ${sectionHeading('企业文化','OUR CULTURE')}
 <dl>
  <div><dt>理念</dt><dd>打破升学就业信息壁垒，用专业赋能成长。</dd></div>
  <div><dt>使命</dt><dd>帮助每一个孩子实现“金榜题名，稳定就业”的梦想！</dd></div>
  <div><dt>核心价值观</dt><dd>创新、专业、诚信、共赢。</dd></div>
  <div><dt>愿景</dt><dd>不辜负每一份家庭的信任与学子的逐梦之心！</dd></div>
 </dl>
</div></section>
<section class="wrap reach" id="contact">${sectionHeading('联系我们','CONTACT US')}
 ${contactInfo}<output role="status" class="feedback"></output>
</section>`;
for (const [page,body,desc,file=files[page],title=page==='首页'?brand:page] of [
 ['首页',home,company+'官网，阅读高考资讯和公司动态，了解升学与就业规划服务、师资力量和联系方式。'],
 ['高考资讯',news,'智荟潇湘教育高考资讯，阅读院校解读、专业介绍和教育资讯。'],
 ['公司动态',companyNews,brand+'公司动态，了解团队近况、服务更新和公司公告。'],
 ['产品与服务',services,brand+'提供'+plans.map(p=>p.title).join('、')+'，覆盖高中升学规划与大学发展规划。'],
 ['师资力量',team,brand+'师资力量，了解'+teachers.map(t=>t.name).join('、')+'的专业资历、擅长方向与服务理念。'],
 ['关于我们',about,company+'的公司介绍、规划服务、企业文化和联系方式。'],
 ...plans.map(plan=>['产品与服务',planPage(plan),plan.intro,plan.id+'.html',plan.title]),
 ...reports.map(item=>['公司动态',reportPage(item),item.summary,item.slug+'.html',item.title])
]){
 const jsonLD = { '@context':'https://schema.org','@type':'Organization',name:company,alternateName:brand,telephone:'+86'+phone,email,address:{'@type':'PostalAddress',addressCountry:'CN',addressRegion:'湖南省',addressLocality:'长沙市',streetAddress:address.slice(6)}};
 writeFileSync(output+'/'+file,`<!doctype html>
<html lang="zh-CN">
<head>
 <meta charset="UTF-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${esc(title)}｜${company}</title>
 <meta name="description" content="${esc(desc)}">
 <meta name="theme-color" content="#2b3c74">
 <link rel="icon" type="image/svg+xml" href="assets/mark.svg?v=blue">
 <link rel="preload" as="font" type="font/woff2" href="assets/heading.woff2?v=${revision}" crossorigin>
 <link rel="stylesheet" href="styles.css?v=${revision}">
 <script type="application/ld+json">${JSON.stringify(jsonLD)}</script>
 <script defer src="site.js?v=${revision}"></script>
</head>
<body>
${header(page)}
<main>${body}</main>
${footer}
</body></html>\n`);
}
