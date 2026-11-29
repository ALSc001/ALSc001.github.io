import type { APIRoute } from 'astro';
import samples from '../../../../data/milk-rim.json';

export function getStaticPaths() {
  return ['en','zh'].flatMap(lang => [0,1].flatMap(pass => samples.map((sample, index) => ({
    params: {result: 'p10-'+lang+'-'+(pass?'model':'center')+'-F'+sample[0]},
    props: {lang,pass,sample,index},
  }))));
}

export const GET: APIRoute = ({props,site}) => {
  const {lang,pass,sample,index}=props;
  const view=new URL('projects/parameter-lab-milk'+(lang==='zh'?'-zh':'')+'.html',site);
  view.search=new URLSearchParams({lang,milkStep:'7',milkPass:String(pass),milkSample:String(index)}).toString();
  view.hash='milk-case';
  const body={caseId:'p10',version:1,source:'Studio B v005 · Camera D',positionMm:pass?4.115767:0,
    frame:sample[0],signedOffsetPx:sample[2+pass],medianAbsoluteOffsetPx:pass?0.129093:7.40949,view:view.href};
  return new Response(JSON.stringify(body,null,2)+'\n',{headers:{'Content-Type':'application/json'}});
};
