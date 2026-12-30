(module
 (memory (export "memory") 26)
 (func (export "mix") (param $size i32) (param $t f32)
 (local $i i32)
 (loop $step
   (f32.store (local.get $i)
    (f32.add (f32.mul (f32.load (local.get $i)) (f32.sub (f32.const 1) (local.get $t)))
      (f32.mul (f32.load (i32.add (local.get $i) (local.get $size))) (local.get $t))))
   (local.set $i (i32.add (local.get $i) (i32.const 4)))
   (br_if $step (i32.lt_u (local.get $i) (local.get $size))))))
