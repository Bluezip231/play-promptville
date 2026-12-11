// Shared by the workflow editor, the Worker, and Haven's command-line runner.
export const steps = {
  read: 'Read schedule',
  filter: 'Choose events',
  draft: 'Draft bulletin'
};
export const filters = {canceled:'Canceled only', changed:'All changes', all:'All events'};
export const sample = [
  {title:'Community Lunch', date:'2026-12-16', time:'12:00', place:'Fellowship Hall', notes:'Lunch is $5. Use the side entrance.', status:'Scheduled',sample:true},
  {title:'Craft Club', date:'2026-12-17', time:'15:00', place:'Activity Room', movedFrom:'2026-12-16 14:00', status:'Scheduled',sample:true},
  {title:'Bingo', date:'2026-12-18', time:'13:00', status:'Canceled',sample:true}
];
export const starter = () => ({version:1, nodes:[
  {id:'schedule',type:'read',x:4,y:10},{id:'selection',type:'filter',mode:'canceled',x:36,y:42},{id:'notice',type:'draft',x:68,y:10}
],edges:[['schedule','selection'],['selection','notice']]});

function order(graph) {
  if(graph?.version!==1 || !Array.isArray(graph.nodes)|| !Array.isArray(graph.edges)) throw Error('Open a version 1 workflow.');
  const {nodes,edges}=graph;
  if(nodes.length<2 || nodes.length>3 || edges.length>2) throw Error('Use a schedule, an optional filter, and a draft.');
  const byId=new Map(), next=new Map(), incoming=new Set(), types=new Set();
  for(const n of nodes){
    if(!n || typeof n.id!=='string' || !/^[\w-]{1,40}$/.test(n.id) || !Object.hasOwn(steps,n.type) || byId.has(n.id) || types.has(n.type)) throw Error('Use each step once.');
    if(n.type==='filter' && !Object.hasOwn(filters,n.mode)) throw Error('Choose a valid event filter.');
    byId.set(n.id,n); types.add(n.type);
  }
  if(!types.has('read')||!types.has('draft')) throw Error('Add both Read schedule and Draft bulletin.');
  for(const edge of edges){
    if(!Array.isArray(edge)||edge.length!==2) throw Error('Reconnect the steps.');
    const [a,b]=edge;
    if(!byId.has(a)||!byId.has(b)||a===b||next.has(a)||incoming.has(b)) throw Error('Connect the steps in one line.');
    next.set(a,b); incoming.add(b);
  }
  const path=[], seen=new Set();
  let current=nodes.find(n=>n.type==='read');
  while(current){
    if(seen.has(current.id)) throw Error('Remove the loop before running.');
    path.push(current);seen.add(current.id);current=byId.get(next.get(current.id));
  }
  if(path.length!==nodes.length||path.at(-1).type!=='draft') throw Error('Connect every step from Read schedule to Draft bulletin.');
  return path;
}

function schedule(events){
  if(!Array.isArray(events)||events.length>200) throw Error('Use a bulletin with up to 200 events.');
  return events.map((row,i)=>{
    if(!row || typeof row!=='object') throw Error('Check event '+(i+1)+'.');
    const e={};
    for(const field of ['title','date','time','place','status','movedFrom','notes']){
      const v=row[field]??'';
      if(typeof v!=='string'||v.length>650) throw Error('Check '+field+' on event '+(i+1)+'.');
      e[field]=v.trim();
    }
    const validDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
    const validTime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
    if(!e.title||!validDate(e.date)||!validTime(e.time)||!['Scheduled','Canceled'].includes(e.status)) throw Error('Check the name, date, time and status on event '+(i+1)+'.');
    if(e.movedFrom && !(e.movedFrom.length===16 && e.movedFrom[10]===' '&&validDate(e.movedFrom.slice(0,10))&&validTime(e.movedFrom.slice(11)))) throw Error('Check the original date and time on event '+(i+1)+'.');
    e.sample=row.sample===true;
    return e;
  }).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)||a.title.localeCompare(b.title));
}

function when(date,time){
  const day=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
  const [hour,minute]=time.split(':');return day+' at '+(+hour%12||12)+':'+minute+(+hour>=12?' PM':' AM');
}

function announcement(e){
  const label=e.status==='Canceled'?'Canceled':e.movedFrom?'Moved':'Scheduled';
  let line=(e.sample?'[Sample] ':'')+e.title+' — '+label+'. '+when(e.date,e.time)+'.';
  if(e.place) line+=' '+e.place+'.';
  if(e.movedFrom) line+=' Originally '+when(...e.movedFrom.split(' '))+'.';
  if(e.notes) line+=' '+e.notes;
  return line;
}

export function runWorkflow(graph,events){
  const trace=[];let value=events;
  let path;
  try{path=order(graph)}catch(err){return {ok:false,error:err.message,trace}}
  for(const node of path){
    const input=value;
    try{
      if(node.type==='read') value=schedule(value);
      else if(node.type==='filter') value=value.filter(e=>node.mode==='all'||e.status==='Canceled'||(node.mode==='changed'&&e.movedFrom));
      else value=value.length?value.map(announcement).join('\n\n'):'No events match this workflow.';
      trace.push({id:node.id,step:steps[node.type],input,output:value});
    }catch(err){trace.push({id:node.id,step:steps[node.type],error:err.message});return {ok:false,error:err.message,trace}}
  }
  return {ok:true,draft:value,trace};
}
