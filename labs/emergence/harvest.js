'use strict'
globalThis.yieldOf=function yieldOf(rain,soil,quarter,treatments,noise){
 const has=i=>treatments.includes(i)
 const density=has(2)?2:1
 const moisture=rain+(has(0)?.32:0)+(has(3)?.21:0)
 const nutrition=Math.min(1,soil+(has(1)?.29:0))
 const water=Math.min(1,moisture/(.8*density))
 const sun=[1,1.08,.88,.52][quarter]
 return Math.max(0,Math.round(30*sun*nutrition*water*Math.sqrt(density)+noise))
}
