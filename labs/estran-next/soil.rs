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

// Saltation in the prevailing wind. Keep the volume constant even across
// solver cells with unequal areas. Traverse upwind to avoid moving twice.
#[no_mangle]
pub unsafe extern "C" fn wind(ptr:*mut f32,width:usize,dir:i32)->i32 {
 let n=width*width;
 let a=std::slice::from_raw_parts_mut(ptr,4*n);
 let mut changed=0;
 for k in width..n-width {
    let i=if dir>0{n-k-1}else{k};
    if i%width<2||i%width>=width-2||a[n+i]<=0.0 { continue }
    let stride=if dir>0{1}else{-1};
    let mut j=i;
    for _ in 0..4 {
        let q=(j as i32+stride) as usize;
        if q%width==0||q%width==width-1||a[2*n+q]<=0.0||a[q]>a[i]+0.08 {break}
        j=q;
        if a[n+j]<=0.0||a[j]+0.05<a[i] {break}
    }
    if i==j {continue}
    let mass=(0.0015*a[n+i]).min((a[i]+0.95).max(0.0))*a[2*n+i];
    let transfer=mass.min((2.96-a[j]).max(0.0)*a[2*n+j]);
    if transfer>0.0 {
        a[i]-=transfer/a[2*n+i];
        a[j]+=transfer/a[2*n+j];
        changed=1;
    }
 }
 changed
}
