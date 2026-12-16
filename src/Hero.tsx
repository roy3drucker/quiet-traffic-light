import {Component,lazy,Suspense,useState,useCallback,useEffect,type ReactNode} from 'react'
import {ArrowsClockwiseIcon,PauseIcon,PlayIcon} from '@phosphor-icons/react'
const Scene=lazy(()=>import('./Scene'))
class Boundary extends Component<{children:ReactNode;fail:()=>void}>{
 state={error:false}
 static getDerivedStateFromError(){return {error:true}}
 componentDidCatch(){this.props.fail()}
 render(){return this.state.error?null:this.props.children}
}
export const photo=import.meta.env.BASE_URL+'images/DE10-Lite_45.jpg'
export function Hero({he,active,reduced}:{he:boolean;active:boolean;reduced:boolean}){
 const [paused,pause]=useState(false),[live,show]=useState(false),[error,setError]=useState(false),[enabled,enable]=useState(false)
 const fail=useCallback(()=>{show(false);setError(true)},[])
 const ready=useCallback(()=>show(true),[])
 useEffect(()=>{
 setError(false);const n=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}}
 if(reduced||n.connection?.saveData||(n.deviceMemory??8)<=2||n.hardwareConcurrency<=2){enable(false);fail();return}
 const load=()=>{try{const gl=document.createElement('canvas').getContext('webgl2');if(gl){gl.getExtension('WEBGL_lose_context')?.loseContext();enable(true)}else fail()}catch{fail()}}
 
 if(matchMedia('(max-width:767px)').matches){
 window.addEventListener('pointerdown',load,{once:true})
 window.addEventListener('keydown',load,{once:true})
 return ()=>{window.removeEventListener('pointerdown',load);window.removeEventListener('keydown',load)}
 }
 const timer=setTimeout(load,750)
 return ()=>clearTimeout(timer)
 },[reduced,fail])
 return <figure className="stage" aria-label={he?'מערכת רמזור שקט':'Quiet Traffic Light prototype'}>
 <div className={'model '+(live?'live':'')} role="img" aria-label={he?'לוח פיתוח, זוג מיקרופונים ומסך רמזור':'DE10-Lite wired to two microphones and a traffic light monitor'}>
 {!live&&<img className={error?'':'poster'} width="1240" height="1000" alt="" fetchPriority="high" src={error?photo:import.meta.env.BASE_URL+'images/prototype.webp'}/>}
 {enabled&&!error&&<Suspense fallback={null}><Boundary fail={fail}><Scene active={active} paused={paused||!active} fail={fail} ready={ready}/></Boundary></Suspense>}
 </div>
 <figcaption className="mono flex items-center justify-center gap-3">{live?<><ArrowsClockwiseIcon size={18}/>{he?'גררו לסיבוב':'Drag to rotate'}<button className="pause" aria-label={paused?(he?'הפעלה':'Resume animation'):(he?'השהיה':'Pause animation')} onClick={()=>pause(!paused)}>{paused?<PlayIcon weight="fill"/>:<PauseIcon weight="fill"/>}</button></>: error?'Terasic DE10-Lite':<button className='activate' onClick={()=>enable(true)}>{he?'הפעלת תלת־ממד':'Explore in 3D'}</button>}</figcaption>
 </figure>
}

