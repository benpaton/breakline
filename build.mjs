import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8').replace(/^\ufeff/,'').replace(/\r\n/g,'\n')
const page=read('game/index.html')
const source=page.slice(page.lastIndexOf('const T=THREE,'))
// Build the headless referee from the shipped game's physics and input
// routines. Only rendering, sound playback and local UI are replaced.
function part(start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a+1)
 if(a<0||b<0)throw Error(start+' to '+end)
 return source.slice(a,b)
}
const engine=[
 'const pi=Math.PI,'+part('{sin,cos,abs,min,max,round}=Math','const scene='),
 part('const curlHalf=', 'const pier=group'),
 part('const shortboard=', 'const riders='),
 'const platform='+part('platform={','const steel=').slice(9),
 part('function impact(', 'let ctx,gain'),
 part('let state=1234','const screenZ='),
 part('let launchBearing=', 'function airTuck('),
 part('let sinking=false','function poseBody('),
 part('function boardTrick()', 'function paintRank('),
 part('let swell=', 'const buoy=group'),
 part('let buoyTimes=', 'const saucer=group'),
 part('let scout=','function rigLights('),
 part('function rigContact(', 'try{best='),
 part('const controls=', 'function show('),
 part('let dropIn=null','function popUp('),
 part('function notify(', 'function landingCue('),
 part('const shore={','function surfIn('),
 part('function tick(dt)', 'function surface(')
].join('\n')
const referee=`
function verify(id,rider,events) {
 const nil=()=>{}, $=()=>({insertAdjacentHTML:nil}),pts={fill:nil}
 const tone=nil,cue=nil,riderVoice=nil,splash=nil,stopEngine=nil,syncEngine=nil
 let vel=[],rejoinAt=0,lastAmbulance=0,rigCount=0
 const item=()=>({position:{set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{set:nil},scale:{setScalar:nil}})
 const rig=item(),buoy=item(),shark=item(),curl=item(),saucer=item(),floatBody=item(),ripple=item(),lamp={material:{color:{setHex:nil}}}
 ${engine}
 const legs=[-platform.legX,platform.legX].flatMap(x=>[-platform.legZ,platform.legZ].map(z=>({x,z})))
 const choice=rider,shape=rider===2?longboard:shortboard
 state=parseInt(id.slice(0,8),16)
 reset();mode='play';beginDrop(true)
 let n=0
 for(let f=0;f<15500&&!ending;f++){
   while(n<events.length&&events[n]===f){
     const code=events[n+1],k=controls[code>>1]
     if(!k||!!keys[k]===!!(code&1))return -1
     input(k,code&1);n+=2
   }
   tick(1/120)
 }
 return ending&&n===events.length?score:-1
}`
const js='const page='+JSON.stringify(page)+',license='+JSON.stringify(read('game/THIRD_PARTY_LICENSES.txt'))+'\n'+referee+'\n'+read('worker.js')
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
if(fs.existsSync('.openai/hosting.json')) fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js',js)
