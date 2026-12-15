// Planar buffers: water, pore saturation, packing, permeability (1 - clay).
// Pore storage is equivalent to 25 mm of water over the cell.
#[no_mangle]
pub extern "C" fn allocate(n: usize) -> *mut f32 {
    let a = vec![0.0; 4*n].into_boxed_slice();
    Box::into_raw(a) as *mut f32
}
#[no_mangle]
pub unsafe extern "C" fn soak(ptr:*mut f32,n:usize,rain:f32,drying:f32) {
    let a=std::slice::from_raw_parts_mut(ptr,4*n);
    for i in 0..n {
        let soil=a[i+3*n];
        if soil<0.0 { continue }
        let mut wet=a[i+n];
        let available=a[i]+rain*0.0018;
        let absorbed=available.min((1.0-wet)*0.025).min(0.0016*(1.0-0.72*a[i+2*n])*soil);
        a[i]=available-absorbed;
        wet+=absorbed*40.0;
        if available==0.0 { wet=(wet-0.0035*drying*soil).max(0.0); }
        a[i+n]=wet.min(1.0);
        a[i+2*n]=(a[i+2*n]-0.012*((wet-0.8)*5.0).max(0.0)).max(0.0);
    }
}
