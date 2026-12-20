(function(C){
  "use strict";
  // The frontal reference's lid, lashes and iris are separate editable curves.
  // Reflect coordinates, not the SVG group, so handles stay in canvas space.
  const ink="#19171b", axis=204;
  const aperture="M95 211 C111 198 121 196 140 198 C157 200 168 207 177 217 C170 230 156 238 139 239 C121 239 108 230 95 211 Z";
  const upper="M82 201 Q91 204 100 201 L95 195 Q105 198 112 195 C124 190 145 192 157 199 Q169 204 177 213 L181 221 Q171 214 166 213 L177 225 Q163 210 151 208 C133 202 112 203 101 211 Q103 220 110 226 Q97 220 91 211 L85 210 L91 206 Z";
  const lower="M108 231 C117 235 127 237 139 237 C152 237 166 232 173 224 C166 234 151 239 139 240 C127 240 116 237 108 231 Z";
  const lowerLashes="M113 233 L106 232 Q109 235 119 237 Z M120 236 L116 239 Q122 239 125 237 Z";
  const fold="M97 194 C110 185 136 182 159 192 C135 185 112 190 104 195 Z";
  const closed="M88 207 C110 221 152 229 176 211 C160 231 122 231 102 219 L94 222 L99 215 Z";
  const reflect=d=>{
    let i=0;
    return d.replace(/-?\d+(?:\.\d+)?/g,n=>String(i++%2?Number(n):2*axis-Number(n)));
  };
  const path=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
  const oval=(x,y,a,b,fill,edge="")=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+fill+'"'+edge+'/>';
  C.fichaParts.eyes=s=>{
    const dx={left:-6,right:6}[s.gaze]||0;
    const dy={up:-4,down:5}[s.gaze]||0;
    return [false,true].map((right,i)=>{
      const p=d=>right?reflect(d):d;
      if(s.eyesClosed)return path(p(fold),ink)+path(p(closed),ink);
      const x=(right?2*axis-139:139)+dx, y=213+dy;
      const clip="styled-eye-"+i;
      return '<defs><clipPath id="'+clip+'">'+path(p(aperture),"#fff")+'</clipPath></defs>'
        +path(p(aperture),"#fff")
        +'<g clip-path="url(#'+clip+')">'
        +oval(x,y,18.5,24,"url(#irisGrad)",' stroke="'+ink+'" stroke-width="1.8"')
        +oval(x,y-2,8.1,13.3,ink)
        +oval(x,y+16,11.2,3.5,"#fff",' opacity=".23"')
        +oval(x-7,y-4.5,4.1,4.2,"#fff")
        +oval(x+7.8,y-5.2,4.5,2.4,"#fff",' opacity=".78"')
        +'</g>'+path(p(lower),ink)+path(p(lowerLashes),ink)+path(p(upper),ink)+path(p(fold),ink);
    }).join("");
  };
})(globalThis.SVGCharacter);
