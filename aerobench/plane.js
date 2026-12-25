async function aircraft(canvas){
 const g=canvas.getContext("webgl2",{alpha:true,antialias:true,preserveDrawingBuffer:true})
 if(!g)throw Error('WebGL unavailable')
 const buf=await (await fetch('plane.glb')).arrayBuffer(),n=new DataView(buf).getUint32(12,true),file=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n)))
 function data(id){let a=file.accessors[id],b=file.bufferViews[a.bufferView];return new Uint8Array(buf,28+n+(b.byteOffset||0)+(a.byteOffset||0),b.byteLength)}
 const program=g.createProgram()
 function shader(type,s){let h=g.createShader(type);g.shaderSource(h,'#version 300 es\nprecision highp float;\n'+s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(program,h)}
 shader(g.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;layout(location=1) in vec3 nor;layout(location=2) in vec4 col;
 uniform vec3 angle,offset; uniform vec2 scale;out vec3 N,C;
 mat2 r(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 rot(vec3 v){v.xy=r(angle.x)*v.xy;v.yz=r(angle.y)*v.yz;v.xz=r(angle.z)*v.xz;return v;}
 void main(){vec3 p=rot(pos+offset-vec3(.405,0.,.03));gl_Position=vec4(p.xz*scale,-p.y*.45,1.);N=rot(nor);C=col.rgb;}`)
 shader(g.FRAGMENT_SHADER,`
 in vec3 N,C;out vec4 color;uniform float lime;
 void main(){vec3 n=normalize(N);float l=dot(n,normalize(vec3(-.42,.35,.88)));
 vec3 base=C;if(C.r>C.g*1.45&&C.r>.35)base=mix(vec3(1.,.16,.04),vec3(.84,1.,.18),lime);
 float shine=pow(max(0.,dot(n,normalize(vec3(-.36,.8,.53)))),25.);
 color=vec4(base*(.78+.34*l)+.28*shine+.11*pow(1.-abs(n.y),3.),1.);}`)
 g.linkProgram(program);g.useProgram(program);g.enable(g.DEPTH_TEST)
 function bind(type,id){g.bindBuffer(type,g.createBuffer());g.bufferData(type,data(id),g.STATIC_DRAW)}
 const parts=file.nodes.map(node=>{let a=file.meshes[node.mesh].primitives[0],vao=g.createVertexArray();g.bindVertexArray(vao)
 ;['POSITION','NORMAL','COLOR_0'].forEach((key,i)=>{let j=a.attributes[key],acc=file.accessors[j];bind(g.ARRAY_BUFFER,j);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i==2?4:3,acc.componentType,!!acc.normalized,0,0)})
 bind(g.ELEMENT_ARRAY_BUFFER,a.indices);return {vao,idx:file.accessors[a.indices],xyz:node.matrix?.slice(12,15)||[0,0,0],name:node.name}})
 const u=k=>g.getUniformLocation(program,k)
 return (x,y,z,s,explode,lime,separate=false)=>{
 const d=Math.min(2,devicePixelRatio),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d)
 if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
 g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform3f(u('angle'),x,y,z);g.uniform2f(u('scale'),s*2,s*2*w/h);g.uniform1f(u('lime'),lime)
 for(let {vao,idx,xyz:[a,b,c],name} of parts){g.bindVertexArray(vao)
 if(/wing|aileron/.test(name))c+=.24*explode
 if(/tail|rudder|elevator/.test(name))a+=.15*explode
 if(/aileron/.test(name))a+=.08*explode
 if(separate&&name==='elevator'){a+=.073*explode;c-=.065*explode}
 if(separate&&name==='rudder')a+=.063*explode
 if(name==='propeller')c+=.12*explode
 g.uniform3f(u('offset'),a,b,c);g.drawElements(g.TRIANGLES,idx.count,idx.componentType,0)}
 }}
