// rustc --target wasm32-unknown-unknown -O --crate-type cdylib bourg.rs
// Return one lot at a time through the host's scene builder.
#[link(wasm_import_module = "bourg")]
extern "C" {
    fn lot(bank: i32, number: i32, x: f64, z: f64, width: f64, depth: f64,
           height: f64, angle: f64, roof: i32, curve: f64);
}

#[no_mangle]
pub extern "C" fn generate(mut seed: u32) {
    let mut random = || {
        seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
        seed as f64 / 4294967296.0
    };
    for bank in [-1, 1] {
        let mut edge = -8.7;
        for i in 0..4 {
            let width = 3.0 + random()*1.75;
            let depth = 2.4 + random()*0.8;
            let height = 2.1 + random()*1.8;
            let x = bank as f64 * (3.4 + depth*0.5 + random()*0.7);
            let z = edge + width*0.5;
            let angle = bank as f64 * -1.57079632679 + (random()-0.5)*0.25;
            let roof = (random()*2.0) as i32;
            let curve = if i==1 { random()*0.85+0.25 } else { 0.0 };
            unsafe { lot(bank,i,x,z,width,depth,height,angle,roof,curve); }
            edge += width+0.45+random()*0.95;
        }
    }
}

// Output staggered courses in local façade coordinates. Emit separate
// widths and projection depths instead of stretching a repeating texture.
#[link(wasm_import_module = "bourg")]
extern "C" {
    fn ashlar(x: f64, y: f64, w: f64, h: f64, depth: f64, tilt: f64);
}

#[no_mangle]
pub extern "C" fn masonry(width: f64, rows: u32, mut seed: u32) {
    for row in 0..rows.min(48) {
        let mut left = -width / 2.0;
        while left < width / 2.0 {
            seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
            let variation = seed as f64 / 4294967296.0;
            let block = if left == -width/2.0 && row % 2 == 1 { 0.21 }
                        else { 0.32 + variation * 0.23 };
            let rest = width/2.0-left;
            let w = if rest-block < 0.16 { rest } else { block };
            unsafe {
                ashlar(left+w*0.5, 0.097+row as f64*0.194, w-0.007,
                       0.181+variation*0.01, 0.087+variation*0.048, (variation-0.5)*0.043);
            }
            if w >= rest { break; }
            left += w;
        }
    }
}

#[no_mangle]
pub extern "C" fn relief(col: u32, row: u32) -> f64 {
    let n = col.wrapping_mul(73856093) ^ row.wrapping_mul(19349663);
    0.012 + (n % 97) as f64 * 0.00029
}

// Longitudinal and transverse deformation, shared by shell, roof tiles,
// dormers and valleys. End-point slopes remain bounded on narrow gables.
#[no_mangle]
pub extern "C" fn roof_offset(x: f64, z: f64, sag: f64, twist: f64, lean: f64) -> f64 {
    let a = x.clamp(-1.0,1.0);
    let b = z.clamp(-1.0,1.0);
    sag*(a*a-1.0)*(1.0-0.42*b*b)+twist*a*b+lean*a
}

// Signed distance to a simple courtyard outline, positive on the inside.
static mut OUTLINE:[f64;128]=[0.;128];
#[no_mangle]
pub extern "C" fn outline()->*mut f64 {core::ptr::addr_of_mut!(OUTLINE).cast()}
#[no_mangle]
pub extern "C" fn inset(x:f64,z:f64,count:usize)->f64 {
 let p=unsafe{&*core::ptr::addr_of!(OUTLINE)};
 let mut d=1e9_f64;
 let mut inside=false;
 let mut j=0;
 for i in 1..=count.min(64) {
    let k=if i==count{0}else{2*i%128};
    let (a,b)=(p[j],p[j+1]);
    let (u,v)=(p[k]-a,p[k+1]-b);
    if (b>z)!=(p[k+1]>z) && x<a+(z-b)*u/v {inside=!inside;}
    let t=(((x-a)*u+(z-b)*v)/(u*u+v*v).max(1e-10)).clamp(0.,1.);
    let (dx,dz)=(x-a-u*t,z-b-v*t);
    d=d.min(dx*dx+dz*dz);
    j=k;
 }
 if inside{d.sqrt()}else{-d.sqrt()}
}
