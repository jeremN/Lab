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
