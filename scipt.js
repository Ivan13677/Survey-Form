import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getFirestore,doc,getDoc,setDoc,addDoc,collection,getDocs} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {getAuth,sendSignInLinkToEmail,isSignInWithEmailLink,signInWithEmailLink} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* 1. Firebase: paste your own web app config here */
const app=initializeApp({apiKey:"AIzaSyD1g_y1EiAjA3GMv2yDhBgVRWrlfT-aIJQ",authDomain:"survey-form-439ae.firebaseapp.com",projectId:"survey-form-439ae",storageBucket:"survey-form-439ae.firebasestorage.app",messagingSenderId:"1039215418602",appId:"1:1039215418602:web:94995064d83176959f4b93"});
const db=getFirestore(app),auth=getAuth(app);

/* 2. Metrics from Assignment 1: [name, weight %] */
const METRICS=[["Perceived Climate Risk",20],["Perceived Vulnerability and Personal Impact",10],["Climate Worry and Personal Responsibility",10],["Climate Knowledge",10],["Resource Habits",20],["Policy Literacy",10],["Willingness to Engage",10],["Climate Technology",5],["Digital Tool Readiness",5]];
const TYPE=["L","L","L","T","F","L","L","L","L"]; /* L = Likert 1-5, T = True/False, F = Frequency 1-4 */
const DK=[1,0,0,1,0,1,0,1,0];                       /* "I don't know" on M1, M4, M6, M8 */
const KEY=[true,false,true];                        /* M4 answer key */
const LIK=["Strongly disagree","Disagree","Neutral","Agree","Strongly agree"];
const FRQ=["Never","Sometimes","Often","Always"];
const LV=["Novice","Developing","Climate Ready"];

/* 3. Default questions (3 per metric); the admin can edit the wording */
const Q=[
"I believe that climate change is already happening around me.",
"I believe that climate change is a real danger to my health and safety.",
"I believe that in the future, my children or loved ones will face a serious problem because of climate change.",
"Floods, heatwaves or haze are causing problems in my daily life.",
"If a serious flood, heatwave or haze happens, it would greatly affect my daily life.",
"I have noticed the weather becoming more extreme over the years.",
"I often feel worried when I think about what climate change means for my future.",
"I feel it is my duty to help reduce climate change.",
"I feel guilty when my own habits cause harm to the environment.",
"Most of Malaysia's electricity comes from fossil fuels.",
"Climate change only affects people who live in cold countries.",
"Rising global temperatures can raise sea level.",
"How often do you switch off your lights and electrical devices at home when you're not using them?",
"How often do you separate recyclable items from your rubbish at home?",
"How often do you bring your own bag when you go shopping, instead of using a plastic bag?",
"I know climate goals Malaysia has already set, and can explain one to a friend.",
"I understand how government climate policies work.",
"I know how I could share my view on climate policy with an official representative.",
"I would give up some of my free time to join a climate activity.",
"I would be willing to join a discussion about climate action.",
"I would personally encourage my friends and family to take part in climate action.",
"I understand how technologies like solar panels can cut my emissions.",
"I would switch to a climate-friendly technology if it were available for me.",
"I would be willing to pay a bit more for a climate-friendly product.",
"I feel comfortable using apps or websites to look up climate-related information.",
"I would use an app on my phone to track my own energy use and carbon footprint.",
"When I see climate news, I can tell whether the source can be trusted."];
let qtext=[...Q];

/* 4. Messages and links from Assignment 2: MSG[metric][level] = [message, link] */
const MSG=[
[["Haven't you seen the danger of climate change in the future? Keep on going and learn more about it.","https://www.youtube.com/watch?v=G4H1N_yXBiA"],["I see you understand some about climate change and its risk but a bit more learning then you fully understand.","https://www.noaa.gov/education/resource-collections/climate/climate-change-impacts"],["Wow. Good job we have a master of climate change and risk here.","https://gec.org.my/volunteer/"]],
[["You might not notice how climate change affects your personal life yet. Keep learning more about the impacts.","https://www.youtube.com/watch?v=G9t__9Tmwv4"],["I see you already see some climate change affecting your life. But it can also affect your health and many more.","https://www.wwf.org.my/our_work/climate_change/"],["Wow. Good job you can see how climate change fully affects your life.","https://www.ukm.my/jkukm/wp-content/uploads/2025/3702/28.pdf"]],
[["Haven't noticed or feel any responsibility about climate change yet? Keep learning more about some basic responsibility.","https://www.youtube.com/watch?v=LxgMdjyw8uw"],["You have some responsibility for climate change. But more responsibility can be better.","https://www.un.org/en/actnow/ten-actions"],["Wow. Good job! You have a lot of responsibility for climate change.","https://gec.org.my/volunteer/"]],
[["You are still learning about the basics of climate change. Keep on going and do not stop learning.","https://www.youtube.com/watch?v=iA23Sm-HI4I"],["You have some knowledge about climate facts. Keep on learning to make sure you know them all.","https://www.earthday.org/the-climate-change-quiz/"],["Wow. Good Job! Your knowledge about climate is plentiful.","https://www.un.org/en/climatechange/reports"]],
[["Your daily habits use more resources than they need to. Small changes like switching off unused electronics and sorting rubbish can make a real difference.","https://youtu.be/G4H1N_yXBiA"],["You are already doing something right, like saving energy and recycling. Try making these habits consistent.","https://www.iproperty.com.my/guides/10-simple-ways-malaysian-can-go-green-at-home-13512"],["Great work! Your habits show you use resources responsibly. Keep it up and encourage others to do the same.","https://www.wwf.org.my/our_work/climate_change/towards_net_zero_emissions_by_2050/"]],
[["You may not know much about the climate laws and targets that affect Malaysia yet. Start with how a country sets its climate goals then you'll see why policy matters.","https://youtu.be/_maaVQMwIPc"],["You know some of Malaysia's climate commitments but not all of it? Read about the country's targets under the agreement.","https://leap.unep.org/en/countries/my/national-legislation/malaysias-third-iteration-nationally-determined-contribution"],["Excellent! You understand climate policy well. Go further by reading Malaysia's national climate change policy in full.","https://councilonstrategicrisks.org/wp-content/uploads/2025/02/USGCRP-Climate-Literacy-Guide-2024.pdf"]],
[["Not ready to take part in any climate activity yet? Take your time and slowly involve yourself.","https://www.youtube.com/watch?v=yiw6_JakZFc"],["You are ready to take part to join up any climate activity. Choose one that fits your time table.","https://www.un.org/en/actnow"],["Wow, Good Job! Have you thought about hosting your own climate activity?","https://www.wwf.org.my/?30265/Climate-Action-for-Nature-Campaign-Supported-by-Epson"]],
[["Haven't discovered what climate friendly technology can do yet? Keep learning about it.","https://www.youtube.com/watch?v=TCtIRAFyTIY"],["You have some knowledge of climate technology but keep learning and you find out more.","https://solar.unitrade.com.my/blog/solar-panels-guide/"],["Wow. Good Job! You understand and are actively using climate technology.","https://www.un.org/en/climatechange/raising-ambition/renewable-energy"]],
[["Not comfortable using digital tools for climate information yet? One simple app or website can help to explore at your own pace.","https://www.nrdc.org/stories/how-spot-and-help-stop-climate-misinformation"],["You have some experience with some digital tools, but you can do more with it.","https://www.makeuseof.com/tracking-carbon-footprint-best-apps/"],["Good job! You are confident with digital tools and what's trustworthy. How about sharing it to others?","https://data.gov.my/dashboard/weather-and-climate"]]];
const OVERALL=[
["Your score is {s} out of 100. You are still learning about climate change. Keep it up. Start with the link below, then look at the breakdown to see where to learn more.","https://www.un.org/en/climatechange/what-is-climate-change"],
["Your score is {s} out of 100. Good job! You already understand climate change, but not fully. There is room to keep going. Check the breakdown below to find your weakest area.","https://www.un.org/en/actnow"],
["Impressive score of {s} out of 100. You completely understand climate change. Keep it up and think about joining a climate activity nearby.","https://gec.org.my/volunteer/"]];

/* 5. Scoring (DFD process 3.0) */
const r2=x=>Math.round((x+Number.EPSILON)*100)/100;
const maxPts=m=>({L:5,T:1,F:4})[TYPE[m]];
function pts(i,a){const m=i/3|0;
  if(TYPE[m]==="T")return a==="dk"?0:((a==="T")===KEY[i%3]?1:0);
  return a==="dk"?1:+a;}
const lv=(v,scale)=>v<0.4*scale?0:v<0.8*scale?1:2;
function compute(ans){const sc=[];let total=0;
  for(let m=0;m<9;m++){let s=0;for(let k=0;k<3;k++)s+=pts(m*3+k,ans[m*3+k]);
    const x=r2(s/(3*maxPts(m)));sc.push(x);total+=x*METRICS[m][1];}
  return{sc,total:Math.round(total+1e-9)};}

/* 6. Screens */
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const show=id=>["v-start","v-details","v-survey","v-result","v-admin","v-breakdown"].forEach(v=>$(v).classList.toggle("hidden",v!==id));
const msg=t=>{$("msg").textContent=t};
let email="",user=null,ans=[],page=0,newName="";

$("go").onclick=async()=>{
  msg("");email=$("email").value.trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email))return msg("Enter a valid email address.");
  try{
    if((await getDoc(doc(db,"admins",email))).exists()){
      await sendSignInLinkToEmail(auth,email,{url:location.origin+location.pathname,handleCodeInApp:true});
      localStorage.setItem("adminEmail",email);return msg("Check your email to continue.");}
    const u=await getDoc(doc(db,"users",email));
    if(u.exists()){user=u.data();return user.latest?showResult(user.latest):startSurvey();}
    const nm=$("name").value.trim();
    if(!nm)return msg("Enter your name to create an account.");
    newName=nm;show("v-details");
  }catch(e){msg("Something went wrong: "+e.message)}};

$("go2").onclick=async()=>{
  const f={name:newName,age_group:$("age").value,education_level:$("edu").value,income_range:$("inc").value};
  if(!f.age_group||!f.education_level||!f.income_range||!$("consent").checked)return $("msg2").textContent="Complete every field and tick the consent box.";
  user={...f,email,role:"respondent",created_at:Date.now()};
  try{await setDoc(doc(db,"users",email),user);startSurvey();}
  catch(e){$("msg2").textContent="Something went wrong: "+e.message}};

function opts(m){
  const base=TYPE[m]==="T"?[["T","True"],["F","False"]]:(TYPE[m]==="F"?FRQ:LIK).map((t,k)=>[String(k+1),t]);
  return DK[m]?base.concat([["dk","I don't know"]]):base;}

function startSurvey(){ans=Array(27).fill(null);page=0;renderPage();show("v-survey");}
function renderPage(){
  const [a,b]=page?[12,27]:[0,12];let h="";
  for(let i=a;i<b;i++){const m=i/3|0;
    if(i%3===0)h+=`<h3 style="margin-top:18px">${METRICS[m][0]}</h3>`;
    h+=`<div class="q"><div>${i+1}. ${esc(qtext[i])}</div>`+opts(m).map(([v,t])=>`<label class="opt"><input type="radio" name="q${i}" value="${v}" ${ans[i]===v?"checked":""}>${t}</label>`).join("")+"</div>";}
  $("qs").innerHTML=h;
  $("qs").onchange=e=>{ans[+e.target.name.slice(1)]=e.target.value;update();};
  $("next").textContent=page?"Submit":"Next";update();scrollTo(0,0);}
function update(){
  const n=ans.filter(x=>x!==null).length,[a,b]=page?[12,27]:[0,12];
  $("count").textContent=`${n} of 27 answered`;$("fill").style.width=n/27*100+"%";
  $("next").disabled=ans.slice(a,b).some(x=>x===null);}
$("next").onclick=()=>{if(!page){page=1;renderPage();}else submit();};

async function submit(){
  const {sc,total}=compute(ans);
  const res={email,answers:ans,scores:sc,total,level:lv(total,100),submitted_at:Date.now(),survey_version:1};
  try{await addDoc(collection(db,"responses"),res);
    await setDoc(doc(db,"users",email),{latest:res},{merge:true});showResult(res);}
  catch(e){alert("Could not save your answers: "+e.message)}}

function showResult(r){
  const o=OVERALL[r.level];
  let h=`<div class="card"><h2>Your result</h2><div class="big">${r.total}/100</div><span class="lvl">${LV[r.level]}</span><p>${o[0].replace("{s}",r.total)}</p><a href="${o[1]}" target="_blank" rel="noopener">${o[1]}</a></div><div class="card"><h2>Your breakdown</h2>`;
  r.scores.forEach((x,m)=>{const l=lv(x,1),g=MSG[m][l];
    h+=`<div class="q"><div class="row"><span>${METRICS[m][0]}</span><div class="track"><div class="fill" style="width:${x*100}%"></div></div><b>${Math.round(x*100)}%</b></div><span class="lvl">${LV[l]}</span><p>${g[0]}</p><a href="${g[1]}" target="_blank" rel="noopener">Next step</a></div>`;});
  $("v-result").innerHTML=h+`</div><button id="again">Start new survey</button>`;
  $("again").onclick=startSurvey;show("v-result");}

/* 7. Admin dashboard (DFD process 4.0) */
async function showAdmin(){
  const rs=(await getDocs(collection(db,"responses"))).docs.map(d=>d.data()),n=rs.length;
  const avg=a=>n?a.reduce((s,x)=>s+x,0)/n:0,cnt=[0,0,0];rs.forEach(r=>cnt[r.level]++);
  let h=`<div class="card"><h2>Admin dashboard</h2><p>Total responses: <b>${n}</b> &nbsp; Average total score: <b>${avg(rs.map(r=>r.total)).toFixed(1)}</b></p><p>${LV.map((l,i)=>`${l}: <b>${cnt[i]}</b>`).join(" &nbsp; ")}</p><button id="more">View detailed breakdown</button></div><div class="card"><h3>Average score per metric</h3>`;
  METRICS.forEach((m,i)=>{const v=avg(rs.map(r=>r.scores[i]));
    h+=`<div class="row"><span>${m[0]}</span><div class="track"><div class="fill" style="width:${v*100}%"></div></div><b>${Math.round(v*100)}%</b></div>`;});
  h+=`</div><div class="card"><h3>Edit question wording</h3>`+qtext.map((t,i)=>`<label for="e${i}">${i+1}. ${METRICS[i/3|0][0]}</label><textarea rows="2" id="e${i}">${esc(t)}</textarea>`).join("")+`<button id="saveq">Save wording</button><div id="saved" class="hint"></div></div>`;
  $("v-admin").innerHTML=h;show("v-admin");
  $("more").onclick=showDetail;
  $("saveq").onclick=async()=>{const o={};
    qtext.forEach((_,i)=>{qtext[i]=$("e"+i).value.trim()||Q[i];o["q"+i]=qtext[i];});
    try{await setDoc(doc(db,"config","questions"),o);$("saved").textContent="Saved.";}
    catch(e){$("saved").textContent="Could not save: "+e.message;}};}

/* 7b. Detailed breakdown page: average scores by age group, education and income */
async function showDetail(){
  const [us,rs]=await Promise.all([getDocs(collection(db,"users")),getDocs(collection(db,"responses"))]);
  const U={};us.docs.forEach(d=>{U[d.id]=d.data()});
  const R=rs.docs.map(d=>d.data());
  const choices=id=>[...$(id).options].slice(1).map(o=>o.value);
  const table=(title,field,order)=>{
    const g={};
    R.forEach(r=>{const k=(U[r.email]||{})[field]||"Unknown";(g[k]=g[k]||[]).push(r);});
    const keys=order.filter(k=>g[k]).concat(Object.keys(g).filter(k=>!order.includes(k)));
    let t=`<div class="card"><h3>${title}</h3><div class="wide"><table><thead><tr><th>Group</th><th>Responses</th><th>Average total</th>`+METRICS.map((m,i)=>`<th>M${i+1}</th>`).join("")+"</tr></thead><tbody>";
    keys.forEach(k=>{const a=g[k],avg=f=>a.reduce((s,r)=>s+f(r),0)/a.length;
      t+=`<tr><td>${esc(k)}</td><td>${a.length}</td><td>${avg(r=>r.total).toFixed(1)}</td>`+METRICS.map((m,i)=>`<td>${Math.round(avg(r=>r.scores[i])*100)}%</td>`).join("")+"</tr>";});
    return t+"</tbody></table></div></div>";};
  $("v-breakdown").innerHTML=`<div class="card"><h2>Detailed breakdown</h2><p class="hint">Average scores by respondent group (${R.length} responses).</p><button id="back" class="alt">Back to dashboard</button></div>`
    +table("By age group","age_group",choices("age"))
    +table("By education level","education_level",choices("edu"))
    +table("By monthly income range (RM)","income_range",choices("inc"))
    +`<div class="card"><h3>Key</h3><p class="hint">${METRICS.map((m,i)=>`M${i+1} = ${m[0]}`).join("<br>")}</p></div>`;
  show("v-breakdown");$("back").onclick=showAdmin;}

/* 8. On load: read any edited question wording, then finish an admin email-link sign-in */
(async()=>{
  try{const s=await getDoc(doc(db,"config","questions"));
    if(s.exists())Object.entries(s.data()).forEach(([k,v])=>{qtext[+k.slice(1)]=v;});}catch(e){}
  if(isSignInWithEmailLink(auth,location.href)){
    const e=localStorage.getItem("adminEmail")||prompt("Confirm your email");
    try{await signInWithEmailLink(auth,e,location.href);history.replaceState(null,"",location.pathname);await showAdmin();}
    catch(x){msg("Sign-in failed: "+x.message)}}
})();
