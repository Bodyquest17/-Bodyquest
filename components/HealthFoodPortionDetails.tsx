import {foodDetailNutrients} from "@/lib/healthFoodCatalog.mjs";
import {scaleFoodReferenceValue} from "@/lib/healthPortion.mjs";

const numeric = new Intl.NumberFormat("de-DE",{maximumFractionDigits:4});
function display(value:number|null,unit:string){
  if(value===null)return "–";
  return value>0&&value<0.0001?"< 0,0001 "+unit:numeric.format(value)+" "+unit;
}

export function HealthFoodPortionDetails({values,grams}:{values:readonly (number|null)[];grams?:number}){
  const rows=foodDetailNutrients.flatMap(([label,unit], i)=>{
    const value=values[i];
    return typeof value==="number"&&Number.isFinite(value)&&value>=0?[{label,unit,value}]:[];
  });
  if(!rows.length)return null;

  return <details className="rounded-lg border border-accent/20 p-2.5" data-bodyquest-food-pro-details>
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Weitere Nährwerte</summary>
    <table className="w-full table-fixed text-xs text-muted" data-bodyquest-food-portion-details>
      <caption className="sr-only">Nährstoffvergleich zwischen 100 Gramm und deiner Portion</caption>
      <colgroup><col/><col className="w-[28%]"/><col className="w-[34%]"/></colgroup>
      <thead>
        <tr className="border-b border-accent/20">
          <th scope="col" className="py-1 pe-1 text-start">Nährstoff</th>
          <th scope="col" className="py-1 text-end">Pro 100 g</th>
          <th scope="col" className="break-words py-1 ps-1 text-end text-accent" data-bodyquest-portion-weight>{grams===undefined?"Deine Portion":`Für ${numeric.format(grams)} g`}</th>
        </tr>
      </thead>
      <tbody>{rows.map(({label,unit,value})=><tr key={label} className="border-b border-accent/10">
        <th scope="row" className="break-words py-1.5 pe-1 text-start font-normal">{label}</th>
        <td className="break-words py-1.5 text-end tabular-nums">{display(value,unit)}</td>
        <td className="break-words py-1.5 ps-1 text-end font-semibold tabular-nums text-accent">{display(scaleFoodReferenceValue(value,grams),unit)}</td>
      </tr>)}</tbody>
    </table>
    {grams===undefined&&<p className="pt-2 text-xs text-muted">Gib eine gültige Grammzahl ein, um die Portionswerte zu berechnen.</p>}
    <p className="pt-2 text-xs text-muted">Durchschnittswerte für den essbaren Anteil. Fehlende Angaben sind keine Nullwerte.</p>
  </details>;
}
