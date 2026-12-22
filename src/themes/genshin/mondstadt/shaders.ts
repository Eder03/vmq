export const vertex = /* glsl */ `#version 300 es
in vec3 position;
in vec4 tint;
uniform mat4 modelMatrix, modelViewMatrix, projectionMatrix;
out vec3 world;
out vec4 paint;
out float distanceToEye;
void main(){
  vec4 view = modelViewMatrix * vec4(position,1.);
  world = (modelMatrix * vec4(position,1.)).xyz;
  paint = tint;
  distanceToEye = -view.z;
  gl_Position = projectionMatrix * view;
}`;

export const fragment = /* glsl */ `#version 300 es
precision highp float;
in vec3 world;
in vec4 paint;
in float distanceToEye;
uniform float lamps;
uniform bool character;
out vec4 pixel;
void main(){
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  float key=dot(n,normalize(vec3(-.5,.87,.42)));
  vec3 col;
  if(character){
    float shade = smoothstep(-.55,.03,key);
    col=paint.rgb * mix(vec3(.71,.71,.86),vec3(1.,.98,.97),shade);
    col+=.13*vec3(.44,.8,1.)*pow(1.-abs(n.z),3.);
  }else{
    col=paint.rgb*(vec3(.16,.225,.38)+vec3(.34,.48,.59)*max(0.,key));
    col+=vec3(.018,.04,.077)*smoothstep(0.,8.,abs(world.y));
    col*=.83+.17*smoothstep(.1,2.,abs(world.y));
  }
  if(paint.a>0.){
    float on=paint.a>1.5 ? lamps : 1.;
    col=mix(vec3(.083,.136,.248),paint.rgb,on);
  }
  float mist=smoothstep(17.,70.,distanceToEye);
  col=mix(col,vec3(.19,.42,.69),mist*.87);
  pixel=vec4(col,1.);
}`;

// Planar reflection with travelling capillary ripples in world coordinates.
export const water = /* glsl */ `#version 300 es
precision highp float;
in vec3 world;
uniform sampler2D reflection;
uniform vec2 resolution;
uniform float time;
out vec4 pixel;
float hash(vec2 p){return fract(sin(dot(p,vec2(27.1,83.7)))*4368.1);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  vec2 p=world.xz*vec2(1.7,9.);
  float wave=noise(p+time*.74)+noise(p*2.7-time*1.14)-1.;
  vec3 mirror=texture(reflection,uv+vec2(.022,.048)*wave).rgb;
  vec3 col=mix(vec3(.02,.13,.26),vec3(.04,.31,.48),uv.y*2.+wave*.37);
  col+=mirror*vec3(.67,.58,.47);
  col+=vec3(.36,.77,.95)*smoothstep(.59,.86,wave)*exp(-abs(uv.x-.31)*12.);
  pixel=vec4(col,1.);
}`;

export const glowVertex = /* glsl */ `#version 300 es
in vec3 position;
uniform mat4 modelViewMatrix,projectionMatrix;
uniform float height;
void main(){
  vec4 v=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=clamp(height*2.7/-v.z,4.,180.);
}`;
export const glowFragment = /* glsl */ `#version 300 es
precision mediump float;
out vec4 pixel;
void main(){
  float d=distance(gl_PointCoord,vec2(.5))*2.;
  float a=max(0.,1.-d);
  pixel=vec4(vec3(1.,.46,.12)*a*a*.61,1.);
}`;
