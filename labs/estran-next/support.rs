// Occupancy is stored in vertical bit columns, one bit per 12.5 cm.
// A load may travel vertically at no cost and sideways by at most span.
const N: usize = 161;
const C: usize = N*N;
static mut GRID: [[u32; C]; 3] = [[0; C]; 3];

#[no_mangle]
pub extern "C" fn grid() -> *mut u32 {
    core::ptr::addr_of_mut!(GRID).cast()
}
#[no_mangle]
pub extern "C" fn support(span: usize) {
    // All indices bounded by the fixed array dimensions. No host callbacks.
    let [solid,anchors,live]=unsafe { &mut *core::ptr::addr_of_mut!(GRID) };
    live.copy_from_slice(anchors);
    for step in 0..=span.min(14) {
        for k in 0..C {
            let mut bits=live[k]&solid[k];
            loop {
                let more=(bits|(bits<<1)|(bits>>1))&solid[k];
                if bits==more {break}
                bits=more;
            }
            live[k]=bits;
        }
        if step==span {break}
        for k in 0..C {
            let mut bits=live[k];
            if k%N!=0 {bits|=live[k-1]}
            if k%N<N-1 {bits|=live[k+1]}
            if k>=N {bits|=live[k-N]}
            if k<C-N {bits|=live[k+N]}
            anchors[k]=bits&solid[k];
        }
        live.copy_from_slice(anchors);
    }
}
