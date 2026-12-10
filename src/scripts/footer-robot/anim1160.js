// 侦 F1160 behaviour on the real rig (AdvancedSkeleton deformation bones, rest pose = shot frame 280, rifle in both hands).
// Every frame starts from the rest pose and is built in this order:
//   feet (planted on the ground, stepping by a planner) -> pelvis bob/sway/turn -> spine lean and chest twist ->
//   rifle (a carry pose or aimed at a target) -> two-bone IK puts both hands on the rifle -> head look -> leg IK to the feet.
// The body travels along the direction it faces, in its own ground frame. On the page only x is shown (orthographic
// camera), so a planted foot keeps its screen position exactly: no sliding, whatever the speed or turn.
// The laser leaves the real muzzle along the real barrel (both read from the rifle meshes at rest).
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, smooth = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x));
const Y = V(0, 1, 0);
const Z = V(0, 0, 1);
const beat = (t, in0, in1, out0, out1) => smooth((t - in0) / (in1 - in0)) - smooth((t - out0) / (out1 - out0));
const GREETING_SECONDS = 2.2;
const rotY = (v, a) => v.clone().applyAxisAngle(Y, a);
const arc0 = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
const dirOf = (theta, pitch) => V(Math.sin(theta) * Math.cos(pitch), Math.sin(pitch), Math.cos(theta) * Math.cos(pitch));
class Spring {
  constructor(x = 0, k = 60) { this.x = x; this.v = 0; this.to = x; this.k = k; this.d = 2 * Math.sqrt(k); }
  step(dt) { for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += (this.k * (this.to - this.x) - this.d * this.v) * h; this.x += this.v * h; } return this.x; }
}
// x held between lo and hi, the corners rounded over +-k (value and slope continuous)
const softLim = (x, lo, hi, k) => {
  if (x < lo + k) x = x < lo - k ? lo : x + (lo + k - x) ** 2 / (4 * k);
  if (x > hi - k) x = x > hi + k ? hi : x - (x - hi + k) ** 2 / (4 * k);
  return x;
};
// one exact step of a critically damped spring (any stiffness is stable at any frame rate): [x, v] after h seconds
const cdStep = (x, v, to, w, h) => { const e = x - to, j = (v + w * e) * h, q = Math.exp(-w * h); return [to + (e + j) * q, (v - w * j) * q]; };
class Spring3 {
  constructor(v, k) { this.s = [new Spring(v.x, k), new Spring(v.y, k), new Spring(v.z, k)]; }
  set(v) { this.s[0].to = v.x; this.s[1].to = v.y; this.s[2].to = v.z; }
  step(dt) { return V(this.s[0].step(dt), this.s[1].step(dt), this.s[2].step(dt)); }
}

// Gait tables measured from Mixamo motion capture ("Rifle Walk", "Rifle Crouch Walk"), by mxtable.py.
// Lengths are fractions of the leg length, angles in radians. Phase 0 = the right foot leaves the floor.
// swing (u = 0 toe-off .. 1 heel down): e = share of the step covered, lat = out from the body, lift = ankle
// height above the foot model (toe or heel pivot), pitch = foot pitch (+ heel up). stance: pitch from heel strike to toe-off.
// body (over the cycle): hy = hip height above the ankle line; sway, pelvis pp/py/pr and chest cp/cy/cr about their means.
const GAIT = {
  walk: {"land":0.3511,"cyc":1.3,"v":1.3443,"sw":0.5256,"l0":0.4872,"ankleH":0.0982,"ltoe":0.1204,"swing":{"e":[0.0,0.012,0.068,0.135,0.195,0.26,0.346,0.453,0.567,0.682,0.792,0.889,0.958,0.99,0.997,1.0,1.0],"lat":[0.0,0.002,0.007,0.014,0.025,0.039,0.048,0.052,0.047,0.036,0.026,0.019,0.013,0.009,0.004,0.001,0.0],"lift":[0.0,0.0219,0.0689,0.1158,0.1298,0.1187,0.0956,0.0716,0.0535,0.0524,0.0494,0.0503,0.0512,0.0382,0.0181,0.0061,0.0],"pitch":[0.565,0.785,0.634,0.538,0.646,0.768,0.737,0.532,0.304,0.09,-0.127,-0.359,-0.516,-0.53,-0.401,-0.253,-0.108]},"stance":[-0.108,-0.024,-0.003,-0.002,-0.001,-0.001,-0.001,-0.001,-0.001,-0.001,0.001,0.003,0.022,0.066,0.148,0.302,0.565],"body":{"hy":[0.919,0.912,0.917,0.932,0.951,0.962,0.965,0.962,0.953,0.94,0.927,0.921,0.924,0.932,0.941,0.948,0.961,0.974,0.982,0.982,0.976,0.963,0.948,0.933,0.919],"sway":[0.001,0.012,0.022,0.028,0.03,0.03,0.029,0.027,0.025,0.022,0.017,0.008,-0.002,-0.011,-0.019,-0.027,-0.032,-0.034,-0.03,-0.027,-0.024,-0.021,-0.015,-0.007,0.001],"pp":[0.022,0.018,0.009,0.0,-0.009,-0.007,-0.001,0.006,0.013,0.015,0.017,0.012,-0.001,-0.014,-0.025,-0.034,-0.034,-0.024,-0.015,-0.002,0.006,0.011,0.016,0.02,0.022],"py":[-0.104,-0.112,-0.107,-0.091,-0.065,-0.032,-0.002,0.015,0.027,0.047,0.076,0.1,0.11,0.109,0.1,0.087,0.059,0.026,0.002,-0.012,-0.027,-0.049,-0.069,-0.087,-0.104],"pr":[0.028,0.046,0.059,0.059,0.044,0.027,0.01,0.001,0.0,0.007,0.009,-0.006,-0.025,-0.038,-0.044,-0.055,-0.051,-0.038,-0.021,-0.01,-0.006,-0.007,0.0,0.01,0.028],"cp":[-0.023,-0.019,-0.013,-0.01,-0.007,-0.001,0.007,0.013,0.014,0.003,-0.004,-0.007,-0.007,-0.004,-0.0,0.005,0.013,0.02,0.023,0.023,0.015,-0.004,-0.015,-0.02,-0.023],"cy":[0.057,0.051,0.034,0.018,-0.001,-0.02,-0.029,-0.026,-0.032,-0.034,-0.027,-0.025,-0.026,-0.024,-0.018,-0.011,-0.007,-0.003,0.001,0.006,0.009,0.021,0.037,0.051,0.057],"cr":[-0.023,-0.029,-0.025,-0.018,-0.008,-0.001,0.005,0.006,0.007,0.009,0.014,0.022,0.026,0.026,0.023,0.018,0.009,-0.002,-0.004,-0.007,-0.009,-0.01,-0.012,-0.016,-0.023]}},
  sneak: {"land":0.4281,"cyc":1.9667,"v":0.6873,"sw":0.4153,"l0":0.5085,"ankleH":0.0982,"ltoe":0.1204,"swing":{"e":[0.0,0.011,0.034,0.066,0.106,0.17,0.252,0.339,0.44,0.561,0.679,0.779,0.862,0.928,0.97,0.988,1.0],"lat":[0.0,0.011,0.026,0.039,0.047,0.053,0.058,0.063,0.065,0.066,0.062,0.054,0.044,0.033,0.021,0.01,0.0],"lift":[0.0,0.0079,0.0219,0.0368,0.0497,0.0557,0.0536,0.0456,0.0355,0.0304,0.0234,0.0243,0.0272,0.0232,0.0141,0.0051,0.0],"pitch":[0.369,0.563,0.687,0.767,0.838,0.79,0.669,0.578,0.482,0.27,0.079,-0.069,-0.186,-0.274,-0.313,-0.272,-0.196]},"stance":[-0.196,-0.085,-0.04,-0.007,-0.001,-0.001,-0.001,-0.001,0.0,0.002,0.004,0.006,0.014,0.034,0.063,0.153,0.369],"body":{"hy":[0.811,0.814,0.819,0.827,0.836,0.845,0.851,0.85,0.844,0.835,0.827,0.825,0.822,0.824,0.834,0.845,0.857,0.863,0.859,0.847,0.834,0.821,0.814,0.811,0.811],"sway":[0.002,0.01,0.016,0.02,0.024,0.026,0.025,0.023,0.021,0.017,0.013,0.007,0.0,-0.006,-0.009,-0.012,-0.016,-0.024,-0.028,-0.029,-0.028,-0.025,-0.017,-0.008,0.002],"pp":[-0.017,-0.015,-0.009,-0.002,0.006,0.017,0.029,0.034,0.03,0.021,0.012,0.003,-0.005,-0.011,-0.012,-0.01,-0.007,-0.004,-0.004,-0.006,-0.008,-0.011,-0.014,-0.016,-0.017],"py":[-0.059,-0.08,-0.098,-0.109,-0.113,-0.097,-0.058,-0.025,-0.002,0.02,0.041,0.06,0.076,0.084,0.078,0.063,0.047,0.05,0.051,0.046,0.036,0.022,-0.001,-0.029,-0.059],"pr":[0.034,0.022,0.005,-0.015,-0.033,-0.04,-0.035,-0.036,-0.036,-0.034,-0.027,-0.025,-0.026,-0.022,-0.014,-0.006,0.005,0.021,0.034,0.043,0.047,0.049,0.046,0.041,0.034],"cp":[-0.025,-0.017,-0.009,-0.001,0.007,0.015,0.021,0.023,0.02,0.015,0.009,0.006,0.004,0.003,0.004,0.007,0.01,0.012,0.007,-0.005,-0.018,-0.029,-0.031,-0.029,-0.025],"cy":[0.002,-0.012,-0.026,-0.038,-0.048,-0.05,-0.043,-0.036,-0.028,-0.019,-0.012,-0.007,-0.004,0.001,0.009,0.019,0.029,0.041,0.046,0.047,0.045,0.04,0.03,0.016,0.002],"cr":[0.005,0.007,0.007,0.007,0.005,0.002,-0.003,-0.005,-0.005,-0.002,0.001,0.004,0.008,0.01,0.007,0.003,-0.002,-0.01,-0.013,-0.013,-0.009,-0.005,-0.001,0.002,0.005]}},
};
// Taking a knee, measured from Mixamo motion capture ("Rifle Stand To Kneel", "Rifle Kneel Idle", "Rifle Kneel To Stand"),
// by mxclip.py, at 15 fps. Each row (positions relative to the planted left foot, / leg length; angles in rad):
// hip centre x y z, right ankle x y z, left lift, left pitch, right knee x y z, left knee x y z,
// pelvis pitch yaw roll and chest (relative to the pelvis) pitch yaw roll, both from the standing start.
const KNEEL = {"down":[[-0.203,1.068,-0.14,-0.291,0.098,-0.286,-0.0,0.0,-0.32,0.566,-0.107,-0.05,0.597,-0.002,-0.0,0.0,0.0,-0.0,0.0,-0.0],[-0.179,1.064,-0.146,-0.274,0.117,-0.346,-0.0,-0.0,-0.317,0.566,-0.129,-0.035,0.597,0.03,0.062,-0.064,-0.05,0.036,-0.051,0.026],[-0.156,1.06,-0.152,-0.257,0.136,-0.411,-0.0,-0.0,-0.31,0.568,-0.162,-0.019,0.596,0.051,0.121,-0.13,-0.103,0.074,-0.1,0.047],[-0.134,1.054,-0.161,-0.229,0.16,-0.493,-0.0,0.0,-0.294,0.566,-0.207,-0.01,0.595,0.066,0.172,-0.175,-0.144,0.125,-0.15,0.052],[-0.118,1.033,-0.182,-0.194,0.189,-0.587,-0.0,-0.0,-0.277,0.547,-0.247,-0.013,0.592,0.084,0.207,-0.182,-0.153,0.178,-0.2,0.032],[-0.113,0.982,-0.221,-0.181,0.204,-0.659,-0.0,0.0,-0.283,0.495,-0.265,-0.021,0.587,0.109,0.222,-0.163,-0.134,0.217,-0.24,-0.004],[-0.111,0.924,-0.264,-0.181,0.202,-0.703,-0.0,-0.0,-0.293,0.436,-0.274,-0.026,0.583,0.122,0.23,-0.142,-0.109,0.251,-0.277,-0.043],[-0.113,0.846,-0.301,-0.183,0.193,-0.719,-0.0,-0.0,-0.311,0.363,-0.266,-0.03,0.579,0.138,0.232,-0.131,-0.087,0.278,-0.301,-0.074],[-0.116,0.755,-0.334,-0.187,0.19,-0.711,-0.0,0.0,-0.332,0.284,-0.241,-0.034,0.575,0.149,0.231,-0.127,-0.069,0.303,-0.319,-0.1],[-0.12,0.659,-0.362,-0.193,0.191,-0.69,-0.0,-0.0,-0.354,0.208,-0.216,-0.036,0.576,0.147,0.228,-0.128,-0.053,0.325,-0.333,-0.124],[-0.125,0.581,-0.385,-0.198,0.19,-0.668,-0.0,-0.0,-0.376,0.15,-0.201,-0.037,0.58,0.131,0.224,-0.132,-0.039,0.345,-0.344,-0.144],[-0.129,0.509,-0.397,-0.202,0.188,-0.65,-0.0,0.0,-0.403,0.093,-0.201,-0.036,0.584,0.115,0.219,-0.139,-0.032,0.363,-0.353,-0.162],[-0.132,0.438,-0.404,-0.206,0.186,-0.631,-0.0,-0.0,-0.43,0.033,-0.21,-0.041,0.589,0.093,0.215,-0.148,-0.026,0.373,-0.352,-0.17],[-0.135,0.387,-0.409,-0.21,0.183,-0.612,-0.0,-0.0,-0.447,-0.012,-0.216,-0.051,0.592,0.069,0.21,-0.157,-0.022,0.38,-0.354,-0.177],[-0.138,0.363,-0.408,-0.213,0.18,-0.592,-0.0,0.0,-0.459,-0.026,-0.207,-0.055,0.593,0.059,0.206,-0.159,-0.017,0.386,-0.361,-0.182]],"idle":[[-0.139,0.363,-0.408,-0.213,0.18,-0.592,-0.0,0.0,-0.459,-0.026,-0.207,-0.056,0.592,0.059,0.206,-0.159,-0.017,0.386,-0.361,-0.182],[-0.139,0.363,-0.408,-0.214,0.18,-0.592,-0.0,0.0,-0.459,-0.026,-0.207,-0.056,0.592,0.059,0.205,-0.159,-0.017,0.387,-0.361,-0.182],[-0.139,0.363,-0.408,-0.214,0.18,-0.592,-0.0,0.0,-0.459,-0.026,-0.207,-0.057,0.592,0.059,0.205,-0.159,-0.017,0.387,-0.36,-0.183],[-0.139,0.363,-0.408,-0.214,0.181,-0.592,-0.0,-0.0,-0.459,-0.026,-0.207,-0.058,0.592,0.058,0.204,-0.159,-0.017,0.388,-0.36,-0.183],[-0.14,0.364,-0.409,-0.215,0.181,-0.592,-0.0,-0.0,-0.46,-0.025,-0.207,-0.059,0.592,0.058,0.203,-0.159,-0.017,0.389,-0.36,-0.183],[-0.14,0.364,-0.409,-0.215,0.181,-0.592,-0.0,-0.0,-0.46,-0.025,-0.207,-0.06,0.592,0.058,0.203,-0.159,-0.016,0.39,-0.36,-0.183],[-0.14,0.364,-0.409,-0.215,0.181,-0.592,-0.0,-0.0,-0.46,-0.025,-0.207,-0.061,0.592,0.058,0.202,-0.159,-0.016,0.391,-0.36,-0.183],[-0.14,0.364,-0.409,-0.216,0.181,-0.592,-0.0,-0.0,-0.461,-0.025,-0.207,-0.062,0.592,0.058,0.201,-0.16,-0.016,0.392,-0.359,-0.183],[-0.141,0.364,-0.41,-0.216,0.181,-0.592,-0.0,-0.0,-0.461,-0.025,-0.207,-0.063,0.592,0.058,0.201,-0.16,-0.016,0.392,-0.36,-0.184],[-0.141,0.364,-0.41,-0.216,0.181,-0.592,0.0,-0.0,-0.461,-0.024,-0.207,-0.063,0.592,0.058,0.2,-0.16,-0.016,0.393,-0.359,-0.184],[-0.141,0.364,-0.41,-0.216,0.181,-0.592,0.0,-0.0,-0.461,-0.024,-0.207,-0.064,0.592,0.057,0.2,-0.16,-0.015,0.394,-0.359,-0.184],[-0.141,0.364,-0.41,-0.217,0.181,-0.592,0.0,-0.0,-0.462,-0.024,-0.207,-0.064,0.592,0.057,0.199,-0.16,-0.015,0.394,-0.359,-0.184],[-0.141,0.364,-0.41,-0.217,0.181,-0.592,0.0,-0.0,-0.462,-0.024,-0.207,-0.065,0.592,0.057,0.199,-0.16,-0.015,0.395,-0.359,-0.184],[-0.141,0.364,-0.41,-0.217,0.182,-0.592,0.0,-0.0,-0.462,-0.024,-0.207,-0.065,0.592,0.058,0.2,-0.16,-0.015,0.395,-0.359,-0.184],[-0.141,0.364,-0.409,-0.217,0.182,-0.592,0.0,0.0,-0.462,-0.024,-0.207,-0.064,0.592,0.058,0.201,-0.16,-0.015,0.395,-0.36,-0.183],[-0.14,0.364,-0.409,-0.216,0.181,-0.592,0.0,0.0,-0.462,-0.024,-0.207,-0.063,0.592,0.058,0.202,-0.159,-0.015,0.394,-0.36,-0.183],[-0.14,0.364,-0.409,-0.216,0.181,-0.592,0.0,0.0,-0.462,-0.024,-0.207,-0.063,0.592,0.058,0.203,-0.159,-0.015,0.394,-0.36,-0.183],[-0.14,0.364,-0.409,-0.216,0.181,-0.592,0.0,0.0,-0.461,-0.024,-0.207,-0.062,0.592,0.058,0.204,-0.158,-0.015,0.393,-0.361,-0.183],[-0.139,0.364,-0.409,-0.215,0.181,-0.592,0.0,0.0,-0.461,-0.024,-0.207,-0.061,0.592,0.058,0.205,-0.157,-0.015,0.39,-0.362,-0.183],[-0.139,0.364,-0.409,-0.215,0.181,-0.592,0.0,-0.0,-0.46,-0.025,-0.207,-0.06,0.592,0.058,0.205,-0.158,-0.015,0.39,-0.362,-0.183],[-0.139,0.363,-0.408,-0.214,0.181,-0.592,0.0,0.0,-0.46,-0.025,-0.207,-0.059,0.592,0.058,0.204,-0.159,-0.017,0.391,-0.36,-0.183],[-0.138,0.363,-0.408,-0.214,0.18,-0.592,0.0,-0.0,-0.459,-0.025,-0.207,-0.058,0.592,0.058,0.205,-0.158,-0.017,0.389,-0.362,-0.183],[-0.138,0.363,-0.408,-0.214,0.18,-0.592,-0.0,0.0,-0.459,-0.025,-0.207,-0.057,0.592,0.058,0.205,-0.158,-0.017,0.388,-0.363,-0.183],[-0.138,0.363,-0.408,-0.214,0.18,-0.592,-0.0,-0.0,-0.459,-0.025,-0.207,-0.056,0.592,0.059,0.205,-0.159,-0.018,0.388,-0.362,-0.183],[-0.138,0.363,-0.408,-0.213,0.18,-0.592,-0.0,-0.0,-0.459,-0.026,-0.207,-0.055,0.593,0.059,0.206,-0.159,-0.018,0.387,-0.361,-0.182],[-0.138,0.363,-0.408,-0.213,0.18,-0.592,-0.0,-0.0,-0.459,-0.026,-0.207,-0.055,0.593,0.059,0.206,-0.159,-0.018,0.386,-0.361,-0.182]],"up":[[-0.139,0.363,-0.408,-0.213,0.18,-0.592,-0.0,-0.0,-0.459,-0.026,-0.207,-0.056,0.592,0.059,0.206,-0.159,-0.017,0.386,-0.361,-0.182],[-0.133,0.362,-0.394,-0.214,0.18,-0.593,-0.0,-0.0,-0.474,-0.023,-0.216,-0.031,0.593,0.071,0.184,-0.174,-0.056,0.402,-0.329,-0.13],[-0.127,0.364,-0.379,-0.215,0.182,-0.593,-0.0,0.0,-0.49,-0.012,-0.222,-0.01,0.591,0.087,0.163,-0.187,-0.093,0.413,-0.301,-0.079],[-0.118,0.377,-0.355,-0.215,0.182,-0.594,-0.0,0.0,-0.492,0.001,-0.217,-0.008,0.584,0.12,0.153,-0.184,-0.101,0.396,-0.29,-0.065],[-0.101,0.416,-0.319,-0.213,0.183,-0.6,-0.0,0.0,-0.464,0.022,-0.197,-0.019,0.566,0.177,0.157,-0.156,-0.069,0.344,-0.299,-0.099],[-0.089,0.478,-0.286,-0.205,0.183,-0.62,-0.0,-0.0,-0.407,0.046,-0.183,-0.029,0.545,0.225,0.165,-0.119,-0.029,0.283,-0.311,-0.14],[-0.085,0.548,-0.255,-0.2,0.182,-0.638,-0.0,0.0,-0.365,0.09,-0.174,-0.028,0.528,0.256,0.167,-0.083,-0.011,0.235,-0.309,-0.16],[-0.083,0.622,-0.225,-0.195,0.18,-0.655,-0.0,-0.0,-0.336,0.149,-0.175,-0.025,0.518,0.272,0.164,-0.052,-0.02,0.199,-0.289,-0.155],[-0.083,0.698,-0.201,-0.193,0.174,-0.675,-0.0,-0.0,-0.31,0.215,-0.19,-0.025,0.519,0.271,0.16,-0.026,-0.035,0.169,-0.256,-0.139],[-0.085,0.774,-0.186,-0.194,0.167,-0.696,-0.0,-0.0,-0.291,0.287,-0.219,-0.022,0.529,0.254,0.152,-0.01,-0.049,0.146,-0.211,-0.111],[-0.088,0.846,-0.172,-0.195,0.164,-0.705,-0.0,-0.0,-0.273,0.361,-0.251,-0.018,0.543,0.229,0.142,0.002,-0.058,0.127,-0.161,-0.081],[-0.094,0.914,-0.164,-0.204,0.177,-0.676,-0.0,-0.0,-0.27,0.428,-0.248,-0.017,0.56,0.193,0.128,0.006,-0.057,0.115,-0.105,-0.047],[-0.104,0.97,-0.16,-0.224,0.202,-0.609,-0.0,0.0,-0.291,0.48,-0.197,-0.019,0.576,0.15,0.112,0.006,-0.047,0.099,-0.065,-0.028],[-0.119,1.015,-0.156,-0.246,0.219,-0.529,-0.0,-0.0,-0.315,0.525,-0.139,-0.022,0.588,0.103,0.095,0.003,-0.033,0.079,-0.036,-0.018],[-0.143,1.038,-0.151,-0.262,0.205,-0.459,-0.0,-0.0,-0.33,0.547,-0.099,-0.031,0.593,0.072,0.077,0.0,-0.019,0.052,-0.023,-0.017],[-0.169,1.05,-0.146,-0.276,0.164,-0.38,-0.0,0.0,-0.333,0.557,-0.075,-0.041,0.595,0.052,0.059,-0.002,-0.01,0.026,-0.015,-0.015],[-0.187,1.058,-0.141,-0.288,0.118,-0.31,-0.0,0.0,-0.326,0.561,-0.079,-0.047,0.596,0.035,0.042,-0.002,-0.009,0.009,-0.009,-0.008],[-0.196,1.063,-0.14,-0.292,0.098,-0.287,-0.0,-0.0,-0.319,0.562,-0.1,-0.05,0.596,0.019,0.025,-0.001,-0.008,0.003,-0.006,-0.006],[-0.201,1.066,-0.141,-0.292,0.098,-0.286,-0.0,-0.0,-0.32,0.564,-0.105,-0.053,0.596,0.006,0.008,-0.0,-0.003,0.002,-0.003,-0.007]],"ankleH":0.0982};
// a table sampled evenly over 0..1 (both ends included), read with linear interpolation; wrap for a cycle
// with Catmull-Rom (cubic) interpolation: a straight line between samples changes speed at every sample, which at
// 60 fps shows as a fine shiver in the legs (the swing tables have a sample every ~2 frames)
const cr = (p0, p1, p2, p3, u) => p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0)));
const tab = (a, x, wrap = false) => {
  const n = a.length - 1; x = wrap ? ((x % 1) + 1) % 1 : clamp(x, 0, 1);
  const f = x * n, i = Math.min(Math.floor(f), n - 1), u = f - i;
  // past the ends the curve runs on straight (not a repeated end point, which would halve the slope there and make
  // a hiccup where one table hands over to the next, as stance to swing)
  const at = k => wrap ? a[((k % n) + n) % n] : k < 0 ? 2 * a[0] - a[1] : k > n ? 2 * a[n] - a[n - 1] : a[k];
  return cr(at(i - 1), at(i), at(i + 1), at(i + 2), u);
};
// a table that starts at rest: the first span eases out of 0 with no slope and meets the curve's slope at the next
// sample (the captured foot lift, sampled at 15 fps, would otherwise leave the floor at full speed in one frame)
const tabRest = (a, x) => {
  const h = 1 / (a.length - 1); if (x >= h) return tab(a, x);
  const s = clamp(x / h, 0, 1), m1 = (a[2] - a[0]) / 2;
  return (3 * s * s - 2 * s ** 3) * a[1] + (s ** 3 - s * s) * m1;
};
// rows of a captured clip (15 fps) at fractional row f, the same cubic per column; wrap: a loop of n - 1 rows
const rowAt = (rows, f, wrap) => {
  const n = rows.length - 1, i = Math.min(Math.floor(f), n - 1), u = f - i;
  const at = k => wrap ? rows[((k % n) + n) % n] : rows[clamp(k, 0, n)];
  const r0 = at(i - 1), r1 = at(i), r2 = at(i + 1), r3 = at(i + 2);
  return r1.map((x, k) => cr(r0[k], x, r2[k], r3[k], u));
};

// card: walk under one of the cards above the strip, then jump and touch it (skipped when the page has none there)
export const LOOP = [
  { kind: 'walk', to: 0.6 }, { kind: 'guard', dur: 3.6 }, { kind: 'scan', dur: 5.2 },
  { kind: 'walk', card: true }, { kind: 'jump' },
  { kind: 'walk', inward: 0.5, sneak: true }, { kind: 'kneel', dur: 5.4 },
  { kind: 'walk', to: 0.05 }, { kind: 'check', dur: 3.4 },
  { kind: 'walk', to: -0.3 }, { kind: 'port', dur: 3.4 }, { kind: 'scan', dur: 5.2 },
];

// root: the glTF scene; robot: the group the page moves (its +Z faces the viewer, +Y up); height: robot height in page units
export function createPatrol({ root, robot, height = 1.95 }) {
  const B = {}; root.traverse(o => { if (o.isBone) B[o.name] = o; });
  const need = ['Root_M', 'Spine1_M', 'Chest_M', 'Neck_M', 'Head_M', 'Shoulder_R', 'Elbow_R', 'Wrist_R', 'Shoulder_L', 'Elbow_L', 'Wrist_L',
    'Hip_R', 'Knee_R', 'Ankle_R', 'Hip_L', 'Knee_L', 'Ankle_L'];
  for (const n of need) if (!B[n]) throw new Error('F1160 rig: missing bone ' + n);
  // fit: feet on y = 0, height -> page units
  root.updateMatrixWorld(true);
  const bounds = root.userData.patrolBounds;
  const box = Array.isArray(bounds) && bounds.length === 6 && bounds.every(Number.isFinite)
    && bounds[3] > bounds[0] && bounds[4] > bounds[1] && bounds[5] > bounds[2]
    ? new THREE.Box3(V().fromArray(bounds), V().fromArray(bounds, 3)) : new THREE.Box3().setFromObject(root);
  const size = box.getSize(V());
  const s = height / size.y; root.scale.multiplyScalar(s); root.position.set(-(box.min.x + box.max.x) / 2 * s, -box.min.y * s, -(box.min.z + box.max.z) / 2 * s);
  robot.position.set(0, robot.position.y, 0); robot.rotation.set(0, 0, 0);
  robot.add(root); robot.updateMatrixWorld(true);
  const bones = Object.values(B);
  const rest = new Map(bones.map(b => [b, { q: b.quaternion.clone(), p: b.position.clone() }]));
  const K = height / 2.25;   // the numbers below were measured on a 2.25-unit robot

  const toRobot = o => robot.worldToLocal(o.getWorldPosition(V()));
  // a planned standing turn: body yaw and rate at time t (cubic from the yaw and rate it had to the goal, at rest)
  const turnAt = (tr, t) => {
    const s = clamp((t - tr.t0) / tr.T, 0, 1), s2 = s * s, s3 = s2 * s, D = tr.y1 - tr.y0;
    return [tr.y0 + tr.v0 * tr.T * (s - 2 * s2 + s3) + D * (3 * s2 - 2 * s3), s >= 1 ? 0 : tr.v0 * (1 - 4 * s + 3 * s2) + D * (6 * s - 6 * s2) / tr.T];
  };
  // a turn's first step: its new spot (around where the hips stand) keeps ~90% of the stance width from the other foot,
  // across the hips as they will be when it lands. Returns how far it (and so the hips) must move out for that
  const turnPush = (tr, sd, tLand, off) => {
    const to = tr.c1.clone().add(rotY(off[sd], tr.y1)), o = feet[sd === 'R' ? 'L' : 'R'];
    const side = rotY(V(sd === 'R' ? -1 : 1, 0, 0), turnAt(tr, tLand)[0]), sep = to.sub(o.sw ? o.sw.to : o.p).dot(side);
    const minSep = 0.9 * Math.abs(stanceOff.L.x - stanceOff.R.x), d = side.multiplyScalar(Math.max(0, minSep - sep)); d.y = 0; return d;
  };
  const restW = {}; for (const n of [...need, 'Toes_R', 'Toes_L', 'ToesEnd_R', 'ToesEnd_L']) if (B[n]) restW[n] = toRobot(B[n]);
  const rq = () => robot.getWorldQuaternion(new THREE.Quaternion());   // robot turn in the world, parents included
  const wq = b => rq().invert().multiply(b.getWorldQuaternion(new THREE.Quaternion()));   // robot-space rotation
  const restChestQ = wq(B.Chest_M);
  // level head: rest head rotated so its top (Head -> HeadEnd) points up, tipped forward a touch
  const headUp0 = B.HeadEnd_M ? toRobot(B.HeadEnd_M).sub(restW.Head_M).normalize() : Y.clone();
  const headLevelQ = arc0(headUp0, V(0, 1, 0.12).normalize()).multiply(wq(B.Head_M));

  // ---- rifle geometry at rest: barrel axis (principal axis of the rifle's vertices) and the muzzle at its far end ----
  const handR0 = restW.Wrist_R.clone(), handL0 = restW.Wrist_L.clone();
  // Runtime LODs carry the full source model's measurements at reference height 2.25.
  // Both LODs, the original rig, and the recorded movie therefore use the same poses.
  function measureProp() {
    const pts = [];
    B.Wrist_R.traverse(o => {
      if (!o.isMesh) return;
      const pa = o.geometry.attributes.position, st = Math.max(1, Math.floor(pa.count / 4000)), v = V();
      for (let i = 0; i < pa.count; i += st) pts.push(robot.worldToLocal(o.localToWorld(v.fromBufferAttribute(pa, i))).clone());
    });
    const cen = pts.reduce((a, p) => a.add(p), V()).divideScalar(pts.length || 1);
    let axis = V(1, 0, 0);
    if (pts.length) {
      const C = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (const p of pts) { const d = [p.x - cen.x, p.y - cen.y, p.z - cen.z]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] += d[i] * d[j]; }
      for (let it = 0; it < 30; it++) { const a = axis; axis = V(C[0] * a.x + C[1] * a.y + C[2] * a.z, C[3] * a.x + C[4] * a.y + C[5] * a.z, C[6] * a.x + C[7] * a.y + C[8] * a.z).normalize(); }
    }
    if (axis.dot(cen.clone().sub(handR0)) < 0) axis.negate();   // point from the grip toward the muzzle
    let pmax = -1e9; for (const p of pts) pmax = Math.max(pmax, p.clone().sub(cen).dot(axis));
    const tip = pts.filter(p => p.clone().sub(cen).dot(axis) > pmax - 0.012 * height);
    const muzzle0 = tip.length ? tip.reduce((a, p) => a.add(p), V()).divideScalar(tip.length) : cen.clone().addScaledVector(axis, 0.4 * K);
    // A small support set describes the rigid prop's outside corners relative to its wrist.
    // Build it once; checking thousands of vertices on animated frames would stall the footer.
    const silhouette = new Set();
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
      if (!x && !y && !z || !pts.length) continue;
      const dir = V(x, y, z);
      silhouette.add(pts.reduce((a, b) => a.dot(dir) >= b.dot(dir) ? a : b));
    }
    const norm = p => p.clone().divideScalar(K).toArray();
    return { center: norm(cen), axis: axis.toArray(), tip: norm(muzzle0), extent: pmax / K,
      support: Array.from(silhouette, p => norm(p.clone().sub(handR0))) };
  }
  const vec3 = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
  const stored = root.userData.patrolPropRest;
  const propRest = stored && vec3(stored.center) && vec3(stored.axis) && vec3(stored.tip)
    && Number.isFinite(stored.extent) && Array.isArray(stored.support) && stored.support.length && stored.support.every(vec3)
    ? stored : measureProp();
  const scaled = a => V().fromArray(a).multiplyScalar(K);
  const axis = V().fromArray(propRest.axis), muzzle0 = scaled(propRest.tip);
  const propOffsets = propRest.support.map(scaled);
  const b0 = axis.clone();                                          // barrel direction at rest
  const t0 = Y.clone().addScaledVector(b0, -b0.y).normalize();      // the rifle's "up" at rest
  const frameQ = (D, T) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(D, T, D.clone().cross(T)));
  const rifleQ0inv = frameQ(b0, t0).invert();
  // The curved finger plates extend past the palm. Seat their tips against the
  // outside of the prop using the authored wrist separation as the reference.
  const offL = handL0.clone().sub(handR0).addScaledVector(t0, -0.02 * K)
    .addScaledVector(b0.clone().cross(t0), -0.095 * K);
  const inspectAside = V(0.14, -0.035, 0).multiplyScalar(K);
  const wristRQ0 = wq(B.Wrist_R), wristLQ0 = wq(B.Wrist_L);
  // muzzle and barrel in the right wrist's own space: the laser follows the rifle exactly as drawn
  const muzzleInWrist = B.Wrist_R.worldToLocal(robot.localToWorld(muzzle0.clone()));
  const barrelInWrist = b0.clone().applyQuaternion(wristRQ0.clone().invert());

  // carry poses, in the rest chest frame: grip position (right hand) and barrel direction
  const th0 = Math.atan2(b0.x, b0.z);
  const POSE = {
    ready: { G: handR0.clone(), D: b0.clone() },
    // low ready (patrol carry): stock in the shoulder pocket, muzzle down ~25 deg so the arms stay close to the body
    low: { G: handR0.clone().add(V(0.0, -0.03, -0.04).multiplyScalar(K)), D: dirOf(th0 - 0.12, Math.asin(b0.y) - 0.36) },
    aim: { G: restW.Shoulder_R.clone().add(V(0.08, -0.15, 0.24).multiplyScalar(K)), D: dirOf(0.38, 0) },         // stock in the shoulder
    kneel: { G: restW.Shoulder_R.clone().add(V(0.08, -0.16, 0.24).multiplyScalar(K)), D: dirOf(0.38, -0.12) },
    port: { G: handR0.clone().add(V(0.05, -0.12, -0.06).multiplyScalar(K)), D: dirOf(th0 + 0.05, 0.6) },       // port arms: across the chest, muzzle up-left
    // squatting: port arms held higher and steeper, so the barrel clears the thighs when the chest leans over the knees
    squat: { G: handR0.clone().add(V(0.06, -0.02, 0.04).multiplyScalar(K)), D: dirOf(th0 + 0.1, 1.15) },
    // raised against the chest, muzzle down to the floor in front, rolled so the receiver faces the eyes (reads as
    // handling the rifle, not aiming, from the front camera)
    check: { G: handR0.clone().add(V(0.05, 0.10, 0.02).multiplyScalar(K)), D: dirOf(0.5, -0.9), roll: 1.2 },
    present: { G: V(restW.Shoulder_R.x + 0.15 * K, 1.42 * K, restW.Root_M.z + 0.55 * K), D: V(0.05, 1, 0.14).normalize() },
  };
  const armR = restW.Shoulder_R.distanceTo(restW.Elbow_R) + restW.Elbow_R.distanceTo(restW.Wrist_R);
  const armL = restW.Shoulder_L.distanceTo(restW.Elbow_L) + restW.Elbow_L.distanceTo(restW.Wrist_L);
  const AIM_TH = 0.38, TARGET_Z = 3.2;   // horizontal angle of the barrel, robot space, when aiming from the shoulder

  // ---- bone helpers (robot space) ----
  const _q = new THREE.Quaternion(), _p = new THREE.Quaternion();
  function rotW(b, qRobot) {   // rotate bone b by qRobot (a rotation expressed in robot space), about its own origin
    const qw = rq().multiply(qRobot).multiply(rq().invert());
    b.parent.getWorldQuaternion(_p); _q.copy(_p).invert().multiply(qw).multiply(_p);
    b.quaternion.premultiply(_q); b.updateMatrixWorld(true);
  }
  function setW(b, qRobot) {   // give bone b this robot-space rotation
    const qw = rq().multiply(qRobot);
    b.parent.getWorldQuaternion(_p); b.quaternion.copy(_p.invert().multiply(qw)); b.updateMatrixWorld(true);
  }
  function moveW(b, dRobot) {  // translate bone b by dRobot (robot space)
    const dw = dRobot.clone().applyQuaternion(rq());
    const inv = new THREE.Matrix4().copy(b.parent.matrixWorld).invert();
    const o = V().applyMatrix4(inv), d = dw.applyMatrix4(inv).sub(o);
    b.position.add(d); b.updateMatrixWorld(true);
  }
  const arc = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
  const eul = (x, y, z, o = 'XYZ') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, o));
  // two-bone IK: upper/lower/end bones; bends in the plane the limb already bends in (rest pose), or toward `pole`
  function ik2(up, lo, end, T, pole, soft = false) {
    const A = toRobot(up), Bp = toRobot(lo), C = toRobot(end);
    const l1 = A.distanceTo(Bp), l2 = Bp.distanceTo(C);
    const dir = T.clone().sub(A); const d0 = dir.length(); dir.normalize();
    let dd = clamp(d0, Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
    // soft: the last few percent of the reach ease in (a leg pulled dead straight and then let go pops the knee out:
    // its bend grows like a square root, all in one frame); past it the end falls a few mm short instead
    if (soft) { const L = l1 + l2, s0 = 0.97 * L, s1 = 0.998 * L; if (d0 > s0) dd = s0 + (s1 - s0) * Math.tanh((d0 - s0) / (s1 - s0)); }
    let pl = pole ? pole.clone() : Bp.clone().sub(A);
    pl.addScaledVector(dir, -pl.dot(dir)); if (pl.lengthSq() < 1e-10) pl = V(0, 0, 1); pl.normalize();
    const a = Math.acos(clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1));
    const E = A.clone().addScaledVector(dir, l1 * Math.cos(a)).addScaledVector(pl, l1 * Math.sin(a));
    rotW(up, arc(Bp.clone().sub(A), E.clone().sub(A)));
    const B2 = toRobot(lo), C2 = toRobot(end);
    rotW(lo, arc(C2.clone().sub(B2), A.clone().addScaledVector(dir, dd).sub(B2)));
    return d0 / (l1 + l2);
  }

  // ---- legs and feet ----
  const SIDES = [['R', -1], ['L', 1]];
  const thigh = restW.Hip_R.distanceTo(restW.Knee_R), shin = restW.Knee_R.distanceTo(restW.Ankle_R);
  const ankleH = (restW.Ankle_R.y + restW.Ankle_L.y) / 2;
  const LTOE = 0.12 * K, LHEEL = 0.06 * K, footLen = 0.2 * K;
  const TOEOFF = Math.atan2(LTOE, (restW.Ankle_R.y + restW.Ankle_L.y) / 2);   // heel-up angle that puts the ankle highest
  const hipY0 = (restW.Hip_L.y + restW.Hip_R.y) / 2, kneeR = 0.03 * height;
  const kneelDrop = Math.max(0, hipY0 - (thigh * 0.97 + kneeR));
  // stance height from the leg length. The rest pose is the shot's combat crouch (knees ~40 deg); people stand with the
  // knees nearly straight and walk with ~5 deg at heel strike and ~15-20 deg at mid-stance. So the hips rise to put
  // hip-to-ankle at 98.5% of the leg standing (knee ~20 deg) and 99% walking; a leg is never stretched past 99.7%.
  const legL = thigh + shin, STAND_R = 0.985, WALK_R = 0.99, REACH_R = 0.997;
  const standLift = ankleH + STAND_R * legL - hipY0;
  const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); };
  const stanceOff = { R: V(restW.Hip_R.x - 0.01 * K, 0, restW.Root_M.z), L: V(restW.Hip_L.x + 0.01 * K, 0, restW.Root_M.z) };
  const footFix = {}, ankleQ0 = {};
  for (const [sd, sg] of SIDES) {
    const a = restW['Ankle_' + sd], e = restW['ToesEnd_' + sd] || restW['Toes_' + sd] || a.clone().add(V(0, 0, 1));
    footFix[sd] = new THREE.Quaternion().setFromAxisAngle(Y, -Math.atan2(e.x - a.x, e.z - a.z) + sg * 0.1);   // rest foot -> straight ahead, toes a little out
    ankleQ0[sd] = wq(B['Ankle_' + sd]);
  }
  // The rear toe plate lies flat in a kneel while the heel rotates about the ball of the foot.
  const ankleToBall = restW.Toes_R
    ? restW.Toes_R.clone().sub(restW.Ankle_R).applyQuaternion(footFix.R)
    : V(0, -ankleH, LTOE);
  const ballToSole = (restW.Toes_R && restW.ToesEnd_R ? restW.Toes_R.y - restW.ToesEnd_R.y : 0) + 0.009 * K;
  // take a knee: the right foot steps back and rolls up over its toes so the knee lands under the hip; the left foot
  // steps forward so its shin stands upright. The spots are solved from the leg lengths, so nothing slides.
  const TUCK = 1.25;
  const kneelOff = (() => {
    const hipK = V(0, hipY0 - kneelDrop, restW.Root_M.z - 0.04 * K), kneeZ = hipK.z - 0.05 * K;
    const ankY = ankleH * Math.cos(TUCK) + LTOE * Math.sin(TUCK);
    const ankZ = kneeZ - Math.sqrt(Math.max(0, shin * shin - (ankY - kneeR) ** 2));
    const zR = ankZ - LTOE - (ankleH * Math.sin(TUCK) - LTOE * Math.cos(TUCK));
    const zL = hipK.z + Math.sqrt(Math.max(0, thigh * thigh - (hipK.y - (ankleH + shin * 0.98)) ** 2));
    return { R: V(stanceOff.R.x, 0, zR), L: V(stanceOff.L.x + 0.02 * K, 0, zL) };
  })();
  // squat: feet a little wider, toes out; hips sink down and back, knees track over the toes
  const squatOff = { R: V(stanceOff.R.x * 1.6, 0, stanceOff.R.z), L: V(stanceOff.L.x * 1.6, 0, stanceOff.L.z) };
  const SQ_DROP = 0.4 * K;

  // walking: one cycle = two steps, timed, spaced and shaped by the motion-capture tables (scaled by leg length)
  const VWALK = GAIT.walk.v * legL;
  let gt = GAIT.walk, SW = gt.sw;
  const SWING0 = { R: 0, L: gt.l0 };

  // ---- state ----
  const S = { yaw: new Spring(1.0, 9), v: new Spring(0, 14), twist: new Spring(0, 30), crouch: new Spring(0.01 * K, 18), lift: new Spring(1, 14), kneel: new Spring(0, 12),
    shift: new Spring(0, 10), roll: new Spring(0, 24), inspect: new Spring(0, 100), hy: new Spring(0, 40), hp: new Spring(0, 40), hr: new Spring(0, 110),
    squat: new Spring(0, 9), reach: new Spring(0, 16), hitch: new Spring(0, 30), lean: new Spring(0, 20),
    G: new Spring3(POSE.low.G, 20), D: new Spring3(POSE.low.D, 22) };
  let bx = 0, bz = 0, dirSign = 1, phase = 0, walking = false, step = 0, stepT0 = 0, salute = -10, lastT = null;
  let kc = null, lastHipC = null, wasWalking = false;   // kc: the captured kneel playing (stage, start time, where it started)
  let firstStep = null, supportShift = 0;
  let greetingAfterLanding = false;
  let feet = null, cardSel = null, jump = null, cardTurn = 0, lastSettled = true, sneakFor = null, sneakGoal = 0, stanceYaw = null, lastDy = 0, turn = null, lastYaw = null;
  const lastMuzzleL = muzzle0.clone();
  let beamLength = 0, beamVelocity = 0, beamFade = 0;
  const api = { x: 0, halfW: 3, label: 'walk', target: null, muzzle: V(), aimDir: V(), beamEnd: V(), laser: 0, locked: false, touch: null };

  const ground = () => V(bx, 0, bz);
  const spot = (sd, yaw, off = stanceOff) => ground().add(rotY(off[sd], yaw));
  function placeFeet() { const y = S.yaw.x; feet = {}; for (const [sd] of SIDES) feet[sd] = { p: spot(sd, y), yaw: y, sw: null }; }

  // jump and touch a card: turn to face out, crouch (anticipation), drive up off the toes, hang at the top with the free
  // hand on the card's lower edge, land toes first and take it in the knees (deeper for a higher jump), stand back up
  const GJ = 12 * K, T_ANT = 0.55, T_REC = 0.85, DJ = 0.36 * K, TRAIL = 0.16;   // a softer, floatier hop than 16 g-units with a shallow dip
  function jumpFrame(t, c, ci, pose) {
    pose.facing = 0.35 * dirSign; pose.rifle = 'low'; pose.headY = 0; pose.headP = 0.05;
    const J = { air: 0, drop: 0.01 * K, lean: 0, pitch: 0, foot: 0, reachW: 0, hand: V(), touchNow: false, busy: false, done: false };
    if (!jump) jump = {};
    if (jump.ts == null) {
      if (!c) { J.done = true; return J; }
      const still = !feet.R.sw && !feet.L.sw && Math.abs(S.yaw.x - pose.facing) < 0.06 && S.v.x < 0.03 * K;
      if (!still) return J;
      // plan from where the body stands: the touch point above the left shoulder, and the height that puts the hand there
      const sh = restW.Shoulder_L, yw = robot.rotation.y, zs = sh.z + 0.12 * K;
      const shW = robot.localToWorld(sh.clone());
      const wx = clamp(shW.x, c.x0 + 0.12, c.x1 - 0.12);
      const a = (wx - robot.position.x - zs * Math.sin(yw)) / Math.cos(yw);
      const ly = robot.worldToLocal(V(wx, c.y, 0)).y;
      const reach = 0.92 * armL, d = Math.hypot(a - sh.x, zs - sh.z);
      const need = ly - sh.y - standLift - Math.sqrt(Math.max(0, reach * reach - d * d));
      Object.assign(jump, { c0: S.crouch.x, ts: t, H: clamp(need, 0.2 * K, 1.9 * K), ok: need <= 1.9 * K, hand: V(a, ly, zs), world: V(wx, c.y, 0), card: ci });
      jump.T = 2 * Math.sqrt(2 * jump.H / GJ);
      jump.DL = (0.14 + 0.1 * jump.H / (1.2 * K)) * K;
      // the drive and the landing are quartics with the acceleration continuous at both ends: the push builds from
      // nothing at the bottom of the dip and fades to free fall as the feet leave (a constant push that stops dead
      // snapped the knees straight in one frame); the landing meets the fall at its speed and acceleration and
      // brakes to rest in the knees. Drive: rise D, from rest, ending at v0 with -g; landing: the reverse, ending at rest.
      const v0 = GJ * jump.T / 2, g = GJ, D = DJ + 0.03 * K, Dd = jump.DL + 0.03 * K;
      const TP = (-6 * v0 + Math.sqrt(36 * v0 * v0 + 48 * g * D)) / (2 * g);
      const TL = (-v0 / 2 + Math.sqrt(v0 * v0 / 4 + g * Dd / 3)) * 6 / g;
      Object.assign(jump, { v0, TP, TL, p3: (4 * D - v0 * TP) / TP ** 3, p4: (v0 * TP - 3 * D) / TP ** 4,
        l3: -(4 * g + 6 * v0 / TL) / (6 * TL), l4: (v0 + g * TL / 2) / (2 * TL ** 3) });
    }
    const { H, T, DL, TP, TL } = jump, u = t - jump.ts, t2 = T_ANT + TP, t3 = t2 + T, t4 = t3 + TL, t5 = t4 + T_REC;
    J.busy = true; J.hand = jump.hand; J.world = jump.world; J.card = jump.card;
    pose.headP = u < t3 ? -0.3 : 0.1 * (1 - smooth((u - t3) / T_REC));
    const s5 = x => { x = clamp(x, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); };   // eases in and out to rest (no jolt)
    if (u < T_ANT) {                                   // anticipation: sink, lean in
      const w = s5(u / T_ANT); J.drop = lerp(jump.c0, DJ, w); J.lean = 0.22 * w;
    } else if (u < t2) {                               // drive: legs extend, heels come up
      const tt = u - T_ANT, w = tt / TP; J.drop = DJ - (jump.p3 * tt ** 3 + jump.p4 * tt ** 4); J.pitch = 0.55 * smooth(w); J.lean = lerp(0.22, -0.04, smooth(w));   // ends at the flight's lean (no step at take-off)
    } else if (u < t3) {                               // flight: a parabola; knees tuck a little at the top
      const f = (u - t2) / T; J.air = 4 * H * f * (1 - f); J.flight = true; J.drop = -0.03 * K; J.pitch = lerp(0.55, 0.3, f);
      // the knees tuck a little (eased in and out); the feet leave the floor from rest and trail the hips for a moment
      // (the straight legs hang from them) before they rise with the body
      const tf = u - t2, te = Math.min(TRAIL, 0.3 * T);
      J.foot = J.air + 0.1 * K * Math.sin(Math.PI * f) ** 2 - (tf < te ? jump.v0 * tf * (1 - tf / te) ** 2 : 0); J.lean = -0.04;
      J.touchNow = jump.ok && f >= 0.5 && !jump.touched;
      if (J.touchNow) jump.touched = true;
    } else if (u < t4) {                               // landing: toes first, then the knees give
      const tt = u - t3; J.drop = -0.03 * K + jump.v0 * tt + GJ * tt * tt / 2 + jump.l3 * tt ** 3 + jump.l4 * tt ** 4;
      const w = tt / TL; J.lean = lerp(-0.04, 0.16, smooth(w));
    } else {                                           // recover
      const w = s5((u - t4) / T_REC); J.drop = lerp(DL, 0.01 * K, w); J.lean = 0.16 * (1 - w);
      if (u >= t5) J.done = true;
    }
    // toes first: the foot rolls flat over the first moments after the landing
    if (u >= t3) J.pitch = 0.3 * (1 - smooth((u - t3) / 0.12));
    // the free hand: off the rifle as the legs drive, up through the flight, back on the rifle after the landing
    J.reachW = u < T_ANT - 0.05 ? 0 : u < t2 + 0.3 * T ? smooth((u - T_ANT + 0.05) / (TP + 0.3 * T + 0.05)) : u < t2 + 0.8 * T ? 1 : 1 - smooth((u - t2 - 0.8 * T) / (0.2 * T + TL + 0.35));
    return J;
  }

  function frame(t, dt, env = {}) {
    const halfW = env.halfW ?? api.halfW;
    for (const [b, r] of rest) { b.quaternion.copy(r.q); b.position.copy(r.p); }
    if (!feet) placeFeet();

    // ---- what to do now ----
    const jumping = jump?.ts != null;
    if (greetingAfterLanding && !jumping) { greetingAfterLanding = false; salute = t; }
    const saluting = t - salute < GREETING_SECONDS, locking = !jumping && env.lockTarget;
    const pose = { kneelClip: null, rifle: 'low', rw: 1, target: null, facing: null, yawBand: null, crouch: 0.01, kneel: false, squat: false, shift: 0, roll: 0, inspect: 0, headY: null, headP: null, headR: 0,
      walk: false, sneak: false, feet: null, reach: null, hitch: 0, lean: 0 };
    const POSE0 = { ...pose };
    const cards = env.cards || [];
    const lim = Math.max(0, halfW - 0.7);
    api.touch = null;
    let label, J = null;
    if (locking) {
      label = 'lock'; pose.rifle = 'aim'; pose.target = env.lockTarget.clone(); pose.crouch = 0.03;
    } else for (let pass = 0; pass < LOOP.length; pass++) {
      // an action that ends hands over on the same frame: the next one sets the pose at once (a frame left on the old
      // pose would aim a landing foot at the walk's facing, then the next action's: the foot flicks)
      const step0 = step;
      let st = LOOP[step];
      // the card steps need a card above the strip, within reach of the walkway
      const reachable = cards.map((c, i) => [c, i]).filter(([c]) => c.x1 > -lim + 0.2 && c.x0 < lim - 0.2);
      if ((st.card || st.kind === 'jump') && !reachable.length && !jump) { step = (step + (st.card ? 2 : 1)) % LOOP.length; stepT0 = t; st = LOOP[step]; }
      label = st.sneak ? 'sneak' : st.kind;
      if (st.kind === 'walk') {
        let goal;
        if (st.card) {
          if (cardSel == null || !cards[cardSel]) { const r = reachable[cardTurn++ % reachable.length]; cardSel = r[1]; }
          const c = cards[cardSel]; goal = clamp((c.x0 + c.x1) / 2, Math.max(-lim, c.x0 + 0.3), Math.min(lim, c.x1 - 0.3));
        } else if (st.inward) {
          // sneak off from wherever the card was: a fixed distance toward the middle, picked once when the walk starts
          if (sneakFor !== stepT0) { sneakFor = stepT0; sneakGoal = bx - Math.sign(bx || 1) * Math.min(st.inward * Math.max(1, halfW - 1.0), Math.abs(bx) + 0.5 * Math.max(0, halfW - 1.0)); }
          goal = sneakGoal;
        } else goal = st.to * Math.max(0, halfW - 1.0);
        dirSign = goal > bx ? 1 : -1; pose.walk = true; pose.sneak = !!st.sneak;
        pose.facing = dirSign * (Math.PI / 2 - 0.5); pose.crouch = 0; pose.headY = 0; pose.headP = st.sneak ? 0.02 : 0.05;
        if (st.sneak) { pose.rifle = 'ready'; pose.lean = 0.12; }
        // a walk too short to be worth turning for is skipped (the next action starts from here)
        if ((!walking && S.v.x < 0.02 * K && Math.abs(goal - bx) < 0.3 * K) || Math.abs(goal - bx) < (S.v.x > 0.5 * VWALK * (st.sneak ? 0.55 : 1) ? 0.36 : 0.12) * K * (st.sneak ? 0.55 : 1)) { step = (step + 1) % LOOP.length; stepT0 = t; pose.walk = false; }
      } else if (st.kind === 'jump') {
        if (cardSel == null || !cards[cardSel]) cardSel = (reachable.find(([c]) => bx > c.x0 && bx < c.x1) || reachable[0] || [null, null])[1];
        J = jumpFrame(t, cards[cardSel], cardSel, pose);
        if (J.done) { step = (step + 1) % LOOP.length; stepT0 = t; jump = null; cardSel = null; }
      } else {
        const p = clamp((t - stepT0) / st.dur, 0, 1), io = smooth(clamp(Math.min(p / 0.15, (1 - p) / 0.15), 0, 1));
        if (st.kind === 'guard') {
          // The feet and shoulders are already carrying on when something makes the scout look twice.
          const lookIn = smooth((p - 0.12) / 0.13) - smooth((p - 0.52) / 0.13);
          const lookBack = smooth((p - 0.64) / 0.12) - smooth((p - 0.90) / 0.10);
          const age = t - stepT0;
          const firstLook = beat(age, 0.12, 0.46, 1.10, 1.49);
          const turnAway = beat(age, 1.12, 1.49, 1.81, 2.12);
          const secondLook = beat(age, 1.82, 2.09, 2.68, 3.21);
          pose.facing = 0.75 * dirSign;
          pose.headY = dirSign * (-0.47 * firstLook + 0.29 * turnAway - 0.54 * secondLook);
          pose.headP = 0.05 - 0.16 * secondLook;
          pose.headR = 0.25 * dirSign * beat(age, 2.05, 2.36, 2.79, 3.29);
          pose.shift = dirSign * (-0.65 * lookIn + 0.35 * lookBack);
          pose.hitch = p > 0.62 && p < 0.7 ? 1 : 0;
        } else if (st.kind === 'scan') {
          // sweep the laser along two lines of text: across one way, then back along the next line
          const sp = clamp((p - 0.12) / 0.78, 0, 1), li = sp < 0.5 ? 0 : 1, sx = smooth(li ? (sp - 0.5) * 2 : sp * 2);
          const reach = Math.max(0.6, halfW - 0.8);
          // stand facing the middle of the sweep; the chest and the rifle cover the rest, so the feet stay put
          pose.facing = (Math.atan2(reach - bx, TARGET_Z) + Math.atan2(-reach - bx, TARGET_Z)) / 2 - AIM_TH; pose.yawBand = 0.3;
          if (p > 0.08 && p < 0.94) {
            const tx = li ? -dirSign * reach + 2 * dirSign * reach * sx : dirSign * reach - 2 * dirSign * reach * sx;
            pose.rifle = 'aim'; pose.crouch = 0.03;
            const [firstY = -1.15, secondY = firstY - 0.6] = env.scanLines || [];
            const ty = lerp(firstY, secondY, smooth((sp - 0.45) / 0.1));
            pose.target = V(tx, ty, 1.6);
          }
        } else if (st.kind === 'kneel') {
          // step back, settle, lower onto the knee; rise, then step the feet home
          // the captured kneel: the right foot steps back and the knee goes down, a held kneel, then up again
          pose.facing = dirSign * (Math.PI / 2 - 0.6); pose.crouch = 0; pose.headY = 0; pose.headP = 0.08;
          pose.kneelClip = p > 0.04 && p < 0.8 ? 'down' : 'up';
          pose.rifle = 'kneel'; pose.rw = kc ? smooth(kc.w) : 0;
        } else if (st.kind === 'squat') {
          // crouch down to look at something on the floor and touch it with the free hand
          pose.facing = 0.55 * dirSign; pose.crouch = 0.04;
          const down = p > 0.04 && p < 0.8;
          pose.squat = down; pose.feet = squatOff;   // held to the end: the next action's first steps bring the feet in
          pose.rifle = 'squat'; pose.rw = smooth(clamp(S.squat.x / 0.6, 0, 1));
          pose.headY = 0.1 * dirSign; pose.headP = S.squat.x > 0.5 && p < 0.78 ? 0.5 : 0.05;
          pose.reach = S.squat.x > 0.8 && p > 0.32 && p < 0.62 ? 'ground' : null;
        } else if (st.kind === 'check') {
          pose.rifle = 'check'; pose.rw = io; pose.roll = POSE.check.roll * io;
          pose.headY = 0.55 * io; pose.headP = 0.35 * io; pose.facing = dirSign * 0.75;
          pose.inspect = io;
        } else if (st.kind === 'port') {
          pose.rifle = 'port'; pose.rw = io; pose.facing = 0.6 * dirSign;
          pose.headY = p > 0.35 && p < 0.7 ? -0.5 * dirSign : 0.1 * dirSign; pose.headP = 0;
        }
        const home = st.kind === 'squat' ? S.squat.x < 0.03 : st.kind !== 'kneel' || (!kc && lastSettled);
        if (p >= 1 && home) { step = (step + 1) % LOOP.length; stepT0 = t; }
      }
      if (step === step0 || st.kind === 'jump') break;
      Object.assign(pose, POSE0);
    }
    api.label = saluting ? 'salute' : label;

    // ---- body yaw: aiming turns the body so the shouldered rifle points at the target; the chest leads ----
    if (pose.target) pose.target.z = Math.max(pose.target.z, TARGET_Z);   // the page is flat: depth only sets how far the body turns
    let yawGoal = pose.facing ?? S.yaw.to, twistGoal = 0;
    if (pose.target) {
      const bear = Math.atan2(pose.target.x - bx, Math.max(0.3, pose.target.z));   // the robot stands at z = 0 on the page
      const want = bear - AIM_TH;
      yawGoal = clamp(want, -1.3, 1.3);
      if (pose.yawBand != null) yawGoal = clamp(yawGoal, pose.facing - pose.yawBand, pose.facing + pose.yawBand);
      twistGoal = clamp(want - S.yaw.x, -0.45, 0.45);
    }
    const rawYaw = yawGoal;
    if (!walking && !J?.air && !turn) {
      const fm = ((feet.R.sw ? feet.R.sw.toYaw : feet.R.yaw) + (feet.L.sw ? feet.L.sw.toYaw : feet.L.yaw)) / 2;
      yawGoal = clamp(yawGoal, fm - 0.4, fm + 0.4);
    }
    S.yaw.to = yawGoal;
    // a planned standing turn drives the body on its own curve (set up with the feet below); otherwise the spring
    let yaw;
    if (turn) { const [y, dy] = turnAt(turn, t); S.yaw.x = y; S.yaw.v = dy; yaw = y; } else yaw = S.yaw.step(dt);
    S.twist.to = twistGoal; S.twist.step(dt);

    // ---- travel: along the facing direction in the ground frame ----
    const v0 = S.v.x;
    // ready to walk once facing the way (within 0.6 rad); the walk itself waits for any standing step to finish, and no
    // new standing step starts meanwhile, so the first walking step is a whole one from two planted feet
    const fmW = ((feet.R.sw ? feet.R.sw.toYaw : feet.R.yaw) + (feet.L.sw ? feet.L.sw.toYaw : feet.L.yaw)) / 2;
    const walkReady = pose.walk && !turn && Math.abs(yaw - (pose.facing ?? yaw)) < 0.6 && (wasWalking || Math.abs((pose.facing ?? yaw) - fmW) <= 0.45) && S.kneel.x < 0.1 && S.squat.x < 0.1 && !kc;
    const fwd = V(Math.sin(yaw), 0, Math.cos(yaw));
    const prepareTime = 0.16;
    if (!walkReady) firstStep = null;
    else if (!wasWalking && !firstStep && !feet.R.sw && !feet.L.sw) {
      const lead = feet.R.p.dot(fwd) <= feet.L.p.dot(fwd) ? 'R' : 'L';
      firstStep = { t0: t, lead };
    }
    const preparingFor = firstStep ? t - firstStep.t0 : 0;
    walking = walkReady && (wasWalking || (firstStep !== null && preparingFor >= prepareTime));
    // Both soles stay down while the pelvis shifts over the supporting foot. The captured gait takes over on lift-off.
    // Start loading the supporting leg from rest. An immediate weight target sent the
    // entire torso sideways on the very first frame after the still inspection pose.
    const support = firstStep ? (firstStep.lead === 'R' ? 1 : -1)
      * smooth(preparingFor / 0.11) * (1 - smooth((preparingFor - prepareTime) / 0.30)) : 0;
    supportShift = lerp(supportShift, support, 1 - Math.exp(-18 * dt));
    // the gait table changes only between walks (both feet down), so a step never jumps between two tables
    const gWant = pose.sneak ? GAIT.sneak : GAIT.walk;
    if (gWant !== gt && !feet.R.sw && !feet.L.sw && v0 < 0.02 * K) { gt = gWant; SW = gt.sw; SWING0.L = gt.l0; }
    const cyc = gt.cyc, VW = gt.v * legL;
    // a stop brakes over about one step (people stop within a stride), not a long glide the feet have to chase
    S.v.k = walking ? 14 : 30; S.v.d = 2 * Math.sqrt(S.v.k);
    S.v.to = walking ? VW : 0; const v = Math.max(0, S.v.step(dt)), walkW = clamp(v / VW, 0, 1);
    // where the body will come to rest (critically damped: x0 * 2/w + v0 / w^2), so stopping feet land there once
    const wv = Math.sqrt(S.v.k), restAhead = walking ? V() : fwd.clone().multiplyScalar(Math.max(0, 2 * v / wv + S.v.v / (wv * wv)));
    bx += fwd.x * v * dt; bz += fwd.z * v * dt;
    if (Math.abs(bx) > lim) bx = clamp(bx, -lim, lim);
    // a walk starts with a whole step: the gait clock is set so the foot that should lead (a free one, the one further
    // back) is just about to lift; never a swing squeezed into what is left of its window
    if (walking && !wasWalking) {
      phase = (SWING0[firstStep.lead] - 1e-4 + 1) % 1;
    }
    wasWalking = walking;
    const prevPhase = phase;
    // the gait clock also runs while the body brakes, so the step that is due is taken (the stopping step)
    const braking = !walking && walkW > 0.35 && !J?.busy && !kc;
    if (walking || braking || feet.R.sw?.walk || feet.L.sw?.walk) phase = (phase + dt / cyc) % 1;

    // ---- foot planner ----
    const inWin = (ph, sd) => (ph - SWING0[sd] + 1) % 1 < SW;
    // the stopping step already turns toward the facing the next action wants (as far as 0.4 rad), so no extra
    // standing step is needed just to turn after a stop
    const stanceGoal = pose.yawBand != null ? pose.facing : rawYaw, bYaw = clamp(stanceGoal, yaw - 0.4, yaw + 0.4);
    for (const [sd] of SIDES) {
      const f = feet[sd];
      if (f.sw?.walk) {
        const u = ((phase - SWING0[sd] + 1) % 1) / SW;
        if (!inWin(phase, sd) || u < f.sw.u) { f.p.copy(f.sw.to); f.yaw = f.yaw0 = f.sw.toYaw; f.sw = null; f.down = t; continue; }
        f.sw.u = u;
        // land ahead of the hip where the captured walk puts the heel (less when walking slower)
        const remain = (1 - u) * SW * cyc, d = gt.land * legL * clamp(v / VW, 0, 1);
        const to = walking ? ground().addScaledVector(fwd, v * remain + d).add(rotY(stanceOff[sd], yaw))
          : spot(sd, bYaw, pose.feet || stanceOff).add(restAhead);   // a stopping step lands where the body comes to rest
        to.y = 0;
        // the landing spot moves on smoothly when the plan changes mid-swing (the walk stops, the speed changes)
        // (followed by a critically damped spring, not a per-frame lerp: the lerp starts at full speed, a kink in the foot's path)
        if (f.sw.toV) { const k = 200, c = 2 * Math.sqrt(k); f.sw.toV.addScaledVector(to.clone().sub(f.sw.to).multiplyScalar(k).addScaledVector(f.sw.toV, -c), dt); f.sw.to.addScaledVector(f.sw.toV, dt); }
        else { f.sw.to.copy(to); f.sw.toV = V(); }
        // as the walk stops the landing yaw turns toward the stance over a few frames (a switch would flick the foot)
        if (!walking) f.sw.ease = true;
        const ty = walking ? yaw : bYaw;
        // (a critically damped spring that starts at the rate the landing yaw was already turning with the body: no corner)
        if (f.sw.ease && dt > 0) { const k = 100, c = 2 * Math.sqrt(k); f.sw.tyV = (f.sw.tyV ?? 0) + (k * (ty - f.sw.toYaw) - c * (f.sw.tyV ?? 0)) * dt; f.sw.toYaw += f.sw.tyV * dt; }
        else { if (dt > 0) f.sw.tyV = (ty - f.sw.toYaw) / dt; f.sw.toYaw = ty; }
      } else if (f.sw) {
        f.sw.u = clamp((t - f.sw.t0) / f.sw.dur, 0, 1);
        if (f.sw.u >= 1) { f.p.copy(f.sw.to); f.yaw = f.yaw0 = f.sw.toYaw; f.sw = null; f.down = t; }
      } else if (inWin(phase, sd) && ((walking && (!inWin(prevPhase, sd) || (phase - SWING0[sd] + 1) % 1 < 0.6 * SW)) || (braking && !inWin(prevPhase, sd)))) {
        // a foot caught planted inside its swing window (walk just started) steps now, over what is left of the window
        // entering the window as the clock passes its start, the swing is already that far in (no lost frame);
        // caught later inside it (a walk starting), it is squeezed into what is left
        const u0 = inWin(prevPhase, sd) ? ((phase - SWING0[sd] + 1) % 1) / SW : 0;
        f.sw = { walk: true, from: f.p.clone(), fromYaw: f.yaw, to: f.p.clone(), toYaw: yaw, u: ((phase - SWING0[sd] + 1) % 1) / SW, u0 };
      }
    }
    // standing: re-plant a foot that is out of place (after a stop, for a turn, a kneel or a squat). A turn is taken in
    // steps of at most ~0.55 rad, the foot on the turning side first, so the legs never cross.
    // the feet are set for a stance yaw that only moves when the body has turned well past it (or when the action names
    // a stance, as the scan does), so a chest or rifle sweep inside that range never makes the feet shuffle
    // (as a walk stops, the stance takes the new facing at once: the stopping step already turned toward it)
    if (walking || braking || stanceYaw == null || Math.abs(stanceGoal - stanceYaw) > (pose.yawBand != null ? 0.02 : 0.35)) stanceYaw = walking ? yaw : stanceGoal;
    const stepYaw = clamp(stanceYaw, yaw - 0.9, yaw + 0.9), turnDir = Math.sign(stanceYaw - yaw);
    // a planted foot pivots on the spot to follow a small turn (up to 0.3 rad from where it was set down)
    // it turns about the ball of the foot (as people pivot), so the toes stay put and the heel swings. It is dragged
    // round only by a body turning away from it (eased in as the twist grows past ~0.1 rad), never pulled toward the
    // body's facing: a foot set down at another angle (a turn step opens the toes to the new facing before the hips
    // get there, a squat toes out) stays as it landed
    const dYaw = lastYaw == null ? 0 : yaw - lastYaw; lastYaw = yaw;
    if (!walking) for (const [sd] of SIDES) {
      const f = feet[sd]; if (f.sw) continue;
      f.yaw0 ??= f.yaw;
      const lag = yaw - f.yaw, drag = dYaw * lag > 0 ? clamp((Math.abs(lag) - 0.08) / 0.15, 0, 1) : 0;
      const ny = clamp(f.yaw + dYaw * drag, Math.min(f.yaw, f.yaw0 - 0.3), Math.max(f.yaw, f.yaw0 + 0.3)), dy = ny - f.yaw;
      if (Math.abs(dy) > 1e-6) { const ball = f.p.clone().add(V(Math.sin(f.yaw), 0, Math.cos(f.yaw)).multiplyScalar(0.8 * LTOE)); f.p.copy(ball.add(rotY(f.p.clone().sub(ball), dy))); }
      f.yaw = ny;
    }
    const want = sd => spot(sd, stepYaw, pose.feet || stanceOff).add(restAhead);
    // a big standing turn (over ~0.45 rad), as in the captured rifle turns: two steps. The foot on the turning side
    // opens first, straight to the new facing, then the other foot comes round to it. Steps are long and low (0.4-0.75 s, 2-7 cm), with a brief double support between them; the body
    // turns on one smooth curve through both. Small re-planting steps hold off while one is due.
    const fmNow = ((feet.R.sw ? feet.R.sw.toYaw : feet.R.yaw) + (feet.L.sw ? feet.L.sw.toYaw : feet.L.yaw)) / 2;
    const bigTurn = !walking && !J && !kc && Math.abs(stanceGoal - fmNow) > 0.45;
    if (!turn && bigTurn && S.v.x < 0.05 * K && !feet.R.sw && !feet.L.sw && S.kneel.x < 0.03 && S.squat.x < 0.03) {
      const fm = (feet.R.yaw + feet.L.yaw) / 2, goal = stanceGoal, Dt = goal - fm, A = Math.abs(Dt);
      let first = Dt > 0 ? 'L' : 'R';
      const dA = 0.42 + 0.12 * A, dB = 0.45 + 0.15 * A;
      const tA = 0.13, tB = tA + dA + 0.09, Tf = tB + dB, T = Tf - 0.08;
      const D = goal - S.yaw.x; let v0 = S.yaw.v;
      if (v0 * D < 0) v0 = 0; if (Math.abs(v0) > 1.5 * Math.abs(D) / T) v0 = 1.5 * D / T;
      turn = { t0: t, T, y0: S.yaw.x, v0, y1: goal, k: 0, n: 2, c0: ground(), c1: ground() };
      // the foot on the turning side leads, unless its new spot is on top of the other foot and the other foot leading
      // needs the hips to shift less (each shift is a move of the body the action did not ask for)
      const alt = first === 'R' ? 'L' : 'R';
      const offT = pose.feet || stanceOff;
      if (turnPush(turn, alt, t + tA + dA, offT).length() + 0.02 * K < turnPush(turn, first, t + tA + dA, offT).length()) first = alt;
      const other = first === 'R' ? 'L' : 'R';
      turn.steps = [{ sd: first, at: tA, dur: dA, yaw: goal }, { sd: other, at: tB, dur: dB, yaw: goal }];
    }
    if (turn) {
      while (turn.k < turn.n && t >= turn.t0 + turn.steps[turn.k].at) {
        const st = turn.steps[turn.k], f = feet[st.sd];
        if (f.sw) break;   // that foot is still coming down: it lifts once it lands
        // each foot goes to its spot at the new facing around where the hips end the turn
        const to = turn.c1.clone().add(rotY((pose.feet || stanceOff)[st.sd], st.yaw));
        if (turn.k === 0) {
          // the first foot keeps ~90% of the stance width from the other, across the hips as they will be when it lands
          // (the other may still stand wide from a squat, or turned from the old facing: the feet must not meet). If
          // it has to land further out, the hips end the turn that much further over (they drift there through the turn), so
          // the second foot comes in beside it and no third step is needed
          const d = turnPush(turn, st.sd, t + st.dur, pose.feet || stanceOff); to.add(d); turn.c1.add(d);
        }
        f.sw = { walk: false, turn: true, pt0: f.pt ?? 0, from: f.p.clone(), fromYaw: f.yaw, to, toYaw: st.yaw, u: 0, t0: t, dur: st.dur,
          lift: (0.025 + 0.025 * Math.abs(st.yaw - f.yaw)) * K };
        turn.k++;
      }
      // the hips drift over by the turn's offset (added frame by frame, so whatever else moves the body still counts)
      { const sm = smooth(clamp((t - turn.t0) / turn.T, 0, 1)), dsm = sm - (turn.sm ?? 0); turn.sm = sm;
        bx += (turn.c1.x - turn.c0.x) * dsm; bz += (turn.c1.z - turn.c0.z) * dsm; }
      if (turn.k >= turn.n && t >= turn.t0 + turn.T && !feet.R.sw && !feet.L.sw) { stanceYaw = turn.y1; turn = null; }
    }
    // the next foot may lift once the stepping one is mostly down, so a pair of steps flows. No re-planting step in the
    // first quarter second of an action: one that only flickers by (a walk too short to take) must not set the feet going
    const late = sd => !feet[sd].sw || (!feet[sd].sw.walk && feet[sd].sw.u > 0.6);
    if (!walking && !walkReady && !turn && t - stepT0 > 0.25 && !(bigTurn && S.squat.x < 0.03 && S.kneel.x < 0.03) && late('R') && late('L') && !(feet.R.sw && feet.L.sw) && !J?.busy && !kc && S.kneel.x < 0.03 && S.squat.x < 0.03) {
      let worst = null, we = 0;
      for (const [sd, sg] of SIDES) {
        if (feet[sd].sw) continue;
        const f = feet[sd], e = f.p.distanceTo(want(sd)) / (0.1 * K) + Math.max(0, Math.abs(f.yaw - stepYaw) - 0.3) / 0.5;   // toes out or in up to 0.3 rad need no step
        const pri = e + (sg * turnDir > 0 ? 0.6 : 0);
        if (e > 1 && pri > we) { we = pri; worst = sd; }
      }
      if (worst) {
        const f = feet[worst], to = want(worst), far = f.p.distanceTo(to) > 0.3 * K;
        f.sw = { walk: false, pt0: f.pt ?? 0, from: f.p.clone(), fromYaw: f.yaw, to, toYaw: stepYaw, u: 0, t0: t, dur: far ? (pose.kneel && worst === 'R' ? 0.8 : 0.5) : 0.4 };   // the step back into a kneel is a slow lunge
      }
    }
    // settled: both feet on (or nearly on) their spots; kneel and squat may begin as the last foot comes down
    const settled = lastSettled = ['R', 'L'].every(sd => feet[sd].sw ? !feet[sd].sw.walk && feet[sd].sw.u > 0.7 && feet[sd].sw.to.distanceTo(want(sd)) < 0.1 * K
      : feet[sd].p.distanceTo(want(sd)) < 0.1 * K);

    // ---- captured kneel: start once the feet stand still at the stance, hold, rise, hand the feet back ----
    if (!kc && pose.kneelClip === 'down' && settled && !feet.R.sw && !feet.L.sw && Math.abs(yaw - S.yaw.to) < 0.08 && S.v.x < 0.02 * K) kc = { stage: 'down', t0: t, w: 0 };
    if (kc) {
      const DUR = { down: (KNEEL.down.length - 1) / 15, up: (KNEEL.up.length - 1) / 15 }, u = t - kc.t0;
      if (kc.stage === 'down' && u >= DUR.down) { kc.stage = 'idle'; kc.t0 = t; }
      else if (kc.stage === 'idle' && pose.kneelClip === 'up') {
        kc.stage = 'up'; kc.t0 = t;
        // the right foot ends where the rise puts it; the planner takes over from there
        const end = KNEEL.up[KNEEL.up.length - 1], Lf = feet.L;
        feet.R.p.copy(Lf.p).add(rotY(V(end[3] * legL, 0, end[5] * legL), Lf.yaw)); feet.R.p.y = 0; feet.R.yaw = feet.R.yaw0 = Lf.yaw;
      } else if (kc.stage === 'up' && u >= DUR.up) kc = null;
      if (kc) {
        const uu = t - kc.t0, rows = KNEEL[kc.stage], n = rows.length;
        const f = kc.stage === 'idle' ? ((uu * 15) % (n - 1)) : clamp(uu * 15, 0, n - 1);
        kc.row = rowAt(rows, f, kc.stage === 'idle');
        const q = kc.stage === 'down' ? uu / DUR.down : kc.stage === 'up' ? uu / DUR.up : 0;
        kc.w = kc.stage === 'down' ? smooth(q / 0.3) : kc.stage === 'up' ? 1 - smooth((q - 0.85) / 0.15) : 1;
        kc.start = kc.stage === 'down' ? 1 - smooth(q / 0.4) : 0;   // how much of the start mismatch is still blended out
      }
    }

    // ---- pose springs ----
    for (const k of ['shift', 'roll', 'hitch', 'lean']) { S[k].to = pose[k]; S[k].step(dt); }
    // kneel and squat start only once the feet stand where they need to be
    S.kneel.to = pose.kneel && settled ? 1 : 0; S.kneel.step(dt);
    S.squat.to = pose.squat && settled ? 1 : 0; S.squat.step(dt);
    S.reach.to = pose.reach ? 1 : 0; S.reach.step(dt);
    S.crouch.to = pose.crouch * K; S.crouch.step(dt);
    // going down to a knee or a squat, the hips first sink back to the shot's crouch, so the step back into the kneel
    // is a lunge at that height instead of a plunge from full height
    S.lift.to = pose.kneel || pose.squat || pose.kneelClip === 'down' ? 0 : 1; const liftW = clamp(S.lift.step(dt), 0, 1);
    // the jump drives the body only once it has started (while it waits for the feet to settle, the walk's pose eases out)
    const JB = J && J.busy ? J : null;
    if (JB) { S.crouch.x = S.crouch.to = J.drop; S.crouch.v = 0; }
    const kneel = clamp(S.kneel.x, 0, 1), sq = clamp(S.squat.x, 0, 1), air = JB ? J.air : 0;
    robot.position.x = bx; robot.position.z = 0; robot.rotation.y = yaw; robot.updateMatrixWorld(true);
    api.x = bx;

    // ---- leg targets: the planted or stepping feet; heel strike, roll and toe-off while walking ----
    const G0 = ground(), legT = [];
    for (const [sd, sg] of SIDES) {
      const f = feet[sd];
      let gp, fy, lift = 0, pitch = 0;
      if (f.sw) {
        const u = f.sw.walk ? clamp((f.sw.u - f.sw.u0) / (1 - f.sw.u0), 0, 1) : f.sw.u;
        // a walking foot leaves the floor already moving forward (it does not hang back while the body goes on, which
        // would straighten the knee again just after toe-off); a standing step eases in and out
        const W = gt.swing, e = f.sw.walk ? tabRest(W.e, u) : smooth(u);
        gp = f.sw.from.clone().lerp(f.sw.to, e); fy = lerp(f.sw.fromYaw, f.sw.toYaw, e);
        if (f.sw.walk) {
          // the captured swing: toe-off, the knee folds and the foot clears the floor, reaches out heel first
          // A short first or braking step needs less clearance than a full stride.
          const clearance = 0.54 + 0.46 * smooth(walkW);
          lift = Math.max(0, tabRest(W.lift, u)) * legL * clearance;
          gp.add(rotY(V(sg * tab(W.lat, u) * legL, 0, 0), fy));   // around the other foot
          pitch = walkW * tab(W.pitch, u);
        } else {
          // the foot peaks early (clear of the floor before it travels) and leaves and meets the floor at rest:
          // u^2 (1-u)^3, highest at u = 0.4 (a lift with any slope at u = 0 kicks the knee on the first frame)
          lift = u * u * (1 - u) ** 3 / 0.03456 * (f.sw.lift ?? 0.06 * K);
          gp.add(rotY(V(sg * 0.04 * K * Math.sin(Math.PI * u) ** 2, 0, 0), fy));
          // a step that starts with the heel still up (the walk just stopped) lifts from there: no heel-drop first
          pitch = (f.sw.pt0 || 0) * (1 - smooth(u / 0.6)) - 0.15 * Math.sin(Math.PI * u) ** 2;
        }
      } else {
        gp = f.p.clone(); fy = f.yaw;
        if (walking || walkW > 0.05) {
          const sp = ((((phase - SWING0[sd] - SW) % 1) + 1) % 1) / (1 - SW);   // 0 at heel strike, 1 at toe-off
          // heel strike rolls flat, the heel rises late in the stance and the foot pushes off over the toes (captured)
          pitch = sp > 1 ? 0 : walkW * tab(gt.stance, sp);
        }
      }
      const rel = fy - yaw;
      const loc = rotY(gp.sub(G0), -yaw);                // foot ground point, robot space
      const ff = V(Math.sin(rel), 0, Math.cos(rel)), lat = Y.clone().cross(ff).normalize();
      // the kneeling foot tucks its toes: it rolls up over the toes, so they stay on the floor
      const tuck = sd === 'R' ? TUCK * kneel : 0;
      let pt = pitch * (1 - kneel) + tuck;
      if (JB) pt = J.pitch;
      // a foot never snaps to a new pitch (a walk that starts or stops mid-step, a step that begins flat): it turns at
      // most 10 rad/s while walking or jumping, faster than any captured roll (about 6); standing, a heel left up as
      // the walk stops settles at 3 rad/s
      // (the limit eases from the walk's to the standing one as the walk fades, never switching mid-roll, and the result is
      // rounded by a fast spring, so a limit taking hold or letting go leaves no corner)
      const maxRate = walking || f.sw?.walk || JB ? 10 : 3 + 7 * clamp(walkW * 1.5, 0, 1);
      if (f.pt != null && dt > 0) {
        f.ptr = (f.ptr ?? f.pt) + clamp(pt - (f.ptr ?? f.pt), -maxRate * dt, maxRate * dt);
        if (JB) { f.ptv = 0; pt = f.ptr; } else [pt, f.ptv] = cdStep(f.pt, f.ptv ?? 0, f.ptr, 35, dt);
      } else f.ptr = pt;
      f.pt = pt;
      // a planted foot rolls on its toe (heel up) or its heel (toe up); in the air the pivot slides from one to the other
      // as the pitch passes through flat (a switch there kinks the ankle's height, and a near-straight leg pops the knee)
      const pv = loc.clone().addScaledVector(ff, f.sw ? lerp(-LHEEL, LTOE, smooth(clamp((pt + 0.1) / 0.2, 0, 1))) : pt > 0 ? LTOE : -LHEEL);
      const ank = loc.clone().add(V(0, ankleH, 0)).sub(pv).applyAxisAngle(lat, pt).add(pv);
      ank.y += lift + (JB ? J.foot : 0);
      // the knee points between the toes and the hips' facing (a foot opened for a turn, or left behind by one, would
      // swing the knee right out to the side); out over the toes in a squat
      const pole = V(Math.sin(rel * 0.5), 0, Math.cos(rel * 0.5)).add(lat.clone().multiplyScalar(sg * (0.12 + 0.6 * sq)));
      legT.push({ sd, f, rel, lat, pt, tuck, ank, pole, loc: rotY(f.p.clone().sub(G0), -yaw) });
    }


    // the captured kneel, placed on the planted left foot (robot space); the right foot and hips start from where they are
    let KC = null;
    if (kc) {
      const r = kc.row, w = kc.w, L = legT[1], Lo = V(L.loc.x, 0, L.loc.z), fq = L.rel;
      const at = (x, y, z) => Lo.clone().add(rotY(V(x * legL, 0, z * legL), fq)).setY(y * legL);
      const r0 = KNEEL.down[0];
      // the capture sits back on its heel; the robot's thick thighs and calves would fold into each other there, so
      // it kneels taller (hips up to 0.13 leg lengths at the deepest)
      const tall = 0.13 * clamp((1.07 - r[1]) / 0.7, 0, 1);
      const hip = at(r[0], 0, r[2]).setY(ankleH + (r[1] + tall - KNEEL.ankleH) * legL);
      const ankR = at(r[3], 0, r[5]).setY(ankleH + (r[4] - KNEEL.ankleH) * legL);
      if (kc.start > 0) {   // the robot's own starting stance differs from the capture's: blend that out as the foot moves
        const R0 = legT[0], d = R0.ank.clone().sub(at(r0[3], 0, r0[5]).setY(ankleH)); d.y = 0;
        ankR.addScaledVector(d, kc.start);
        const hc0 = lastHipC || hip, dh = hc0.clone().sub(at(r0[0], 0, r0[2]).setY(ankleH + (r0[1] - KNEEL.ankleH) * legL));
        hip.addScaledVector(dh, kc.start);
      }
      // right foot: ankle from the capture; pitched so the ball of the foot stays on the floor, toes laid flat
      const Rr = Math.hypot(ankleH, LTOE), ph0 = Math.atan2(ankleH, LTOE);
      // (the capture's ankle rises higher than rolling over the toes can lift it: the angle runs smoothly into standing
      // on the toes, never pinned there, since asin leaves its end at infinite speed when the ankle comes down again)
      const z = ankR.y / Rr, z0 = 0.85, a0 = Math.asin(z0), s0 = 1 / Math.sqrt(1 - z0 * z0), kz = (Math.PI / 2 - a0) / s0;
      const pR = softLim((z < z0 ? Math.asin(Math.max(-1, z)) : a0 + s0 * kz * Math.tanh((z - z0) / kz)) - ph0, 0, 1.4, 0.15);
      // Retarget the planted phase to the robot's rigid boot. The human capture keeps its heel
      // higher; following that ankle height would suspend the entire back foot above the floor.
      const contact = smooth((0.86 - r[1]) / 0.30);
      const plantedAnkleY = ballToSole - ankleToBall.y * Math.cos(pR) + ankleToBall.z * Math.sin(pR);
      ankR.y = lerp(ankR.y, plantedAnkleY, contact);
      const kneeR = at(r[8], 0, r[10]).setY(r[9] * legL), kneeL = at(r[11], 0, r[13]).setY(r[12] * legL);
      // the capture leans well over the rifle; the robot's chest plates and the long rifle need it more upright
      KC = { w, hip, ankR, pR, kneeR, kneeL, pe: [0.45 * r[14], r[15], r[16]], ce: [0.3 * r[17], 0.6 * r[18], 0.6 * r[19]] };
      const R = legT[0], Lg = legT[1];
      R.ank.lerp(ankR, w); R.pt = lerp(R.pt, pR, w); R.tuck = lerp(R.tuck, pR, w);
      // the knee's direction from the capture counts only as far as the captured leg is bent: on a straight leg it is
      // a tiny, noisy offset (it pointed backwards as the step back began, and the blend through it swung the knee)
      // (measured on the capture's own hip, knee and ankle: the robot's ankle and raised hip with the captured knee would
      // point the knee backwards early in the step back, and the blend through it whipped the knee out sideways)
      const hc = (sx) => at(r[0], r[1], r[2]).add(V(sx - (restW.Hip_R.x + restW.Hip_L.x) / 2, 0, 0));
      const capPole = (L, knee, hp, an) => { const d = knee.clone().sub(hp.add(an).multiplyScalar(0.5)), b = clamp(d.length() / (0.08 * legL), 0, 1);
        L.pole.lerp(d.normalize(), w * b * b); };
      capPole(R, kneeR, hc(restW.Hip_R.x), at(r[3], r[4], r[5])); capPole(Lg, kneeL, hc(restW.Hip_L.x), at(r[6], KNEEL.ankleH, r[7]));
    }

    // ---- pelvis and spine ----
    // the captured body: hips drop as the front heel takes the weight and rise over the standing foot, sway over it,
    // turn with the swinging leg and dip on its side; the chest counters the hips
    const Bd = gt.body, bt = k => walkW * tab(Bd[k], phase, true);
    const sway = bt('sway') * legL;
    // a standing step: the weight moves over the other foot first
    let stepShift = 0;
    if (turn) {
      // Load the planted leg before pivoting. Transfer the weight across both soles between
      // the two steps and let it settle back to centre as the trailing foot comes down.
      const [first, second] = turn.steps, elapsed = t - turn.t0;
      const plant = first.at + first.dur;
      const transfer = smooth((elapsed - plant + 0.08) / (second.at - plant + 0.16));
      const settle = smooth((elapsed - second.at - second.dur + 0.18) / 0.18);
      stepShift = (first.sd === 'R' ? 1 : -1) * 0.05 * K
        * smooth(elapsed / first.at) * (1 - 2 * transfer) * (1 - settle);
    } else {
      for (const [sd, sg] of SIDES) if (feet[sd].sw && !feet[sd].sw.walk) stepShift += -sg * 0.035 * K * Math.sin(Math.PI * clamp(feet[sd].sw.u * 1.15, 0, 1));
    }
    const shiftX = (S.shift.x * 0.045 + supportShift * 0.035) * K + stepShift;
    const off = V(sway + shiftX, 0, -kneel * 0.04 * K - sq * 0.13 * K);
    const walkLift = ankleH + tab(Bd.hy, phase, true) * legL - hipY0;
    let dy = lerp(standLift, walkLift, walkW) * liftW - (S.crouch.x + kneel * kneelDrop + sq * SQ_DROP) + air;
    // a leg can't stretch past straight: where a long step needs it the hips come down (the low point of each step,
    // as in an inverted-pendulum walk), so the feet never pull off the floor
    // (not in the jump's flight: the feet hang from the hips there, and holding the body down to them jolted it)
    if (!J?.flight) for (const L of legT) {
      const hip = restW['Hip_' + L.sd].clone().add(off), dh = Math.hypot(hip.x - L.ank.x, hip.z - L.ank.z);
      dy = smin(dy, L.ank.y + Math.sqrt(Math.max(0, (REACH_R * legL) ** 2 - dh * dh)) - hip.y, 0.012 * K);
    }
    // on the way down to a knee the hips only ever sink (no dip-and-rise as the back foot lands and rolls onto its toes)
    if (pose.kneel && kneel < 0.99) dy = Math.min(dy, lastDy + 0.02 * K * dt);
    lastDy = dy;
    // a light filter (~40 ms) on the hip height takes out single-frame dips where a foot lands or the walk starts;
    // the jump and the captured kneel move faster and bypass it
    if (JB || kc || S.hf == null) S.hf = { x: dy, v: 0 };
    else { const k = 600, c = 2 * Math.sqrt(k); for (let i = 0; i < 2; i++) { const h = dt / 2; S.hf.v += (k * (dy - S.hf.x) - c * S.hf.v) * h; S.hf.x += S.hf.v * h; } dy = S.hf.x; }
    if (KC) {   // hips from the capture (the hip centre's rest point is the middle of the two hip joints)
      const hc = V((restW.Hip_R.x + restW.Hip_L.x) / 2, hipY0, (restW.Hip_R.z + restW.Hip_L.z) / 2);
      off.x = lerp(off.x, KC.hip.x - hc.x, KC.w); off.z = lerp(off.z, KC.hip.z - hc.z, KC.w); dy = lerp(dy, KC.hip.y - hc.y, KC.w);
    }
    lastHipC = V((restW.Hip_R.x + restW.Hip_L.x) / 2 + off.x, hipY0 + dy, (restW.Hip_R.z + restW.Hip_L.z) / 2 + off.z);
    moveW(B.Root_M, off.setY(dy));
    const kw = KC ? KC.w : 0, kpe = KC ? KC.pe : [0, 0, 0], kce = KC ? KC.ce : [0, 0, 0];
    rotW(B.Root_M, eul(bt('pp') + sq * 0.3 + kw * kpe[0], bt('py') + kw * kpe[1], bt('pr') - S.shift.x * 0.04 + kw * kpe[2]));
    const lean = kneel * 0.1 + sq * 0.22 + S.lean.x + (JB ? J.lean : 0);
    rotW(B.Spine1_M, eul(lean + bt('cp') - bt('pp') + kw * kce[0], bt('cy') - bt('py') + kw * kce[1], bt('cr') - bt('pr') + S.shift.x * 0.03 + kw * kce[2]));
    rotW(B.Chest_M, eul(sq * 0.08, S.twist.x, 0));

    // ---- rifle ----
    const chestQ = wq(B.Chest_M), chestP = toRobot(B.Chest_M);
    const dQc = chestQ.clone().multiply(restChestQ.clone().invert());
    // Open the right clavicle from the source shot's folded shoulder before solving the arm.
    // The padded upper arm can then sweep past the front edge of the breastplate.
    if (B.Scapula_R) rotW(B.Scapula_R, new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1).applyQuaternion(dQc), 0.31));
    const carry = p => p.clone().sub(restW.Chest_M).applyQuaternion(dQc).add(chestP);
    // a carry pose blends in from the low carry by the action's weight (a switch would kick the hands, even through springs)
    const P1 = POSE[pose.rifle] || POSE.low, rw = clamp(pose.rw ?? 1, 0, 1);
    const P = rw >= 1 ? P1 : { G: POSE.low.G.clone().lerp(P1.G, rw), D: POSE.low.D.clone().lerp(P1.D, rw).normalize() };
    // the rifle's springs work in the chest's frame: the hands carry it with the body (no lag on a jump or a kneel),
    // and only changes of grip ease in
    const dQi = dQc.clone().invert();
    const Gl = P.G.clone().add(V(0, 0.05 * K * S.hitch.x, 0.02 * K * S.hitch.x));
    let Dl = P.D.clone();
    if (pose.target) {
      const tl = robot.worldToLocal(pose.target.clone());
      let Dt = tl.sub(lastMuzzleL).normalize();
      // keep it a shoulder shot: limit how far the barrel strays from the chest's aiming direction
      const base = POSE.aim.D.clone().applyQuaternion(dQc), thb = Math.atan2(base.x, base.z);
      let dth = Math.atan2(Dt.x, Dt.z) - thb; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
      Dt = dirOf(thb + clamp(dth, -0.5, 0.5), clamp(Math.asin(clamp(Dt.y, -1, 1)), -0.85, 0.6));
      Dl = Dt.applyQuaternion(dQi);
    }
    S.G.set(Gl); S.D.set(Dl);
    const G = carry(S.G.step(dt)), D = S.D.step(dt).normalize().applyQuaternion(dQc).normalize();
    const T = Y.clone().lerp(V(0, 0, 1), smooth(clamp((Math.abs(D.y) - 0.6) / 0.35, 0, 1)));
    T.addScaledVector(D, -T.dot(D)).normalize();
    T.applyAxisAngle(D, S.roll.x);
    const Rq = frameQ(D, T).multiply(rifleQ0inv);                  // rifle rotation since rest, robot space
    // Keep the entire carried object in front of the chest plate through turns and pose blends.
    // A wrist target alone cannot account for its rear edge sweeping in an arc during rotation.
    const front = V(0, 0, 1).applyQuaternion(dQc), propFront = front.clone().applyQuaternion(Rq.clone().invert());
    let back = 0;
    for (const v of propOffsets) back = Math.min(back, v.dot(propFront));
    const depth = G.clone().sub(chestP).dot(front) + back, gap = 0.31 * K - depth;
    if (gap > 0) G.addScaledVector(front, gap < 0.04 * K ? gap * gap / (0.08 * K) : gap - 0.02 * K);
    // Looking down, the scout moves its free hand slightly to its own side;
    // this leaves the other wrist and the prop's casing clear throughout the turn.
    S.inspect.to = pose.inspect;
    let handL = G.clone().add(offL.clone().applyQuaternion(Rq))
      .addScaledVector(inspectAside.clone().applyQuaternion(dQc), clamp(S.inspect.step(dt), 0, 1));
    // the free hand: to the floor in a squat, up to the card in a jump
    const reachW = J ? J.reachW : clamp(S.reach.x, 0, 1);
    const reachT = J ? J.hand : V(stanceOff.L.x * 0.4, 0.08 * K, restW.Root_M.z + 0.44 * K);   // inside the arm's reach (a straight arm leaves the elbow undecided)
    if (J && reachW > 0 && B.Scapula_L) {
      // Let the sliding shoulder bracket lead the overhead reach. Otherwise the upper plate
      // swings inside the chest as the elbow rises, even though the wrist clears it.
      moveW(B.Scapula_L, V(0.040, 0.030, 0.035).multiplyScalar(K * smooth(2 * reachW)).applyQuaternion(dQc));
    }
    // the rifle comes in toward the body where a hand could not reach it (the free hand stops counting as it lets go)
    for (const [sh, len, isL] of [[B.Shoulder_L, armL, true], [B.Shoulder_R, armR, false]]) {
      // the pull eases in over the first 3% of overreach (starting at full rate it kinked the rifle's path, and the elbows flicked)
      const sp = toRobot(sh), h = isL ? handL : G, d = h.distanceTo(sp), m = 0.92 * len, wq0 = 0.03 * len, e = d - m;
      if (e > 0) { const ex = e < wq0 ? e * e / (2 * wq0) : e - wq0 / 2;
        const pull = sp.sub(h).normalize().multiplyScalar(ex * (isL ? 1 - smooth(reachW) : 1)); G.add(pull); handL = handL.clone().add(pull); }
    }
    ik2(B.Shoulder_R, B.Elbow_R, B.Wrist_R, G, V(-0.95, -0.65, 0.03).applyQuaternion(dQc));
    setW(B.Wrist_R, Rq.clone().multiply(wristRQ0));
    // the hand travels out to the side and around, never through the head
    // the hand swings out round the knee on the way down and back; the swing eases in with the reach (driven straight
    // by the spring it would start with a kick)
    if (reachW > 0) { const rs = smooth(reachW), arc = Math.sin(Math.PI * rs); handL = handL.clone().lerp(reachT, rs).add(V(0.32 * K * arc, 0, 0.1 * K * arc)); }
    // a reach never pulls the arm dead straight (the elbow would flick as the IK runs out of length)
    // the limit eases on (a corner where the reach crosses it stopped the elbow dead in one frame); the arm never goes
    // dead straight, where the elbow is undecided and flicks (the jump is planned for this reach)
    { const sp = toRobot(B.Shoulder_L), d = handL.distanceTo(sp), m0 = 0.88 * armL, m1 = 0.97 * armL;
      if (d > m0) handL = sp.clone().add(handL.clone().sub(sp).multiplyScalar((m0 + (m1 - m0) * Math.tanh((d - m0) / (m1 - m0))) / d)); }
    // the elbow swings from under the rifle to out and back as the hand reaches (no switch of bend plane)
    ik2(B.Shoulder_L, B.Elbow_L, B.Wrist_L, handL, V(0.65, -0.80, 0.14).lerp(V(0.08, -0.2, 1.0), smooth(reachW)).applyQuaternion(dQc));
    const followL = wq(B.Wrist_L);
    setW(B.Wrist_L, Rq.clone().multiply(wristLQ0).slerp(followL, smooth(reachW)));
    if (J && J.touchNow) {
      const hw = robot.localToWorld(toRobot(B.Wrist_L));
      api.touch = { i: J.card, x: J.world.x, y: J.world.y, miss: +hw.distanceTo(J.world).toFixed(3) };
    }
    const muzzleL = robot.worldToLocal(B.Wrist_R.localToWorld(muzzleInWrist.clone()));
    lastMuzzleL.copy(muzzleL);

    // ---- head: looks at the target, else where the action says (head leads: fast spring) ----
    let hy = pose.headY ?? 0, hp = pose.headP ?? 0, hr = pose.headR;
    if (pose.walk) hy += 0.75 * (pose.facing - yaw);
    if (pose.target) {
      const hd = robot.worldToLocal(pose.target.clone()).sub(toRobot(B.Head_M));
      hy = Math.atan2(hd.x, hd.z) - S.twist.x; hp = Math.atan2(-hd.y, Math.hypot(hd.x, hd.z)) * 0.7;
    }
    hy = clamp(hy, -0.55, 0.55);
    let faceVisitor = 0;
    if (saluting) {
      // Look up from the current task without letting go or interrupting a planted foot.
      // Blend back to wherever the ongoing action is looking at the end of the nod.
      const elapsed = t - salute, look = beat(elapsed, 0, 0.32, 1.53, 2.18);
      const notice = beat(elapsed, 0, 0.13, 0.49, 0.67);
      faceVisitor = beat(elapsed, 0, 0.55, 1.48, 2.18);
      hp = lerp(hp, -0.17 * notice + 0.39 * beat(elapsed, 0.52, 0.77, 0.97, 1.29), look);
      hr = lerp(hr, 0.15 * Math.sin(yaw) * notice, look);
    }
    S.hy.to = hy; S.hp.to = clamp(hp, -0.4, 0.5); S.hr.to = hr;
    S.hy.step(dt); S.hp.step(dt); S.hr.step(dt);
    // the head is held level whatever the body does (stabilised, like a camera): heading = chest twist + look
    // Compensate for the body's turn in this frame, so the eyes stay on the visitor during the nod.
    const headYaw = lerp(S.hy.x, clamp(-(yaw + S.twist.x), -1.22, 1.22), faceVisitor);
    const headQ = new THREE.Quaternion().setFromAxisAngle(Y, S.twist.x + headYaw)
      .multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), S.hp.x));
    if (Math.abs(S.hr.x) > 0.00001) headQ.multiply(_q.setFromAxisAngle(Z, S.hr.x));
    headQ.multiply(headLevelQ);
    const cur = wq(B.Head_M), need = headQ.clone().multiply(cur.clone().invert());
    rotW(B.Neck_M, new THREE.Quaternion().slerp(need, 0.45));
    setW(B.Head_M, headQ);

    // ---- legs: IK to the targets set above ----
    for (const { sd, f, rel, lat, pt, tuck, ank, pole } of legT) {
      ik2(B['Hip_' + sd], B['Knee_' + sd], B['Ankle_' + sd], ank, pole, true);
      setW(B['Ankle_' + sd], new THREE.Quaternion().setFromAxisAngle(Y, rel).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), pt))
        .multiply(footFix[sd]).multiply(ankleQ0[sd]));
      // toes stay on the ground while the heel lifts
      const toe = B['Toes_' + sd];
      // (a tucked kneeling foot bends its toes all the way back, so they lie flat instead of digging in)
      if (toe && pt > 0) rotW(toe, new THREE.Quaternion().setFromAxisAngle(lat, -(pt - tuck) * (f.sw ? 0.8 * (1 - smooth(f.sw.u / 0.3)) : 0.8) - (J ? 0 : tuck)));
    }

    // ---- laser: from the real muzzle along the real barrel ----
    const bd = barrelInWrist.clone().applyQuaternion(wq(B.Wrist_R)).applyQuaternion(rq()).normalize();
    api.muzzle.copy(robot.localToWorld(muzzleL.clone()));
    api.aimDir.copy(bd);
    // Ease changes of range while lit. During the fade, retain the last range
    // while the whole line continues to follow the animated prop.
    if (pose.target) {
      const range = api.muzzle.distanceTo(pose.target);
      if (beamFade === 0) { beamLength = range; beamVelocity = 0; }
      else [beamLength, beamVelocity] = cdStep(beamLength, beamVelocity, range, 10, dt);
    } else beamVelocity = 0;
    api.beamEnd.copy(api.muzzle).addScaledVector(bd, beamLength);
    api.target = pose.target ? api.beamEnd : null;
    // Finish fading before the next gesture swings the prop across the page.
    beamFade = clamp(beamFade + (pose.target ? dt / 0.65 : -dt / 0.18), 0, 1);
    api.laser = smooth(beamFade); api.locked = !!locking;
    return api;
  }

  // the loop runs on its own clock, which only moves while frames are drawn: scrolled away or in a hidden tab it
  // waits, and picks up where it was (on the page's clock every timed move would have jumped to its end on return)
  let simT = 0, curT = 0;
  api.tick = (now, env) => {
    const t = now / 1000; const dt = lastT == null ? 1 / 60 : clamp(t - lastT, 0, 1 / 20); lastT = t;
    simT += dt; curT = simT;
    return frame(simT, dt, env);
  };
  api.at = (t, dt, env) => { curT = t; return frame(t, dt, env); };
  api.salute = () => {
    if (curT - salute < GREETING_SECONDS) return;
    // Finish the crouch, flight and landing as one movement. One greeting is enough for a burst of taps.
    if (jump?.ts != null) greetingAfterLanding = true;
    else salute = curT;
  };
  api.goto = (i, t, at = 0) => { greetingAfterLanding = false; turn = null; lastYaw = null; firstStep = null; supportShift = 0; wasWalking = false; step = i; stepT0 = t; bx = at; bz = 0; feet = null; jump = null; cardSel = null; kc = null; };
  api.reset = () => { greetingAfterLanding = false; turn = null; lastYaw = null; firstStep = null; supportShift = 0; wasWalking = false; bx = 0; bz = 0; step = 0; stepT0 = 0; phase = 0; feet = null; jump = null; cardSel = null; kc = null; };
  // A slow connection can leave the film playing when a visitor says hi. Its
  // periodic samples keep the planted feet, gait phase and spring velocities,
  // so the live rig can continue the exact frame that was on screen.
  const channels = Object.values(S).flatMap(s => s.s || [s]);
  api.movieSample = () => JSON.parse(JSON.stringify({
    timing: [bx, bz, dirSign, phase, walking, step, stepT0, wasWalking, supportShift,
      cardTurn, lastSettled, sneakFor, sneakGoal, stanceYaw, lastDy, lastYaw, beamLength, beamVelocity, beamFade],
    feet, kc, lastHipC, turn, firstStep, hipFilter: S.hf, muzzle: lastMuzzleL, sneak: gt === GAIT.sneak,
    springs: channels.map(s => [s.x, s.v, s.to]),
  }));
  api.resumeMovie = (film, seconds) => {
    const i = Math.min(film.frames - 1, Math.max(0, Math.floor(seconds * film.fps)));
    const n = Math.floor(i / film.stride);
    const revive = (key, v) => v && typeof v === 'object' && 'x' in v && 'y' in v && 'z' in v ? V(v.x, v.y, v.z) : v;
    const data = JSON.parse(JSON.stringify(film.samples[n]), revive);
    [bx, bz, dirSign, phase, walking, step, stepT0, wasWalking, supportShift,
      cardTurn, lastSettled, sneakFor, sneakGoal, stanceYaw, lastDy, lastYaw, beamLength, beamVelocity, beamFade] = data.timing;
    ({feet, kc, lastHipC, turn, firstStep} = data);
    S.hf = data.hipFilter;
    lastMuzzleL.copy(data.muzzle);
    gt = data.sneak ? GAIT.sneak : GAIT.walk; SW = gt.sw; SWING0.L = gt.l0;
    channels.forEach((s, j) => { [s.x, s.v, s.to] = data.springs[j]; });
    greetingAfterLanding = false; salute = -10; jump = null; cardSel = null; lastT = null;
    const env = {halfW: film.halfW};
    for (let f = n * film.stride; f <= i; f++) {
      simT = curT = (film.start + f) / film.fps;
      frame(simT, 1 / film.fps, env);
    }
    return api;
  };
  // reach check for the carry poses: hand distance / arm length, right and left (over 1 = the hand cannot reach)
  api.reach = () => Object.fromEntries(Object.entries(POSE).map(([k, p]) => {
    const T = Y.clone().lerp(V(0, 0, 1), smooth(clamp((Math.abs(p.D.y) - 0.6) / 0.35, 0, 1))); T.addScaledVector(p.D, -T.dot(p.D)).normalize();
    const R = frameQ(p.D, T).multiply(rifleQ0inv), hl = p.G.clone().add(offL.clone().applyQuaternion(R));
    const armR = restW.Shoulder_R.distanceTo(restW.Elbow_R) + restW.Elbow_R.distanceTo(restW.Wrist_R);
    const armL = restW.Shoulder_L.distanceTo(restW.Elbow_L) + restW.Elbow_L.distanceTo(restW.Wrist_L);
    return [k, [+(p.G.distanceTo(restW.Shoulder_R) / armR).toFixed(2), +(hl.distanceTo(restW.Shoulder_L) / armL).toFixed(2)]];
  }));
  api.rifle = { b0, muzzle0, th0 };
  api.dbg = () => ({ R: feet?.R.sw ? (feet.R.sw.walk ? 2 : 1) : 0, L: feet?.L.sw ? (feet.L.sw.walk ? 2 : 1) : 0, yaw: S.yaw.x, v: S.v.x, kc: kc ? kc.stage : null, sq: S.squat.x, re: S.reach.x, ptR: feet?.R.pt, ptL: feet?.L.pt, ph: phase, uR: feet?.R.sw?.u, uL: feet?.L.sw?.u, bx, ft: feet && [feet.R.p.x, feet.R.p.z, feet.R.yaw, feet.L.p.x, feet.L.p.z, feet.L.yaw], turn: !!turn });
  api.bones = B; api.rest = rest; api.propRest = propRest;
  return api;
}
