import { sceneColorGLSL } from './sceneColor'

export const vertexShader = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`

export const fragmentShader = `
precision highp float;

varying vec2 v_uv;
uniform sampler2D u_sky;
uniform sampler2D u_hills;
uniform sampler2D u_grass;
uniform sampler2D u_detail;
uniform vec2 u_resolution;
uniform vec2 u_textureSize;
uniform vec2 u_anchor;
uniform vec2 u_pointer;
uniform float u_time;
uniform float u_motion;
uniform float u_grassOnly;

${sceneColorGLSL}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
             mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), f.x), f.y);
}

float cloudField(vec2 p) {
  return noise(p) * 0.58 + noise(p * 2.03) * 0.28 + noise(p * 4.07) * 0.14;
}

float luminance(vec3 color) {
  return dot(color, vec3(0.2126, 0.7152, 0.0722));
}

vec2 coverUV(vec2 uv) {
  float frameAspect = u_resolution.x / u_resolution.y;
  float imageAspect = u_grassOnly > 0.5 ? u_textureSize.x / u_textureSize.y : 1672.0 / 941.0;
  vec2 scale = vec2(min(1.0, frameAspect / imageAspect), min(1.0, imageAspect / frameAspect));
  return uv * scale + (1.0 - scale) * u_anchor;
}

void main() {
  vec2 pointer = u_pointer * u_motion;
  float time = u_time * u_motion;
  // A slow camera move gives the photographed layers motion even without a
  // pointer. Keep the CMYK screen fixed while the scenery moves beneath it.
  float cameraZoom = 1.0 + (0.5 - 0.5 * cos(time * 0.26)) * 0.024;
  vec2 cameraDrift = vec2(sin(time * 0.11) * 0.004, (1.0 - cos(time * 0.09)) * 0.0016);
  vec2 sceneUV = (v_uv - 0.5) / cameraZoom + 0.5;
  vec2 uv = coverUV(sceneUV) + cameraDrift;

  float cloudBelt = smoothstep(0.25, 0.45, uv.y) * (1.0 - smoothstep(0.7, 0.9, uv.y));
  vec2 skyDrift = vec2(sin(time * 0.12) * 0.007, sin(time * 0.075) * 0.0015);
  skyDrift.x += sin(time * 0.12) * 0.008 * cloudBelt;
  vec2 depthDrift = vec2(sin(time * 0.17) * 0.0015, sin(time * 0.11) * 0.0005);
  vec2 skyUV = clamp(uv + skyDrift + pointer * 0.0012, 0.001, 0.999);
  vec2 hillUV = clamp(uv + depthDrift + pointer * 0.0025, 0.001, 0.999);
  vec2 grassUV = clamp(uv + depthDrift * 2.0 + pointer * 0.0048, 0.001, 0.999);
  vec3 sky = texture2D(u_sky, skyUV).rgb;
  vec4 hills = texture2D(u_hills, hillUV);
  vec4 grass = texture2D(u_grass, grassUV);

  // Small surface distortion suggests grass sway. Retain the original alpha
  // so the solid hill silhouette stays still, including along the skyline.
  float gust = noise(uv * vec2(8.0, 4.0) - vec2(time * 0.14, 0.0));
  float sway = sin(uv.y * 75.0 + uv.x * 19.0 - time * 1.6 + gust * 4.0);
  float wind = sway * 0.0018 * (0.65 + gust * 0.35) * smoothstep(0.55, 1.0, uv.y) * u_motion;
  grassUV = clamp(grassUV + vec2(wind, 0.0), 0.001, 0.999);
  vec4 windGrass = texture2D(u_grass, grassUV);
  grass.rgb = mix(grass.rgb, windGrass.rgb, smoothstep(0.98, 1.0, windGrass.a));

  sky = gradeSky(sky);
  hills.rgb = gradeHills(hills.rgb);

  // Local detail comes from the restored terrain and a separate fine-grass
  // material. It never overlays the sky or creates a repeating terrain shape.
  vec2 texel = 1.0 / u_textureSize;
  vec3 left = texture2D(u_grass, grassUV - vec2(texel.x, 0.0)).rgb;
  vec3 right = texture2D(u_grass, grassUV + vec2(texel.x, 0.0)).rgb;
  vec3 top = texture2D(u_grass, grassUV - vec2(0.0, texel.y)).rgb;
  vec3 bottom = texture2D(u_grass, grassUV + vec2(0.0, texel.y)).rgb;
  vec3 surrounding = (left + right + top + bottom) * 0.25;
  grass.rgb = clamp(grass.rgb + (grass.rgb - surrounding) * 0.24, 0.0, 1.0);

  vec2 detailUV = fract(grassUV * vec2(4.0, 2.25));
  vec3 material = texture2D(u_detail, detailUV).rgb;
  vec3 materialNearby = texture2D(u_detail, fract(detailUV + vec2(0.003, 0.002))).rgb;
  float microRelief = luminance(material - materialNearby);
  float foreground = smoothstep(0.5, 1.0, uv.y) * smoothstep(0.85, 1.0, grass.a);
  grass.rgb += microRelief * foreground * 0.12;
  grass.rgb = u_grassOnly > 0.5 ? gradeWorkGrass(grass.rgb) : gradeGrass(grass.rgb);

  // Estimate surface normals from image contrast and apply directional light.
  // This is image-relief shading, rather than a geometric terrain simulation.
  vec3 normal = normalize(vec3(luminance(left - right) * 3.2 + microRelief * 0.22,
                                luminance(top - bottom) * 3.2, 1.0));
  vec3 sunDirection = normalize(vec3(-0.8 + pointer.x * 0.15, -0.5 + pointer.y * 0.12, 1.1));
  float diffuse = max(0.0, dot(normal, sunDirection));
  float relief = (diffuse - 0.76) * 0.3;

  // Broad, soft shadows cross the terrain at a visible walking pace. The
  // wind and lighting freeze when reduced motion sets u_motion to zero.
  vec2 cloudUV = uv * vec2(3.3, 1.8) + vec2(time * 0.085, time * 0.018);
  float cloud = cloudField(cloudUV + vec2(3.7, 1.4));
  float sunlight = mix(0.70, 1.18, smoothstep(0.26, 0.74, cloud));
  grass.rgb *= sunlight + relief;
  grass.rgb += vec3(1.0, 0.89, 0.72) * max(relief, 0.0) * 0.16;
  hills.rgb *= mix(0.93, 1.04, smoothstep(0.26, 0.77, cloud));

  vec3 color = mix(sky, hills.rgb, hills.a);
  color = mix(color, grass.rgb, grass.a);
  // The work section renders the same moving, lit grass over its own forest
  // background. Its source alpha is preserved through the CMYK pass.
  if (u_grassOnly > 0.5) color = grass.rgb;

  // Feathered atmospheric shafts cast from the sun just beyond the left
  // edge. Terrain occludes scattering, so rays do not wash out the grass.
  float aspect = u_resolution.x / u_resolution.y;
  vec2 sunVector = (v_uv - vec2(-0.08, 0.12) - pointer * 0.014) * vec2(aspect, 1.0);
  float distanceToSun = length(sunVector);
  float angle = atan(sunVector.y, sunVector.x);
  float drift = noise(uv * 2.2 + vec2(time * 0.028, 0.0));
  float beamA = exp(-pow((angle - 0.32 - drift * 0.13) / 0.16, 2.0));
  float beamB = exp(-pow((angle - 0.89 + drift * 0.13) / 0.19, 2.0));
  float veil = mix(0.55, 1.0, cloudField(uv * vec2(5.0, 3.0) + vec2(time * 0.02, 0.0)));
  float scattering = (0.024 + (beamA + beamB * 0.65) * veil * 0.1) * exp(-distanceToSun * 1.6);
  scattering *= (1.0 - grass.a * 0.9) * (1.0 - hills.a * 0.3);
  color = mix(color, vec3(1.0, 0.89, 0.72), scattering);

  color += (hash(gl_FragCoord.xy) - 0.5) / 700.0;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), u_grassOnly > 0.5 ? grass.a : 1.0);
}
`
