// Original 66,000-dot shader pipeline retained.
// Added gentle automatic head rotation and bounded
// cursor-responsive particle displacement.

export const BUST_VERT = /* glsl */ `
attribute vec3 aNormal;
attribute float aRand;
attribute float aPart;
attribute vec2 aShade;

uniform float uTime;
uniform float uAssemble;
uniform float uSize;
uniform float uGlint;
uniform float uShine;

uniform vec2 uHead;
uniform vec3 uLight;

uniform vec2 uRingCenter;
uniform float uRingRadius;

uniform vec3 uInk;
uniform vec3 uBlue;
uniform vec3 uCream;

varying vec3 vColor;
varying float vAlpha;

mat3 rotY(float a) {
  float c = cos(a);
  float s = sin(a);

  return mat3(
    c, 0., -s,
    0., 1., 0.,
    s, 0., c
  );
}

mat3 rotX(float a) {
  float c = cos(a);
  float s = sin(a);

  return mat3(
    1., 0., 0.,
    0., c, s,
    0., -s, c
  );
}

void main() {

  vec3 home = position;
  vec3 homeNormal = aNormal;

  float head = smoothstep(
    -1.3,
    -0.6,
    home.y
  );

  /*
    AUTOMATIC HEAD ROTATION

    The particle portrait gently turns
    from side to side even when idle.

    Existing mouse movement is combined
    with this continuous motion.
  */

  float slowTurn =
    sin(uTime * 0.38) * 0.17;

  float yaw =
    clamp(
      uHead.x,
      -0.40,
      0.40
    ) * 0.62 + slowTurn;

  float pitch =
    clamp(
      uHead.y,
      -0.25,
      0.25
    ) * 0.55;

  mat3 headRot =
    rotY(
      yaw * (0.30 + 0.70 * head)
    ) *
    rotX(
      pitch * head
    );

  vec3 pivot =
    vec3(0., -1., 0.);

  vec3 turnedHome =
    headRot * (home - pivot) + pivot;

  vec3 turnedNormal =
    headRot * homeNormal;

  /*
    ORIGINAL BREATHING ANIMATION
  */

  vec3 breathing =
    turnedNormal *
    sin(
      uTime * 1.4 +
      aRand * 60.
    ) * 0.006;

  float r2 = fract(
    sin(aRand * 91.7) *
    43758.5453
  );

  /*
    ORIGINAL PARTICLE ASSEMBLY
  */

  float t = clamp(
    (uAssemble - aRand * 0.45) / 0.55,
    0.,
    1.
  );

  float e =
    (t < 0.5)
      ? 4. * t * t * t
      : 1. - pow(
          -2. * t + 2.,
          3.
        ) / 2.;

  float angle =
    aRand * 6.28318530718;

  float radius =
    uRingRadius *
    (
      1. +
      (r2 - 0.5) * 0.06
    );

  vec3 start = vec3(
    uRingCenter.x +
      cos(angle) * radius,

    uRingCenter.y +
      sin(angle) * radius,

    0.
  );

  vec3 arc = vec3(
    sin(
      aRand * 40. +
      uTime * 0.3
    ),

    cos(
      aRand * 31.
    ),

    0.9 + r2 * 1.4
  ) *
  sin(e * 3.14159265) *
  0.45;

  vec3 pos =
    mix(
      start,
      turnedHome,
      e
    ) +
    arc +
    breathing * e;

  /*
    SUBTLE CURSOR PARTICLE ATTRACTION

    Uses the existing animated uLight vector.

    Displacement happens in the vertex shader,
    avoiding expensive JavaScript calculations
    for all 66,000 particles.
  */

  vec2 pull =
    uLight.xy - pos.xy;

  float proximity =
    exp(
      -dot(
        pull,
        pull
      ) * 1.7
    );

  pos.xy +=
    pull *
    proximity *
    0.012 *
    e;

  /*
    ORIGINAL LIGHTING
  */

  vec3 toLight =
    uLight - pos;

  float lightDist =
    length(toLight);

  vec3 toLightDir =
    toLight /
    max(
      lightDist,
      0.0001
    );

  float lit =
    max(
      dot(
        turnedNormal,
        toLightDir
      ),
      0.
    ) /
    (
      1. +
      lightDist *
      lightDist *
      0.32
    );

  vec3 keyDir =
    normalize(
      vec3(
        -0.5,
        0.6,
        0.7
      )
    );

  float key =
    max(
      dot(
        turnedNormal,
        keyDir
      ),
      0.
    );

  vec3 viewNormal =
    (
      viewMatrix *
      vec4(
        turnedNormal,
        0.
      )
    ).xyz;

  float facing =
    viewNormal.z;

  float rim =
    pow(
      1. - abs(facing),
      3.
    );

  float b =
    0.3 +
    key * 0.22 +
    lit * 1.5 +
    rim * 0.14;

  b *= mix(
    0.55,
    1.,
    smoothstep(
      -0.3,
      0.25,
      facing
    )
  );

  float ridge =
    aShade.x;

  float thin =
    aShade.y;

  b *=
    (ridge > 0.)
      ? (
          1. +
          ridge * 0.7
        )
      : (
          1. +
          ridge * 0.5
        );

  b +=
    thin *
    (
      0.26 +
      key * 0.3
    );

  /*
    ORIGINAL VISOR AND CHIP SHADING
  */

  if (
    aPart > 0.5 &&
    aPart < 1.5
  ) {
    b *= 0.9;
  } else if (
    aPart > 1.5 &&
    aPart < 2.5
  ) {
    b *= 0.78;
  } else if (
    aPart > 2.5
  ) {
    b *= 0.78 * 0.7;
  }

  b *=
    0.7 +
    r2 * 0.5;

  /*
    ORIGINAL GLINT ANIMATION
  */

  float glint = 0.;

  if (aPart > 0.5) {
    glint = smoothstep(
      0.09,
      0.,
      abs(
        home.x - uGlint
      )
    );

    b +=
      glint * 1.2;
  }

  /*
    ORIGINAL SHINE ANIMATION
  */

  float band =
    turnedHome.y -
    turnedHome.x * 0.5 -
    uShine;

  float shine =
    exp(
      -band *
      band *
      4.
    );

  b +=
    shine * 1.3;

  vAlpha =
    mix(
      0.75,
      1.,
      e
    );

  float viewDepth =
    -(
      viewMatrix *
      vec4(
        pos,
        1.
      )
    ).z;

  gl_PointSize =
    uSize *
    (
      0.45 +
      r2 * r2 * 1.3
    ) *
    (
      1. +
      shine * 0.6
    ) /
    max(
      viewDepth,
      0.01
    );

  gl_Position =
    projectionMatrix *
    viewMatrix *
    vec4(
      pos,
      1.
    );

  vec3 ink =
    uInk;

  ink = mix(
    ink,
    uCream,
    shine * 0.6
  );

  if (aPart > 2.5) {
    ink = mix(
      ink,
      uBlue,
      0.6
    );
  }

  ink = mix(
    ink,
    uBlue,
    glint * 0.7
  );

  vColor =
    ink * b;
}
`;

export const BUST_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;

  float r2 = dot(c, c);

  if (r2 > 0.25) {
    discard;
  }

  float alpha =
    exp(-16. * r2) *
    vAlpha;

  gl_FragColor =
    vec4(vColor, alpha);
}
`;

export const LIGHT_VERT = /* glsl */ `
uniform float uSize;
uniform float uOn;

varying float vOn;

void main() {
  vOn = uOn;

  vec4 mv =
    viewMatrix *
    vec4(position, 1.);

  gl_PointSize =
    uSize *
    uOn /
    max(-mv.z, 0.001);

  gl_Position =
    projectionMatrix * mv;
}
`;

export const LIGHT_FRAG = /* glsl */ `
varying float vOn;

void main() {
  vec2 c = gl_PointCoord - 0.5;

  float r = length(c) * 2.;

  float core =
    smoothstep(
      0.14,
      0.08,
      r
    );

  float glow =
    exp(-4. * r) * 0.45 +
    exp(-12. * r) * 0.7;

  float a =
    (core + glow) * vOn;

  gl_FragColor =
    vec4(vec3(1.) * a, a);
}
`;

export const DUST_VERT = /* glsl */ `
attribute float aRand;

uniform float uTime;
uniform float uSize;
uniform float uOn;
uniform vec3 uInk;

varying float vBright;

void main() {
  vec3 pos = position;

  pos.y = mod(
    pos.y +
    uTime *
    (
      0.03 +
      aRand * 0.05
    ) +
    6.,
    12.
  ) - 6.;

  pos.x +=
    sin(
      uTime * 0.2 +
      aRand * 40.
    ) * 0.15;

  vec4 mv =
    viewMatrix *
    vec4(pos, 1.);

  gl_PointSize =
    uSize *
    (
      0.5 +
      aRand
    ) /
    max(
      -mv.z,
      0.001
    );

  gl_Position =
    projectionMatrix * mv;

  vBright =
    (
      0.1 +
      aRand * 0.18
    ) * uOn;
}
`;

export const DUST_FRAG = /* glsl */ `
uniform vec3 uInk;

varying float vBright;

void main() {
  vec2 c = gl_PointCoord - 0.5;

  float r2 = dot(c, c);

  if (r2 > 0.25) {
    discard;
  }

  float a =
    exp(
      -16. * r2
    ) * vBright;

  gl_FragColor =
    vec4(
      uInk * a,
      a
    );
}
`;